// Shared condition_key -> human label mapping, kept in one place so
// Settings, BystanderMode, and AlertHistory always agree. Mirrors the
// server's seeded first_aid table (see server/src/data/firstAid.js).
export const CONDITION_LABELS = {
  stroke: 'Stroke',
  heart_attack: 'Heart Attack',
  seizure_epilepsy: 'Seizure / Epilepsy',
  allergic_reaction: 'Allergic Reaction',
  choking: 'Choking',
  severe_bleeding: 'Severe Bleeding',
  fracture_broken_bone: 'Fracture / Broken Bone',
  unconsciousness: 'Unconsciousness',
  burns: 'Burns',
  diabetic_emergency: 'Diabetic Emergency',
  asthma_attack: 'Asthma Attack',
  other: 'Other',
};

export function conditionLabel(key) {
  return CONDITION_LABELS[key] || key;
}
