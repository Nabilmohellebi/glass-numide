// Store local : les données restent dans le navigateur de cet appareil.
// Les anciennes pesées, repas et séances sont conservés lors de la migration vers le suivi salle.

import { useSyncExternalStore } from "react";

export const STORE_KEY = "cadran_v2";
export const SCHEMA_VERSION = 3;

export type MealEntry = {
  id: string;
  name: string;
  kcal: number;
  prot: number;
  carbs: number;
  fat: number;
  qty: number;
};

export type SetLog = { kg: number | null; reps: number | null };

export type SessionLog = {
  dayKey: string;
  split: "simple" | "full";
  exos: Record<number, SetLog[]>;
  done?: boolean;
};

export type GymSetLog = { kg: number | null; reps: number | null };
export type GymExerciseKind = "strength" | "cardio";
export type GymExerciseLog = {
  id: string;
  name: string;
  kind: GymExerciseKind;
  sets: GymSetLog[];
  targetSets?: number;
  targetReps?: number;
  minutes: number | null;
  distanceKm: number | null;
  notes: string;
};
export type GymSession = {
  name: string;
  exercises: GymExerciseLog[];
  notes: string;
  done: boolean;
};

export type Profile = {
  name: string;
  startWeight: number;
  goal: number;
  heightCm: number;
  age: number;
  startDate: string;
};

export type CustomFood = {
  id: string;
  name: string;
  kcal100: number;
  prot100: number;
  carbs100: number;
  fat100: number;
};

export type Wellbeing = { sleep: number | null; energy: number | null; stress: number | null };

export type Reminders = {
  enabled: boolean;
  water: boolean;
  weighIn: boolean;
  workout: boolean;
  weighInTime: string;
  waterTimes: string[];
  workoutTime: string;
};

export type AppState = {
  version: number;
  profile: Profile | null;
  split: "simple" | "full";
  weights: Record<string, number>;
  waist: Record<string, number>;
  steps: Record<string, number>;
  water: Record<string, number>;
  checklists: Record<string, Record<number, boolean>>;
  meals: Record<string, MealEntry[]>;
  sessions: Record<string, SessionLog>;
  gymSessions: Record<string, GymSession>;
  notes: Record<string, string>;
  customFoods: Record<string, CustomFood>;
  wellbeing: Record<string, Wellbeing>;
  reminders: Reminders;
};

export const defaultReminders = (): Reminders => ({
  enabled: false,
  water: true,
  weighIn: true,
  workout: true,
  weighInTime: "07:30",
  waterTimes: ["10:00", "14:00", "18:00"],
  workoutTime: "17:30",
});

export const emptyState = (): AppState => ({
  version: SCHEMA_VERSION,
  profile: null,
  split: "simple",
  weights: {},
  waist: {},
  steps: {},
  water: {},
  checklists: {},
  meals: {},
  sessions: {},
  gymSessions: {},
  notes: {},
  customFoods: {},
  wellbeing: {},
  reminders: defaultReminders(),
});

function read(): AppState {
  if (typeof localStorage === "undefined") return emptyState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...emptyState(),
      ...parsed,
      gymSessions: parsed.gymSessions ?? {},
      reminders: { ...defaultReminders(), ...(parsed.reminders ?? {}) },
      version: SCHEMA_VERSION,
    };
  } catch {
    return emptyState();
  }
}

let state: AppState = read();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // L'état reste disponible en mémoire si le stockage du navigateur est plein.
  }
}

export function getState(): AppState {
  return state;
}

export function update(fn: (draft: AppState) => AppState | void) {
  const next = fn(state);
  state = (next as AppState) ?? { ...state };
  persist();
  emit();
}

export function replaceState(next: AppState) {
  state = {
    ...emptyState(),
    ...next,
    gymSessions: next.gymSessions ?? {},
    reminders: { ...defaultReminders(), ...(next.reminders ?? {}) },
    version: SCHEMA_VERSION,
  };
  persist();
  emit();
}

