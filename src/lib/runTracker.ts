import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Speech from 'expo-speech';
import * as TaskManager from 'expo-task-manager';
import { useSyncExternalStore } from 'react';
import { Platform, Vibration } from 'react-native';
import { describeLength, getRunWorkout } from '../data/runWorkouts';
import { distanceBetween, zonePace } from './geo';
import { addRun } from './runStore';
import { LatLon, Run, RunWorkout, StepResult } from './runTypes';

/**
 * GPS-motorn för löpning.
 *
 * - I en egen app-build (development/EAS build) körs spårningen som bakgrundstjänst,
 *   så den fortsätter när skärmen är låst.
 * - I Expo Go (eller om bakgrund inte går) används vanlig positionsbevakning och
 *   skärmen hålls tänd under passet.
 *
 * Filen måste importeras när appen startar (se _layout.tsx) så att bakgrundsuppgiften
 * är definierad innan systemet skickar positioner till den.
 */

export const LOCATION_TASK = 'traningsapp-lopning-gps';
const KEY_DRAFT = 'traningsapp/run-draft/v1';
const KEEP_AWAKE_TAG = 'lopning';

/** Positioner med sämre noggrannhet än så här (meter) räknas inte in i distansen. */
const MAX_ACCURACY = 30;
/** Hopp snabbare än så här (m/s ≈ 43 km/h) ses som GPS-fel. */
const MAX_SPEED = 12;

export type TrackerStatus = 'idle' | 'starting' | 'running' | 'paused';

export type TrackerState = {
  status: TrackerStatus;
  mode: 'background' | 'foreground' | null;
  workout: RunWorkout | null;
  fiveKPace: number;
  voice: boolean;
  startedAt: number | null;
  route: LatLon[][];
  lastPosition: LatLon | null;
  distance: number;
  movingSeconds: number;
  splits: number[];
  currentPace: number | null;
  accuracy: number | null;
  elevationGain: number;
  stepIndex: number;
  stepStart: { distance: number; seconds: number };
  stepResults: StepResult[];
};

type Anchor = { p: LatLon; t: number };

const initial: TrackerState = {
  status: 'idle',
  mode: null,
  workout: null,
  fiveKPace: 330,
  voice: true,
  startedAt: null,
  route: [],
  lastPosition: null,
  distance: 0,
  movingSeconds: 0,
  splits: [],
  currentPace: null,
  accuracy: null,
  elevationGain: 0,
  stepIndex: 0,
  stepStart: { distance: 0, seconds: 0 },
  stepResults: [],
};

// ----- Internt tillstånd -----
let s: TrackerState = initial;
let movingMs = 0; // ackumulerad löptid fram till runningSince
let runningSince: number | null = null;
let anchor: Anchor | null = null;
let elevAnchor: number | null = null;
let lastSplitSec = 0;
let recent: { sec: number; distance: number; t: number }[] = [];
let watchSub: Location.LocationSubscription | null = null;
let ticker: ReturnType<typeof setInterval> | null = null;
let tickCount = 0;

const listeners = new Set<() => void>();

function emit(patch: Partial<TrackerState> = {}) {
  s = { ...s, ...patch, movingSeconds: movingSecondsAt(Date.now()), currentPace: computePace() };
  listeners.forEach((l) => l());
}

export function useTracker(): TrackerState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => s,
    () => s,
  );
}

export function getTrackerState(): TrackerState {
  return s;
}

function movingSecondsAt(t: number): number {
  return (movingMs + (runningSince != null ? Math.max(0, t - runningSince) : 0)) / 1000;
}

/** Aktuellt tempo från de senaste ~30 sekunderna. */
function computePace(): number | null {
  if (s.status !== 'running' || recent.length < 2) return null;
  const last = recent[recent.length - 1];
  if (Date.now() - last.t > 12000) return null; // står still / tappat GPS
  const first = recent[0];
  const dd = last.distance - first.distance;
  const dt = last.sec - first.sec;
  if (dt < 6 || dd < 12) return null;
  return dt / (dd / 1000);
}

// ----- Positioner in -----

