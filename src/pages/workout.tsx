// Journal de salle : séances libres, séries, charges, répétitions et cardio.

import { useState } from "react";
import { Button, Panel, SectionTitle, useToast } from "../components/ui-kit";
import { RestTimer } from "../components/rest-timer";
import {
  addGymExercise,
  addGymSet,
  finishGymSession,
  removeGymExercise,
  todayISO,
  updateGymCardio,
  updateGymSet,
  updateGymSessionNotes,
  useStore,
  type GymExerciseKind,
  type GymExerciseLog,
  type GymSetLog,
} from "../lib/store";
import { lastGymPerformance, sessionsThisWeek } from "../lib/calc";

const EXERCISES: { name: string; kind: GymExerciseKind }[] = [
  { name: "Chest press (machine)", kind: "strength" },
  { name: "Développé couché", kind: "strength" },
  { name: "Développé incliné", kind: "strength" },
  { name: "Pec deck", kind: "strength" },
  { name: "Développé-assis à la machine", kind: "strength" },
  { name: "Tirage au menton avec barre", kind: "strength" },
  { name: "Développé militaire assis avec barre", kind: "strength" },
  { name: "Tirage nuque à la poulie", kind: "strength" },
  { name: "Tirage vertical", kind: "strength" },
  { name: "Rowing assis", kind: "strength" },
  { name: "Rowing machine", kind: "strength" },
  { name: "Shoulder press", kind: "strength" },
  { name: "Élévations latérales", kind: "strength" },
  { name: "Curl biceps", kind: "strength" },
  { name: "Extension triceps à la corde", kind: "strength" },
  { name: "Crunch abdominal", kind: "strength" },
  { name: "Presse à cuisses inclinée (45°)", kind: "strength" },
  { name: "Hack squat", kind: "strength" },
  { name: "Leg curl allongé", kind: "strength" },
  { name: "Extension lombaire", kind: "strength" },
  { name: "Curl avec haltère", kind: "strength" },
  { name: "Extension-couché avec barre", kind: "strength" },
  { name: "Mollets assis", kind: "strength" },
  { name: "Presse à cuisses", kind: "strength" },
  { name: "Leg extension", kind: "strength" },
  { name: "Hip thrust", kind: "strength" },
  { name: "Mollets machine", kind: "strength" },
  { name: "Abdominaux machine", kind: "strength" },
  { name: "Tapis de course", kind: "cardio" },
  { name: "Vélo", kind: "cardio" },
  { name: "Vélo elliptique", kind: "cardio" },
  { name: "Rameur", kind: "cardio" },
  { name: "Escaliers", kind: "cardio" },
];

const MY_GYM_ROUTINE: { name: string; kind: GymExerciseKind; reps: number }[] = [
  { name: "Tirage vertical", kind: "strength", reps: 10 },
  { name: "Chest press (machine)", kind: "strength", reps: 10 },
  { name: "Pec deck", kind: "strength", reps: 10 },
  { name: "Développé militaire assis avec barre", kind: "strength", reps: 10 },
  { name: "Leg extension", kind: "strength", reps: 10 },
  { name: "Presse à cuisses inclinée (45°)", kind: "strength", reps: 10 },
  { name: "Leg curl allongé", kind: "strength", reps: 10 },
  { name: "Crunch abdominal", kind: "strength", reps: 10 },
  { name: "Extension triceps à la corde", kind: "strength", reps: 10 },
];

