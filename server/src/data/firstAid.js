// Basic first-aid guidance shown on the Bystander Mode screen.
// This is general public-health guidance for lay responders, not a
// substitute for professional medical training or advice.

const firstAid = [
  {
    condition_key: 'stroke',
    label: 'Stroke',
    keywords: 'stroke face drooping arm weakness slurred speech confusion sudden numbness one side dizziness balance fast',
    steps: [
      'Note the time symptoms started \u2014 it\u2019s critical for treatment.',
      'Check FAST signs: Face drooping, Arm weakness, Speech difficulty, Time to call for help.',
      'Keep the person calm and lying on their side if they are not fully alert.',
      'Do not give food, water, or medication.',
      'Loosen tight clothing and monitor breathing until help arrives.',
    ],
    warnings: [
      'Do not let the person drive or walk unassisted.',
      'Symptoms can worsen quickly \u2014 do not wait to see if they pass.',
    ],
  },
  {
    condition_key: 'heart_attack',
    label: 'Heart Attack',
    keywords: 'cardiac heart attack chest pain pressure tightness sweating shortness breath left arm jaw pain nausea clutching chest',
    steps: [
      'Help the person sit down, rest, and stay calm.',
      'Loosen any tight clothing around the chest and neck.',
      'If prescribed, help them take their own aspirin or nitroglycerin.',
      'If they become unresponsive and stop breathing normally, begin CPR.',
      'Stay with them and monitor breathing and pulse until help arrives.',
    ],
    warnings: [
      'Do not let the person exert themselves or walk around.',
      'Do not give food or water.',
    ],
  },
  {
    condition_key: 'seizure_epilepsy',
    label: 'Seizure / Epilepsy',
    keywords: 'seizure epilepsy convulsion shaking twitching fit jerking movements unconscious staring foaming mouth fits',
    steps: [
      'Ease the person to the floor and clear the area of hard or sharp objects.',
      'Turn them gently onto one side to keep the airway clear.',
      'Cushion their head with something soft.',
      'Time the seizure from start to finish.',
      'Stay with them until they are fully alert; speak calmly as they recover.',
    ],
    warnings: [
      'Never put anything in their mouth or try to hold them down.',
      'Call for emergency help if the seizure lasts more than 5 minutes.',
    ],
  },
  {
    condition_key: 'allergic_reaction',
    label: 'Allergic Reaction',
    keywords: 'allergy allergic anaphylaxis swelling face throat hives rash sting bee bite breathing difficulty tongue lips epipen',
    steps: [
      'Ask if they carry an epinephrine auto-injector and help them use it if so.',
      'Have them sit upright if breathing is difficult, or lie flat if feeling faint.',
      'Remove or avoid the trigger if known (food, insect, medication).',
      'Loosen tight clothing and keep them calm.',
      'Watch closely for swelling of the face or throat, or trouble breathing.',
    ],
    warnings: [
      'Severe reactions can worsen within minutes \u2014 do not leave them alone.',
      'A second dose of epinephrine may be needed after 5\u201315 minutes.',
    ],
  },
  {
    condition_key: 'choking',
    label: 'Choking',
    keywords: 'choking cannot speak coughing gagging clutching throat blue face blocked airway cant breathe',
    steps: [
      'Ask "Are you choking?" \u2014 if they can cough or speak, encourage coughing.',
      'If they cannot breathe, cough, or speak, give 5 firm back blows between the shoulder blades.',
      'Follow with 5 abdominal thrusts (Heimlich maneuver).',
      'Alternate back blows and abdominal thrusts until the object clears.',
      'If they become unresponsive, begin CPR and check the mouth before rescue breaths.',
    ],
    warnings: [
      'Do not perform abdominal thrusts on infants under 1 year \u2014 use back blows and chest thrusts instead.',
      'Call for emergency help immediately if the airway stays blocked.',
    ],
  },
  {
    condition_key: 'severe_bleeding',
    label: 'Severe Bleeding',
    keywords: 'bleeding blood wound cut gash injury laceration deep cut hemorrhage soaked',
    steps: [
      'Apply firm, direct pressure to the wound with a clean cloth or bandage.',
      'Keep pressing without lifting the cloth to check \u2014 add more layers if soaked through.',
      'Raise the injured area above heart level if possible.',
      'If bleeding doesn\u2019t stop, apply pressure to the nearest pressure point.',
      'Keep the person warm and still to reduce shock.',
    ],
    warnings: [
      'Do not remove any object stuck in a wound \u2014 pad around it instead.',
      'Watch for signs of shock: pale skin, rapid breathing, confusion.',
    ],
  },
  {
    condition_key: 'fracture_broken_bone',
    label: 'Fracture / Broken Bone',
    keywords: 'fracture broken bone snap crack limb deformity swelling cannot move injury fell',
    steps: [
      'Keep the injured area still and do not attempt to straighten it.',
      'Immobilize the area using a splint or rolled-up newspaper/magazine.',
      'Apply a cold pack wrapped in cloth to reduce swelling.',
      'Check for circulation below the injury (warmth, color, pulse).',
      'Seek immediate medical attention.',
    ],
    warnings: [
      'Do not attempt to realign the bone.',
      'Watch for signs of shock: pale skin, rapid breathing, confusion.',
    ],
  },
  {
    condition_key: 'unconsciousness',
    label: 'Unconsciousness',
    keywords: 'unconscious unresponsive fainted passed out collapsed not moving not waking up',
    steps: [
      'Check for responsiveness \u2014 tap their shoulder and speak loudly.',
      'Check breathing and pulse for up to 10 seconds.',
      'If breathing, place them in the recovery position on their side.',
      'If not breathing normally, begin CPR immediately.',
      'Keep the airway clear and monitor continuously until help arrives.',
    ],
    warnings: [
      'Do not give anything to eat or drink.',
      'Do not leave them lying flat on their back unattended.',
    ],
  },
  {
    condition_key: 'burns',
    label: 'Burns',
    keywords: 'burn burnt scald fire hot liquid chemical blister red skin pain scalded',
    steps: [
      'Cool the burn under cool (not icy) running water for 10\u201320 minutes.',
      'Remove jewelry or tight clothing near the burn before swelling starts.',
      'Cover loosely with a clean, non-stick cloth or cling film.',
      'Do not apply ice, butter, or ointments.',
      'Keep the person warm and monitor for signs of shock.',
    ],
    warnings: [
      'Do not burst any blisters.',
      'Seek immediate care for burns larger than a palm, or on the face, hands or genitals.',
    ],
  },
  {
    condition_key: 'diabetic_emergency',
    label: 'Diabetic Emergency',
    keywords: 'diabetic diabetes sugar glucose shaky sweating confusion hunger dizzy pale insulin low high blood sugar',
    steps: [
      'Check blood sugar immediately if a meter is available.',
      'If conscious and able to swallow, give fast-acting sugar (glucose tablets, juice, candy).',
      'If unconscious, do not give anything by mouth \u2014 place in the recovery position.',
      'Recheck symptoms after 15 minutes; repeat sugar if still low and conscious.',
      'Seek medical help if there\u2019s no improvement or consciousness is lost.',
    ],
    warnings: [
      'Never give food or drink to someone who is unconscious.',
      'Confusion or slurred speech can look like intoxication \u2014 check for a medical ID.',
    ],
  },
  {
    condition_key: 'asthma_attack',
    label: 'Asthma Attack',
    keywords: 'asthma wheezing breathing difficulty tight chest coughing cannot breathe inhaler gasping blue lips wheeze',
    steps: [
      'Help them sit upright and stay calm \u2014 do not lie them down.',
      'Help them use their reliever inhaler (usually blue), one puff at a time.',
      'Encourage slow, steady breaths.',
      'Loosen tight clothing around the neck and chest.',
      'If there\u2019s no improvement after a few minutes, repeat the inhaler as directed.',
    ],
    warnings: [
      'Call for emergency help if lips or fingertips turn blue, or they can\u2019t speak in full sentences.',
      'Do not leave them alone during an attack.',
    ],
  },
  {
    condition_key: 'other',
    label: 'Other',
    keywords: 'unresponsive unknown collapsed not moving unsure general emergency help',
    steps: [
      'Ensure the immediate area is safe for you and the person.',
      'Check if they are responsive and breathing normally.',
      'Keep them still, calm, and comfortable while help is on the way.',
      'Do not move them unless they are in immediate danger.',
      'Note any visible symptoms or changes to report to responders.',
    ],
    warnings: [
      'Do not give food, water, or medication unless directed.',
      'Stay with them until emergency responders or contacts arrive.',
    ],
  },
];

module.exports = firstAid;