function handleLocations(locations: Location.LocationObject[]) {
  if (s.status !== 'running') return;
  const sorted = [...locations].sort((a, b) => a.timestamp - b.timestamp);
  let route = s.route;
  let distance = s.distance;
  let elevationGain = s.elevationGain;
  let accuracy = s.accuracy;
  let lastPosition = s.lastPosition;
  const splits = [...s.splits];
  const newKms: number[] = [];

  for (const loc of sorted) {
    const t = loc.timestamp;
    if (runningSince != null && t < runningSince - 2000) continue; // gammal position från före start/paus
    const acc = loc.coords.accuracy ?? null;
    accuracy = acc;
    const p: LatLon = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
    lastPosition = p;
    if (acc != null && acc > MAX_ACCURACY) continue;

    if (!anchor) {
      anchor = { p, t };
      route = appendPoint(route, p);
      if (loc.coords.altitude != null) elevAnchor = loc.coords.altitude;
      continue;
    }

    const d = distanceBetween(anchor.p, p);
    const dt = (t - anchor.t) / 1000;
    const jitter = Math.max(3, Math.min(acc ?? 0, 20) * 0.4);
    if (d < jitter) continue;
    if (dt > 0 && d / dt > MAX_SPEED) continue;

    const prevDist = distance;
    const prevSec = movingSecondsAt(anchor.t);
    const sec = movingSecondsAt(t);
    distance += d;

    // Hela kilometrar: interpolera exakt tid vid km-gränsen.
    while (distance >= (splits.length + 1) * 1000) {
      const boundary = (splits.length + 1) * 1000;
      const frac = (boundary - prevDist) / d;
      const atSec = prevSec + frac * (sec - prevSec);
      splits.push(atSec - lastSplitSec);
      lastSplitSec = atSec;
      newKms.push(splits.length);
    }

    const alt = loc.coords.altitude;
    if (alt != null) {
      if (elevAnchor == null) elevAnchor = alt;
      else if (Math.abs(alt - elevAnchor) >= 3) {
        if (alt > elevAnchor) elevationGain += alt - elevAnchor;
        elevAnchor = alt;
      }
    }

    recent.push({ sec, distance, t });
    while (recent.length > 2 && sec - recent[0].sec > 30) recent.shift();

    anchor = { p, t };
    route = appendPoint(route, p);
  }

  s = { ...s, route, distance, elevationGain, accuracy, lastPosition, splits };
  for (const km of newKms) announceKm(km, splits[km - 1]);
  checkStep();
  emit();
}

function appendPoint(route: LatLon[][], p: LatLon): LatLon[][] {
  if (route.length === 0) return [[p]];
  const last = route[route.length - 1];
  return [...route.slice(0, -1), [...last, p]];
}

if (Platform.OS !== 'web' && !TaskManager.isTaskDefined(LOCATION_TASK)) {
  TaskManager.defineTask<{ locations: Location.LocationObject[] }>(LOCATION_TASK, async ({ data, error }) => {
    if (error || !data) return;
    handleLocations(data.locations ?? []);
  });
}

// ----- Pass-steg (intervaller/tempo) -----

function checkStep() {
  const w = s.workout;
  if (!w || s.stepIndex >= w.steps.length || s.status !== 'running') return;
  const step = w.steps[s.stepIndex];
  const sec = movingSecondsAt(Date.now());
  const done =
    step.length.type === 'time'
      ? sec - s.stepStart.seconds >= step.length.seconds
      : s.distance - s.stepStart.distance >= step.length.meters;
  if (done) advanceStep(sec);
}

function stepResultFor(index: number, sec: number): StepResult | null {
  const w = s.workout;
  if (!w || index >= w.steps.length) return null;
  const step = w.steps[index];
  return {
    label: step.label,
    kind: step.kind,
    zone: step.zone,
    meters: s.distance - s.stepStart.distance,
    seconds: sec - s.stepStart.seconds,
    targetPace: zonePace(step.zone, s.fiveKPace),
  };
}

