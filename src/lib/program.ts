// Repères de suivi : objectifs nutritionnels indicatifs, hydratation et habitudes quotidiennes.

export type Phase = {
  min: number;
  max: number;
  label: string;
  kcal: number;
  prot: number;
  carbs: number;
  fat: number;
};

export const GOAL_DEFAULT = 100;
export const START_DEFAULT = 150;

export const PHASES: Phase[] = [
  { min: 150, max: 999, label: "Phase 1 — Base", kcal: 2500, prot: 190, carbs: 265, fat: 70 },
  { min: 140, max: 150, label: "Phase 1 — Base", kcal: 2400, prot: 185, carbs: 250, fat: 68 },
  { min: 130, max: 140, label: "Phase 2 — Perte active", kcal: 2300, prot: 180, carbs: 230, fat: 65 },
  { min: 122, max: 130, label: "Phase 2 — Perte active", kcal: 2200, prot: 175, carbs: 210, fat: 62 },
  { min: 113, max: 122, label: "Phase 3 — Recomposition", kcal: 2100, prot: 170, carbs: 195, fat: 60 },
  { min: 107, max: 113, label: "Phase 3 — Recomposition", kcal: 2000, prot: 165, carbs: 185, fat: 58 },
  { min: 100, max: 107, label: "Phase 4 — Finition", kcal: 1950, prot: 160, carbs: 180, fat: 56 },
  { min: 0, max: 100, label: "Objectif atteint — maintien", kcal: 2600, prot: 155, carbs: 260, fat: 70 },
];

export const CHECKLIST = [
  "Pesée du jour notée (si prévue)",
  "Repas et portions enregistrés",
  "Protéines suivies sur la journée",
  "Hydratation suivie",
  "Pas ou marche enregistrés",
  "Séance notée (si prévue)",
  "Sommeil et récupération pris en compte",
  "Préparation du lendemain",
];

export const STEP_TARGETS = [
  { monthFrom: 0, steps: 7000 },
  { monthFrom: 1, steps: 8000 },
  { monthFrom: 2, steps: 9000 },
  { monthFrom: 3, steps: 10000 },
  { monthFrom: 4, steps: 11000 },
  { monthFrom: 6, steps: 12000 },
];

// Repère d'interface : ajuste ton hydratation selon ta soif, ton activité et les conseils reçus.
export const WATER_TARGET_L = 3.5;