const LEVEL_B_EXERCISES = [
  "Pec deck",
  "Développé-assis à la machine",
  "Tirage au menton avec barre",
  "Développé militaire assis avec barre",
  "Tirage nuque à la poulie",
  "Presse à cuisses inclinée (45°)",
  "Hack squat",
  "Leg curl allongé",
  "Extension lombaire",
  "Curl avec haltère",
  "Extension-couché avec barre",
  "Mollets assis",
];

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function numberOrNull(value: string): number | null {
  if (!value.trim()) return null;
  const number = Number(value.replace(",", "."));
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function previousSummary(exercise: GymExerciseLog): string {
  if (exercise.kind === "cardio") {
    const values = [
      exercise.minutes != null ? `${exercise.minutes} min` : null,
      exercise.distanceKm != null ? `${exercise.distanceKm} km` : null,
    ].filter(Boolean);
    return values.join(" · ") || "Aucune donnée";
  }
  return exercise.sets
    .filter((set) => set.kg != null || set.reps != null)
    .map((set) => `${set.kg ?? "—"} kg × ${set.reps ?? "—"}`)
    .join(" · ") || "Aucune série renseignée";
}

function WorkoutPage() {
  const s = useStore();
  const today = todayISO();
  const [date, setDate] = useState(today);
  const [choice, setChoice] = useState(EXERCISES[0]!.name);
  const [customName, setCustomName] = useState("");
  const [customKind, setCustomKind] = useState<GymExerciseKind>("strength");
  const { toast, node } = useToast();

  const session = s.gymSessions[date];
  const exercises = session?.exercises ?? [];
  const addSelectedExercise = () => {
    const name = customName.trim() || choice;
    const kind = customName.trim()
      ? customKind
      : EXERCISES.find((exercise) => exercise.name === choice)?.kind ?? "strength";
    if (!name) return toast("Choisis un exercice ou saisis son nom.");
    if (exercises.some((exercise) => exercise.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      return toast("Cet exercice est déjà dans la séance.");
    }
    addGymExercise(date, name, kind);
    setCustomName("");
    toast("Exercice ajouté");
  };

  const addMyGymRoutine = () => {
    let added = 0;
    for (const exercise of MY_GYM_ROUTINE) {
      const alreadyExists = (s.gymSessions[date]?.exercises ?? []).some(
        (entry) => entry.name.toLocaleLowerCase() === exercise.name.toLocaleLowerCase(),
      );
      if (alreadyExists) continue;
      addGymExercise(date, exercise.name, exercise.kind, exercise.reps);
      added += 1;
    }
    toast(
      added
        ? `Ta séance habituelle : ${added} exercice(s) ajouté(s)`
        : "Ta séance habituelle est déjà enregistrée.",
    );
  };

  const addLevelBSession = () => {
    let added = 0;
    for (const name of LEVEL_B_EXERCISES) {
      const alreadyExists = (s.gymSessions[date]?.exercises ?? []).some(
        (exercise) => exercise.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      );
      if (alreadyExists) continue;
      addGymExercise(date, name, "strength", 10);
      added += 1;
    }
    toast(added ? `Séance Niveau B : ${added} exercice(s) ajouté(s)` : "Les exercices du Niveau B sont déjà présents.");
  };

  const strengthCount = exercises.filter((exercise) => exercise.kind === "strength").length;
  const cardioCount = exercises.filter((exercise) => exercise.kind === "cardio").length;

  return (
    <>
      {node}
      <SectionTitle sub="Enregistre ce que tu fais réellement à la salle, exercice par exercice.">Séance</SectionTitle>

      <Panel title="Date de la séance">
        <input
          className="field"
          type="date"
          value={date}
          min={s.profile?.startDate}
          max={today}
          onChange={(event) => setDate(event.target.value)}
        />
        <p className="mt-2 text-[11px] text-ink-faint">{formatDate(date)}</p>
      </Panel>

      {date === today && <RestTimer />}

      <Panel
        title="Ajouter un exercice"
        action={<span className="font-mono text-[10px] text-ink-faint">{sessionsThisWeek(s)} séances cette semaine</span>}
      >
        <label className="mb-2 block text-[11px] uppercase tracking-[0.06em] text-ink-faint">Exercice courant</label>
        <select className="field mb-3" value={choice} onChange={(event) => setChoice(event.target.value)}>
          <optgroup label="Musculation">
            {EXERCISES.filter((exercise) => exercise.kind === "strength").map((exercise) => (
              <option key={exercise.name} value={exercise.name}>{exercise.name}</option>
            ))}
          </optgroup>
          <optgroup label="Cardio">
            {EXERCISES.filter((exercise) => exercise.kind === "cardio").map((exercise) => (
              <option key={exercise.name} value={exercise.name}>{exercise.name}</option>
            ))}
          </optgroup>
        </select>
        <Button className="w-full" onClick={addSelectedExercise}>+ Ajouter à la séance</Button>
        <Button className="mt-2 w-full" variant="ghost" onClick={addMyGymRoutine}>
          Charger ma séance habituelle · 3 × 10
        </Button>
        <Button className="mt-2 w-full" variant="ghost" onClick={addLevelBSession}>
          Charger la séance Niveau B · 3 × 10
        </Button>
        <p className="mt-1.5 text-[10px] leading-relaxed text-ink-faint">
          Ajoute les exercices lisibles sur la fiche de ta salle. Tu peux ensuite en retirer ou en compléter.
        </p>

        <div className="my-3 flex items-center gap-2">
          <div className="h-px flex-1 bg-line" />
          <span className="text-[10px] text-ink-faint">OU PERSONNALISER</span>
          <div className="h-px flex-1 bg-line" />
        </div>
        <input
          className="field mb-2"
          value={customName}
          onChange={(event) => setCustomName(event.target.value)}
          placeholder="Ex. : machine spécifique de ta salle"
          maxLength={60}
        />
        <div className="flex gap-2">
          <select className="field min-w-0 flex-1" value={customKind} onChange={(event) => setCustomKind(event.target.value as GymExerciseKind)}>
            <option value="strength">Musculation</option>
            <option value="cardio">Cardio</option>
          </select>
          <Button variant="ghost" onClick={addSelectedExercise} disabled={!customName.trim()}>Ajouter</Button>
        </div>
      </Panel>

      <Panel
        title={session?.name ?? "Ta séance"}
        action={
          <span className={`rounded-full px-2.5 py-1 text-[10px] ${session?.done ? "bg-good/15 text-good" : "bg-surface-2 text-ink-faint"}`}>
            {session?.done ? "Terminée" : exercises.length ? "En cours" : "À commencer"}
          </span>
        }
      >
        {exercises.length === 0 ? (
          <div className="py-5 text-center">
            <div className="mb-2 text-2xl">🏋️</div>
            <p className="text-[13px] text-ink-dim">Aucun exercice enregistré pour cette date.</p>
            <p className="mt-1 text-[11px] text-ink-faint">Ajoute les exercices de ta séance, puis note chaque série.</p>
          </div>
        ) : (
          <>
            <div className="mb-3 grid grid-cols-3 gap-2">
              <Stat value={String(exercises.length)} label="exercices" />
              <Stat value={String(strengthCount)} label="musculation" />
              <Stat value={String(cardioCount)} label="cardio" />
            </div>
            <div className="space-y-3">
              {exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  date={date}
                  previous={lastGymPerformance(s, exercise.name, date)}
                  onSetChange={(index, value) => updateGymSet(date, exercise.id, index, value)}
                  onAddSet={() => addGymSet(date, exercise.id)}
                  onCardioChange={(patch) => updateGymCardio(date, exercise.id, patch)}
                  onRemove={() => removeGymExercise(date, exercise.id)}
                />
              ))}
            </div>
            <label className="mt-4 block text-[11px] uppercase tracking-[0.06em] text-ink-faint">Notes de séance</label>
            <textarea
              className="field mt-1 min-h-20 resize-y text-[12px]"
              value={session?.notes ?? ""}
              onChange={(event) => updateGymSessionNotes(date, event.target.value)}
              placeholder="Énergie, sensations, remarques du coach, douleur à signaler..."
            />
            <Button
              className="mt-3 w-full"
              variant={session?.done ? "ghost" : "solid"}
              onClick={() => {
                finishGymSession(date);
                toast(session?.done ? "Séance rouverte" : "Séance terminée et enregistrée");
              }}
            >
              {session?.done ? "Rouvrir la séance" : "Terminer la séance"}
            </Button>
          </>
        )}
      </Panel>
    </>
  );
}