function advanceStep(sec: number) {
  const w = s.workout;
  const result = stepResultFor(s.stepIndex, sec);
  if (!w || !result) return;
  const stepIndex = s.stepIndex + 1;
  s = {
    ...s,
    stepIndex,
    stepStart: { distance: s.distance, seconds: sec },
    stepResults: [...s.stepResults, result],
  };
  Vibration.vibrate([0, 350, 150, 350]);
  if (stepIndex >= w.steps.length) {
    say('Passet är klart. Bra jobbat! Spring lugnt hem och tryck på stopp när du är klar.');
  } else {
    const next = w.steps[stepIndex];
    const target = zonePace(next.zone, s.fiveKPace);
    say(
      `${next.label.replace('/', ' av ')}. ${spokenLength(describeLength(next))}.` +
        (target ? ` Mål ${spokenPace(target[1])} till ${spokenPace(target[0])} per kilometer.` : ''),
    );
  }
}

/** Hoppa till nästa steg manuellt. */
export function skipStep() {
  if (s.status === 'idle') return;
  advanceStep(movingSecondsAt(Date.now()));
  emit();
}

// ----- Röst -----

function say(text: string) {
  if (!s.voice || Platform.OS === 'web') return;
  try {
    Speech.speak(text, { language: 'sv-SE' });
  } catch {}
}

function spokenPace(secPerKm: number): string {
  const t = Math.round(secPerKm);
  const m = Math.floor(t / 60);
  const sec = t % 60;
  return sec === 0 ? `${m} minuter` : `${m} ${String(sec).padStart(2, '0')}`;
}

function spokenLength(text: string): string {
  return text.replace(' km', ' kilometer').replace(' min', ' minuter').replace(/(\d+) m$/, '$1 meter').replace(' s', ' sekunder');
}

function announceKm(km: number, splitSec: number) {
  Vibration.vibrate(200);
  const total = Math.round(movingSecondsAt(Date.now()) / 60);
  say(`${km} kilometer. Senaste kilometern ${spokenPace(splitSec)}. Total tid ${total} minuter.`);
}

export function setVoice(voice: boolean) {
  emit({ voice });
  if (!voice) Speech.stop().catch(() => {});
}

// ----- Start / paus / stopp -----

export type StartResult = { ok: true } | { ok: false; message: string };

export async function startRun(workoutId: string, opts: { fiveKPace: number; voice: boolean }): Promise<StartResult> {
  if (s.status !== 'idle') return { ok: true };
  emit({ status: 'starting' });
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') {
      emit({ status: 'idle' });
      return { ok: false, message: 'Appen behöver tillgång till din plats för att mäta löprundan. Slå på det i telefonens inställningar.' };
    }
    if (!(await Location.hasServicesEnabledAsync())) {
      emit({ status: 'idle' });
      return { ok: false, message: 'Platstjänster är avstängda. Slå på GPS/platstjänster och försök igen.' };
    }
  } catch (e) {
    emit({ status: 'idle' });
    return { ok: false, message: 'Kunde inte starta GPS: ' + String(e) };
  }

  // Nollställ
  movingMs = 0;
  runningSince = Date.now();
  anchor = null;
  elevAnchor = null;
  lastSplitSec = 0;
  recent = [];
  const workout = getRunWorkout(workoutId);
  s = {
    ...initial,
    status: 'running',
    workout: workout.steps.length > 0 ? workout : { ...workout, steps: [] },
    fiveKPace: opts.fiveKPace,
    voice: opts.voice,
    startedAt: Date.now(),
    route: [[]],
  };

  const mode = await startLocationSource();
  startTicker();
  emit({ mode });

  if (workout.steps.length > 0) {
    const first = workout.steps[0];
    say(`Nu kör vi ${workout.name}. ${first.label}, ${spokenLength(describeLength(first))}.`);
  } else {
    say('Nu kör vi!');
  }
  return { ok: true };
}

