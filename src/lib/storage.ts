import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session } from './types';

const KEY_SESSIONS = 'traningsapp/sessions/v1';
const KEY_ACTIVE_SPLIT = 'traningsapp/active-split/v1';

export async function loadSessions(): Promise<Session[]> {
  const raw = await AsyncStorage.getItem(KEY_SESSIONS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Session[];
  } catch {
    return [];
  }
}

export async function saveSessions(sessions: Session[]): Promise<void> {
  await AsyncStorage.setItem(KEY_SESSIONS, JSON.stringify(sessions));
}

export async function loadActiveSplit(): Promise<string | null> {
  return AsyncStorage.getItem(KEY_ACTIVE_SPLIT);
}

export async function saveActiveSplit(id: string): Promise<void> {
  await AsyncStorage.setItem(KEY_ACTIVE_SPLIT, id);
}
