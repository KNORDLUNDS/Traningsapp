import type { DietPlan, Meal, Menu } from '../data/diets';
import { type FoodId, foods } from '../data/foods';

export type Sex = 'man' | 'kvinna';

export type BodyProfile = {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  /** Index i ACTIVITY_LEVELS. */
  activity: number;
};

export const ACTIVITY_LEVELS = [
  { factor: 1.3, name: 'Lite', desc: 'Stillasittande jobb, tränar 1–2 gånger i veckan' },
  { factor: 1.45, name: 'Måttlig', desc: 'Tränar 3–4 gånger i veckan' },
  { factor: 1.6, name: 'Aktiv', desc: 'Tränar 5–6 gånger i veckan' },
  { factor: 1.75, name: 'Mycket aktiv', desc: 'Tränar varje dag eller har ett fysiskt jobb' },
  { factor: 1.95, name: 'Extrem', desc: 'Dubbelpass, militär utbildning, elitidrott' },
];

/** Används tills du har fyllt i dina egna uppgifter. */
export const DEFAULT_PROFILE: BodyProfile = { sex: 'man', age: 30, heightCm: 180, weightKg: 80, activity: 1 };

/** Basalmetabolism enligt Mifflin–St Jeor. */
export function bmr(p: BodyProfile): number {
  return 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'man' ? 5 : -161);
}

/** Underhållsbehov: det du gör av med en vanlig dag med din aktivitetsnivå. */
export function tdee(p: BodyProfile): number {
  return bmr(p) * (ACTIVITY_LEVELS[p.activity]?.factor ?? 1.45);
}

export type DayType = 'training' | 'rest';

export type Macros = { kcal: number; protein: number; carbs: number; fat: number };

/** Lägsta energiintag appen föreslår, oavsett schema. */
export function minKcal(p: BodyProfile): number {
  return Math.max(p.sex === 'man' ? 1500 : 1200, Math.round(bmr(p)));
}

/** Dagens mål för ett schema: energi och makron. */
export function targets(plan: DietPlan, p: BodyProfile, day: DayType): Macros {
  const raw = tdee(p) + plan.kcal[day];
  const kcal = Math.round(Math.max(raw, minKcal(p)) / 50) * 50;
  const protein = Math.round(plan.proteinPerKg * p.weightKg);
  let fat = Math.round((plan.fatShare * kcal) / 9);
  let carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  if (plan.maxCarbs != null && carbs > plan.maxCarbs) {
    // Lågkolhydratkost: resten av energin kommer från fett.
    carbs = plan.maxCarbs;
    fat = Math.round((kcal - protein * 4 - carbs * 4) / 9);
  }
  return { kcal, protein, carbs, fat };
}

export type ScaledItem = { food: FoodId; name: string; amount: number; unit: string; macros: Macros };
export type ScaledMeal = Meal & { key: string; scaled: ScaledItem[]; macros: Macros };

function itemMacros(food: FoodId, amount: number): Macros {
  const f = foods[food];
  const g = (amount * f.grams) / 100;
  return { kcal: f.kcal * g, protein: f.protein * g, carbs: f.carbs * g, fat: f.fat * g };
}

function sum(list: Macros[]): Macros {
  return list.reduce(
    (a, m) => ({ kcal: a.kcal + m.kcal, protein: a.protein + m.protein, carbs: a.carbs + m.carbs, fat: a.fat + m.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

/** Avrundar till mängder som går att mäta upp i ett kök. */
function roundAmount(food: FoodId, amount: number): number {
  const f = foods[food];
  if (f.unit === 'g') {
    const step = amount >= 100 ? 10 : 5;
    return Math.max(step, Math.round(amount / step) * step);
  }
  if (f.whole) return Math.max(1, Math.round(amount));
  // Avokado i fjärdedelar, allt annat i halvor.
  const step = food === 'avokado' ? 0.25 : 0.5;
  return Math.max(step, Math.round(amount / step) * step);
}

export function mealsForDay(menu: Menu, day: DayType): Meal[] {
  return menu.meals.filter((m) => day === 'training' || !m.trainingOnly);
}

function isProteinSource(food: FoodId): boolean {
  const f = foods[food];
  return f.protein * 4 >= f.kcal * 0.5;
}

/**
 * Skalar menyns portioner så att dagen hamnar på målet i kcal och protein.
 * Proteinkällor (kött, fisk, kvarg, proteinpulver ...) och övrig mat skalas
 * var för sig, så att proteinet håller sig nära målet även när portionerna
 * blir mycket större eller mindre.
 */
export function scaleMenu(menu: Menu, day: DayType, target: Macros): { meals: ScaledMeal[]; total: Macros } {
  const meals = mealsForDay(menu, day);
  const all = meals.flatMap((m) => m.items);
  const prot = sum(all.filter(([f]) => isProteinSource(f)).map(([f, a]) => itemMacros(f, a)));
  const rest = sum(all.filter(([f]) => !isProteinSource(f)).map(([f, a]) => itemMacros(f, a)));
  const base = prot.kcal + rest.kcal;
  const factor = base > 0 ? target.kcal / base : 1;

  // Lite mer protein än målet är okej, men proteinkällorna får inte krympa till små smakprov.
  // Lös: prot.kcal·x + rest.kcal·y = kcal  och  prot.protein·x + rest.protein·y = protein.
  let x = factor;
  const det = prot.kcal * rest.protein - rest.kcal * prot.protein;
  if (Math.abs(det) > 1e-6) x = (target.kcal * rest.protein - rest.kcal * target.protein) / det;
  x = Math.min(Math.max(x, factor * 0.75), factor * 1.4);
  let y = rest.kcal > 0 ? (target.kcal - prot.kcal * x) / rest.kcal : factor;
  if (y < factor * 0.5) {
    y = factor * 0.5;
    x = prot.kcal > 0 ? (target.kcal - rest.kcal * y) / prot.kcal : factor;
  }

  const scaled = meals.map((m, i) => {
    const items = m.items.map(([food, amt]) => {
      const f = foods[food];
      const amount = roundAmount(food, amt * (isProteinSource(food) ? x : y));
      return { food, name: f.name, amount, unit: f.unit, macros: itemMacros(food, amount) };
    });
    return { ...m, key: `${i}-${m.name}`, scaled: items, macros: sum(items.map((it) => it.macros)) };
  });
  return { meals: scaled, total: sum(scaled.map((m) => m.macros)) };
}

/** Vilken meny (A eller B) en viss dag: växlar dag för dag. */
export function menuIndexFor(date: Date): 0 | 1 {
  const days = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return (days % 2) as 0 | 1;
}

export function formatAmount(amount: number, unit: string): string {
  const whole = Math.floor(amount);
  const frac = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[Math.round((amount - whole) * 4) / 4] ?? '';
  const txt = whole === 0 && frac ? frac : `${whole}${frac}`;
  return `${txt} ${unit}`;
}

export function dateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