export function resetState() {
  state = emptyState();
  persist();
  emit();
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function useStore(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}

export const todayISO = (date: Date = new Date()) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).toLocaleDateString("sv-SE");

// ---------- Profil et suivi quotidien ----------

export function setProfile(profile: Profile) {
  update((s) => {
    s.profile = profile;
    if (!Object.keys(s.weights).length) s.weights[todayISO()] = profile.startWeight;
  });
}

export function updateProfile(patch: Partial<Profile>) {
  update((s) => {
    if (!s.profile) return;
    s.profile = { ...s.profile, ...patch };
  });
}

export function setWeight(iso: string, kg: number) {
  update((s) => {
    s.weights = { ...s.weights, [iso]: kg };
  });
}

export function removeWeight(iso: string) {
  update((s) => {
    const next = { ...s.weights };
    delete next[iso];
    s.weights = next;
  });
}

export function setWaist(iso: string, cm: number) {
  update((s) => {
    s.waist = { ...s.waist, [iso]: cm };
  });
}

export function setSteps(iso: string, steps: number) {
  update((s) => {
    s.steps = { ...s.steps, [iso]: steps };
  });
}

export function addWater(iso: string, litres: number) {
  update((s) => {
    const value = Math.max(0, Math.round(((s.water[iso] ?? 0) + litres) * 4) / 4);
    s.water = { ...s.water, [iso]: value };
  });
}

export function toggleCheck(iso: string, index: number) {
  update((s) => {
    const day = { ...(s.checklists[iso] ?? {}) };
    day[index] = !day[index];
    s.checklists = { ...s.checklists, [iso]: day };
  });
}

// ---------- Journal alimentaire ----------

export function addMeal(iso: string, entry: Omit<MealEntry, "id">) {
  update((s) => {
    const list = s.meals[iso] ?? [];
    s.meals = {
      ...s.meals,
      [iso]: [...list, { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }],
    };
  });
}

export function removeMeal(iso: string, id: string) {
  update((s) => {
    s.meals = { ...s.meals, [iso]: (s.meals[iso] ?? []).filter((meal) => meal.id !== id) };
  });
}

export function saveCustomFood(food: Omit<CustomFood, "id"> & { id?: string }) {
  const id = food.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  update((s) => {
    s.customFoods = { ...s.customFoods, [id]: { ...food, id } };
  });
  return id;
}

export function removeCustomFood(id: string) {
  update((s) => {
    const next = { ...s.customFoods };
    delete next[id];
    s.customFoods = next;
  });
}

// ---------- Ancien format de séances : conservé pour ne perdre aucune donnée ----------

export function setSplit(split: "simple" | "full") {
  update((s) => {
    s.split = split;
  });
}

export function logSet(
  iso: string,
  dayKey: string,
  split: "simple" | "full",
  exoIndex: number,
  setIndex: number,
  value: SetLog,
) {
  update((s) => {
    const previous: SessionLog = s.sessions[iso] ?? { dayKey, split, exos: {} };
    const base = previous.dayKey === dayKey ? previous : { dayKey, split, exos: {} };
    const sets = [...(base.exos[exoIndex] ?? [])];
    while (sets.length <= setIndex) sets.push({ kg: null, reps: null });
    sets[setIndex] = value;
    s.sessions = {
      ...s.sessions,
      [iso]: { ...base, dayKey, split, exos: { ...base.exos, [exoIndex]: sets } },
    };
  });
}

export function finishSession(iso: string, dayKey: string, split: "simple" | "full") {
  update((s) => {
    const previous: SessionLog = s.sessions[iso] ?? { dayKey, split, exos: {} };
    s.sessions = { ...s.sessions, [iso]: { ...previous, dayKey, split, done: !previous.done } };
  });
}

// ---------- Nouveau journal libre de musculation et de cardio ----------

function emptyGymSession(): GymSession {
  return { name: "Séance de salle", exercises: [], notes: "", done: false };
}

