// Aide pratique centrée sur le suivi en salle et la perte de poids.

import { Panel, SectionTitle } from "../components/ui-kit";

function GuidePage() {
  return (
    <>
      <SectionTitle sub="Quelques repères simples pour utiliser tes données et voir tes progrès.">Conseils</SectionTitle>

      <Panel title="1. Note chaque séance">
        <ul className="space-y-2 text-[12.5px] leading-relaxed text-ink-dim">
          <li>• Choisis la date, puis ajoute les machines, haltères ou exercices que tu as réellement utilisés.</li>
          <li>• Pour chaque série de musculation, note la charge en kilogrammes et le nombre de répétitions.</li>
          <li>• Pour le tapis, le vélo ou le rameur, note la durée et, quand elle est disponible, la distance.</li>
          <li>• Ajoute une note si tu veux garder une trace de tes sensations ou des consignes du coach.</li>
        </ul>
      </Panel>

      <Panel title="2. Comprends ta progression" delay={50}>
        <ul className="space-y-2 text-[12.5px] leading-relaxed text-ink-dim">
          <li>• Avant un exercice, regarde la ligne « Dernière fois » pour retrouver ta précédente performance.</li>
          <li>• Compare les mêmes machines et les mêmes réglages : les chiffres ne sont pas toujours comparables d'un appareil à l'autre.</li>
          <li>• Cherche d'abord des répétitions propres et régulières. Augmente la charge progressivement, sans sacrifier la technique.</li>
          <li>• La page Progrès conserve la meilleure charge notée pour chaque exercice et tes séances récentes.</li>
        </ul>
      </Panel>

      <Panel title="3. Suis aussi ton corps" delay={100}>
        <ul className="space-y-2 text-[12.5px] leading-relaxed text-ink-dim">
          <li>• Pèse-toi dans des conditions comparables, idéalement le matin. Regarde la tendance et la moyenne, pas une seule journée.</li>
          <li>• Mesure ton tour de taille environ une fois par semaine, au même endroit et sans serrer le mètre.</li>
          <li>• Une baisse de poids n'est pas le seul progrès : les mensurations, la régularité et les performances en salle comptent aussi.</li>
        </ul>
      </Panel>

      <Panel title="4. Garde le journal alimentaire" delay={150}>
        <p className="text-[12.5px] leading-relaxed text-ink-dim">
          Le suivi des repas et des calories reste utile pour comprendre tes apports pendant la perte de poids. Les valeurs
          affichées sont des estimations : pèse les portions lorsque c'est possible et évite de considérer une estimation
          calorique comme une mesure exacte de ce que tu as brûlé à la salle.
        </p>
      </Panel>

      <Panel title="5. Fais de la sécurité une priorité" delay={200}>
        <p className="text-[12.5px] leading-relaxed text-ink-dim">
          Utilise le programme établi avec ton coach ou le personnel de la salle : cette application sert à enregistrer
          ton entraînement, pas à remplacer un encadrement. Apprends le réglage des machines et la bonne technique avant
          d'augmenter les charges. Arrête l'exercice en cas de douleur inhabituelle, de vertige ou d'essoufflement anormal,
          et demande un avis médical si nécessaire.
        </p>
      </Panel>

      <Panel title="Tes données et tes sauvegardes" delay={250}>
        <p className="text-[12.5px] leading-relaxed text-ink-dim">
          Les données sont conservées dans le stockage du navigateur sur cet appareil. Elles ne se synchronisent pas
          automatiquement entre plusieurs téléphones. Ouvre Réglages → Sauvegarde et exporte régulièrement le fichier
          JSON pour conserver une copie ou transférer ton suivi.
        </p>
      </Panel>
    </>
  );
}

export default GuidePage;
