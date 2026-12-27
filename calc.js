// Tous les montants sont en cents (nombres entiers) pour éviter les erreurs d'arrondi.

// « 12,50 », « 12.50 $ » ou « 1 250 » -> cents ; null si invalide ou zéro.
function lireMontant(texte) {
  const t = texte.replace(/[\s$]/g, '').replace(',', '.');
  if (!/^(\d{1,6}(\.\d{0,2})?|\.\d{1,2})$/.test(t)) return null;
  return Math.round(Number(t) * 100) || null;
}

// Date locale « 2026-12-27 » (toISOString donnerait la date de Londres).
function cleDate(d) {
  const deux = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}

// jourPaye : 0 = dimanche ... 6 = samedi. Le jour de paye commence la semaine.
// paiements : montants par mois, ex. { loyer: 100000, hydro: 8000 } ; chaque paye en garde 12/52.
// persos : paiements ajoutés à la main, ex. [{ nom: 'Gym', cents: 3000 }].
function calculer({ budget: paye, paiements = {}, persos = [], jourPaye, depenses }, maintenant) {
  const paiementsMois = [...Object.values(paiements), ...persos.map((p) => p.cents)].reduce((somme, cents) => somme + cents, 0);
  const garde = Math.round((paiementsMois * 12) / 52);
  const budget = paye - garde;
  const joursPasses = (maintenant.getDay() - jourPaye + 7) % 7;
  const joursRestants = 7 - joursPasses;
  const aujourdhui = cleDate(maintenant);
  const debut = cleDate(new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - joursPasses));

  const semaine = depenses.filter((d) => d.date >= debut && d.date <= aujourdhui);
  const total = (liste) => liste.reduce((somme, d) => somme + d.cents, 0);
  const depenseAujourdhui = total(semaine.filter((d) => d.date === aujourdhui));
  const depenseAvant = total(semaine) - depenseAujourdhui;

  const montantDuJour = Math.round((budget - depenseAvant) / joursRestants);
  const resteJour = montantDuJour - depenseAujourdhui;

  let couleur = 'rouge';
  if (resteJour > 0 && resteJour * 2 > montantDuJour) couleur = 'vert';
  else if (resteJour > 0 && resteJour * 5 > montantDuJour) couleur = 'jaune';

  return { paiementsMois, garde, montantDuJour, resteJour, resteSemaine: budget - total(semaine), joursRestants, couleur, semaine };
}

if (typeof module !== 'undefined') module.exports = { lireMontant, cleDate, calculer };