export function addGymExercise(
  iso: string,
  name: string,
  kind: GymExerciseKind,
  targetReps: number | null = null,
) {
  const cleanName = name.trim();
  if (!cleanName) return;
  update((s) => {
    const previous = s.gymSessions[iso] ?? emptyGymSession();
    if (previous.exercises.some((exercise) => exercise.name.toLocaleLowerCase() === cleanName.toLocaleLowerCase())) return;
    const exercise: GymExerciseLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: cleanName,
      kind,
      sets: kind === "strength" ? [{ kg: null, reps: null }, { kg: null, reps: null }, { kg: null, reps: null }] : [],
      targetSets: kind === "strength" ? 3 : undefined,
      targetReps: kind === "strength" ? targetReps ?? undefined : undefined,
      minutes: null,
      distanceKm: null,
      notes: "",
    };
    s.gymSessions = {
      ...s.gymSessions,
      [iso]: { ...previous, exercises: [...previous.exercises, exercise], done: false },
    };
  });
}

export function updateGymSet(iso: string, exerciseId: string, setIndex: number, value: GymSetLog) {
  update((s) => {
    const session = s.gymSessions[iso];
    if (!session) return;
    const exercises = session.exercises.map((exercise) => {
      if (exercise.id !== exerciseId) return exercise;
      const sets = [...exercise.sets];
      while (sets.length <= setIndex) sets.push({ kg: null, reps: null });
      sets[setIndex] = value;
      return { ...exercise, sets };
    });
    s.gymSessions = { ...s.gymSessions, [iso]: { ...session, exercises, done: false } };
  });
}

export function addGymSet(iso: string, exerciseId: string) {
  update((s) => {
    const session = s.gymSessions[iso];
    if (!session) return;
    const exercises = session.exercises.map((exercise) =>
      exercise.id === exerciseId
        ? { ...exercise, sets: [...exercise.sets, { kg: null, reps: null }] }
        : exercise,
    );
    s.gymSessions = { ...s.gymSessions, [iso]: { ...session, exercises, done: false } };
  });
}

export function updateGymCardio(
  iso: string,
  exerciseId: string,
  patch: Partial<Pick<GymExerciseLog, "minutes" | "distanceKm" | "notes">>,
) {
  update((s) => {
    const session = s.gymSessions[iso];
    if (!session) return;
    const exercises = session.exercises.map((exercise) =>
      exercise.id === exerciseId ? { ...exercise, ...patch } : exercise,
    );
    s.gymSessions = { ...s.gymSessions, [iso]: { ...session, exercises, done: false } };
  });
}

export function removeGymExercise(iso: string, exerciseId: string) {
  update((s) => {
    const session = s.gymSessions[iso];
    if (!session) return;
    const exercises = session.exercises.filter((exercise) => exercise.id !== exerciseId);
    const next = { ...s.gymSessions };
    if (!exercises.length && !session.notes.trim()) {
      delete next[iso];
    } else {
      next[iso] = { ...session, exercises, done: false };
    }
    s.gymSessions = next;
  });
}

export function updateGymSessionNotes(iso: string, notes: string) {
  update((s) => {
    const previous = s.gymSessions[iso] ?? emptyGymSession();
    s.gymSessions = { ...s.gymSessions, [iso]: { ...previous, notes, done: false } };
  });
}

export function finishGymSession(iso: string) {
  update((s) => {
    const session = s.gymSessions[iso];
    if (!session || !session.exercises.length) return;
    s.gymSessions = { ...s.gymSessions, [iso]: { ...session, done: !session.done } };
  });
}

// ---------- Bien-être et rappels ----------

export function setWellbeing(iso: string, patch: Partial<Wellbeing>) {
  update((s) => {
    const previous = s.wellbeing[iso] ?? { sleep: null, energy: null, stress: null };
    s.wellbeing = { ...s.wellbeing, [iso]: { ...previous, ...patch } };
  });
}

export function setNote(iso: string, text: string) {
  update((s) => {
    s.notes = { ...s.notes, [iso]: text };
  });
}

export function setReminders(patch: Partial<Reminders>) {
  update((s) => {
    s.reminders = { ...s.reminders, ...patch };
  });
}