function ExerciseCard({
  exercise,
  date,
  previous,
  onSetChange,
  onAddSet,
  onCardioChange,
  onRemove,
}: {
  exercise: GymExerciseLog;
  date: string;
  previous: { iso: string; exercise: GymExerciseLog } | null;
  onSetChange: (index: number, value: GymSetLog) => void;
  onAddSet: () => void;
  onCardioChange: (patch: Partial<Pick<GymExerciseLog, "minutes" | "distanceKm" | "notes">>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-[14px] border border-line bg-surface-2/60 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[13.5px] font-semibold">{exercise.name}</div>
          <div className="mt-0.5 text-[10px] uppercase tracking-[0.05em] text-ink-faint">
            {exercise.kind === "strength" ? "Musculation · kg × répétitions" : "Cardio · durée et distance"}
          </div>
          {exercise.kind === "strength" && exercise.targetReps != null && (
            <div className="mt-1 text-[10px] font-medium text-accent">
              Programme : {exercise.targetSets ?? 3} séries × {exercise.targetReps} répétitions
            </div>
          )}
        </div>
        <button type="button" onClick={onRemove} className="rounded-md px-2 text-lg leading-5 text-ink-faint" aria-label={`Supprimer ${exercise.name}`}>×</button>
      </div>

      {previous && (
        <div className="mt-2 rounded-[9px] bg-surface px-2.5 py-2">
          <div className="text-[9px] uppercase tracking-[0.06em] text-ink-faint">
            Dernière fois · {new Date(`${previous.iso}T00:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-accent">{previousSummary(previous.exercise)}</div>
        </div>
      )}

      {exercise.kind === "strength" ? (
        <>
          <div className="mt-3 grid grid-cols-[52px_1fr_1fr] items-center gap-2 text-[9px] uppercase tracking-[0.05em] text-ink-faint">
            <span>Série</span><span>Charge (kg)</span><span>Répétitions</span>
          </div>
          {exercise.sets.map((set, index) => (
            <div key={index} className="mt-1.5 grid grid-cols-[52px_1fr_1fr] items-center gap-2">
              <span className="font-mono text-[11px] text-ink-faint">#{index + 1}</span>
              <input
                className="field min-w-0 py-2 text-center text-[13px]"
                type="number"
                min="0"
                step="0.5"
                inputMode="decimal"
                placeholder="kg"
                value={set.kg ?? ""}
                onChange={(event) => onSetChange(index, { ...set, kg: numberOrNull(event.target.value) })}
              />
              <input
                className="field min-w-0 py-2 text-center text-[13px]"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                placeholder="reps"
                value={set.reps ?? ""}
                onChange={(event) => onSetChange(index, { ...set, reps: numberOrNull(event.target.value) })}
              />
            </div>
          ))}
          <button type="button" onClick={onAddSet} className="mt-2 text-[11px] font-semibold text-accent">+ Ajouter une série</button>
        </>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-[10px] text-ink-faint">Durée (minutes)
            <input className="field mt-1 py-2 text-[13px]" type="number" min="0" step="1" placeholder="20" value={exercise.minutes ?? ""} onChange={(event) => onCardioChange({ minutes: numberOrNull(event.target.value) })} />
          </label>
          <label className="text-[10px] text-ink-faint">Distance (km)
            <input className="field mt-1 py-2 text-[13px]" type="number" min="0" step="0.1" placeholder="2.5" value={exercise.distanceKm ?? ""} onChange={(event) => onCardioChange({ distanceKm: numberOrNull(event.target.value) })} />
          </label>
        </div>
      )}
      {exercise.kind === "cardio" && (
        <input className="field mt-2 py-2 text-[11px]" value={exercise.notes} onChange={(event) => onCardioChange({ notes: event.target.value })} placeholder="Vitesse, inclinaison, résistance..." />
      )}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return <div className="rounded-[10px] border border-line bg-surface-2 px-1.5 py-2 text-center"><div className="font-mono text-[15px] font-semibold">{value}</div><div className="mt-0.5 text-[9px] uppercase text-ink-faint">{label}</div></div>;
}

export default WorkoutPage;