async function startLocationSource(): Promise<'background' | 'foreground'> {
  const options: Location.LocationOptions = {
    accuracy: Location.Accuracy.BestForNavigation,
    timeInterval: 1000,
    distanceInterval: 2,
  };
  // 1) Bakgrundsspårning (fungerar i egen build, inte i Expo Go)
  if (Platform.OS !== 'web') {
    try {
      if (await TaskManager.isAvailableAsync()) {
        if (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK)) {
          await Location.stopLocationUpdatesAsync(LOCATION_TASK);
        }
        await Location.startLocationUpdatesAsync(LOCATION_TASK, {
          ...options,
          activityType: Location.ActivityType.Fitness,
          pausesUpdatesAutomatically: false,
          showsBackgroundLocationIndicator: true,
          foregroundService: {
            notificationTitle: 'Löptur pågår',
            notificationBody: 'Nordlund Athletics mäter din runda med GPS.',
            notificationColor: '#ff4d2e',
            killServiceOnDestroy: true,
          },
        });
        return 'background';
      }
    } catch {
      // faller tillbaka nedan
    }
  }
  // 2) Vanlig bevakning medan appen är öppen
  watchSub = await Location.watchPositionAsync(options, (loc) => handleLocations([loc]));
  activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
  return 'foreground';
}

async function stopLocationSource() {
  watchSub?.remove();
  watchSub = null;
  deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
  if (Platform.OS !== 'web') {
    try {
      if (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK)) {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK);
      }
    } catch {}
  }
}

function startTicker() {
  if (ticker) clearInterval(ticker);
  tickCount = 0;
  ticker = setInterval(() => {
    checkStep();
    emit();
    if (++tickCount % 15 === 0) saveDraft();
  }, 1000);
}

export function pauseRun(save = true) {
  if (s.status !== 'running') return;
  movingMs += Date.now() - (runningSince ?? Date.now());
  runningSince = null;
  anchor = null;
  recent = [];
  emit({ status: 'paused' });
  if (save) saveDraft();
}

export function resumeRun() {
  if (s.status !== 'paused') return;
  runningSince = Date.now();
  anchor = null;
  emit({ status: 'running', route: [...s.route, []] });
}

function buildRun(): Run {
  const sec = movingSecondsAt(Date.now());
  const steps = [...s.stepResults];
  const partial = stepResultFor(s.stepIndex, sec);
  if (partial && partial.seconds > 5) steps.push(partial);
  return {
    id: String(s.startedAt ?? Date.now()),
    startedAt: new Date(s.startedAt ?? Date.now()).toISOString(),
    finishedAt: new Date().toISOString(),
    workoutId: s.workout?.id ?? 'fri',
    workoutName: s.workout?.name ?? 'Fri löptur',
    distance: s.distance,
    movingTime: Math.round(sec),
    route: s.route.filter((seg) => seg.length > 0),
    splits: s.splits.map((x) => Math.round(x * 10) / 10),
    steps,
    elevationGain: Math.round(s.elevationGain),
  };
}

/** Avslutar och sparar passet. Returnerar id:t. */
export async function finishRun(): Promise<string> {
  if (s.status === 'running') pauseRun(false);
  const run = buildRun();
  await teardown();
  await addRun(run);
  return run.id;
}

/** Avslutar utan att spara. */
export async function discardRun() {
  await teardown();
}

async function teardown() {
  if (ticker) clearInterval(ticker);
  ticker = null;
  await stopLocationSource();
  Speech.stop().catch(() => {});
  movingMs = 0;
  runningSince = null;
  anchor = null;
  recent = [];
  s = initial;
  emit();
  await AsyncStorage.removeItem(KEY_DRAFT);
}

// ----- Utkast (om appen stängs mitt i ett pass) -----

async function saveDraft() {
  if (s.status === 'idle') return;
  try {
    await AsyncStorage.setItem(KEY_DRAFT, JSON.stringify(buildRun()));
  } catch {}
}

export async function loadDraft(): Promise<Run | null> {
  if (s.status !== 'idle') return null;
  try {
    const raw = await AsyncStorage.getItem(KEY_DRAFT);
    return raw ? (JSON.parse(raw) as Run) : null;
  } catch {
    return null;
  }
}

export async function saveDraftAsRun(draft: Run) {
  await addRun(draft);
  await AsyncStorage.removeItem(KEY_DRAFT);
}

export async function discardDraft() {
  await AsyncStorage.removeItem(KEY_DRAFT);
}
