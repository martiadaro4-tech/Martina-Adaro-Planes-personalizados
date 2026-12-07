import { Exercise, GymClient, GymPlan, PlanGoal, PlanLevel, WorkoutDay } from '../types/gym';

export const INITIAL_EXERCISES: Exercise[] = [
  // Pecho
  {
    id: 'ex-bench-bar',
    name: 'Press de banca plano con barra',
    muscle: 'Pecho',
    equipment: 'Barra',
    cue: 'Escápulas retraídas, descenso controlado hasta rozar el esternón.',
    defaultSets: 4,
    defaultReps: '6-8',
    defaultRestSec: 120,
  },
  {
    id: 'ex-incline-db',
    name: 'Press inclinado con mancuernas',
    muscle: 'Pecho',
    equipment: 'Mancuernas',
    cue: 'Banco a 30°, codos a 45° respecto al torso, recorrido completo.',
    defaultSets: 3,
    defaultReps: '8-10',
    defaultRestSec: 90,
  },
  {
    id: 'ex-cable-fly',
    name: 'Cruces en polea alta',
    muscle: 'Pecho',
    equipment: 'Polea',
    cue: 'Ligera flexión de codos constante, junta las manos al frente.',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-chest-press-machine',
    name: 'Press de pecho en máquina convergente',
    muscle: 'Pecho',
    equipment: 'Máquina',
    cue: 'Ajusta el asiento a la altura media del pecho y empuja sin despegar hombros.',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSec: 75,
  },
  {
    id: 'ex-dips',
    name: 'Fondos en paralelas',
    muscle: 'Pecho',
    equipment: 'Peso corporal',
    cue: 'Inclina levemente el torso hacia adelante para enfatizar pectoral.',
    defaultSets: 3,
    defaultReps: '8-12',
    defaultRestSec: 90,
  },
  {
    id: 'ex-pushups',
    name: 'Flexiones de brazos',
    muscle: 'Pecho',
    equipment: 'Peso corporal',
    cue: 'Cuerpo alineado en plancha, core firme durante todo el empuje.',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSec: 60,
  },

  // Espalda
  {
    id: 'ex-pullups',
    name: 'Dominadas pronas',
    muscle: 'Espalda',
    equipment: 'Peso corporal',
    cue: 'Inicia el movimiento deprimiendo escápulas, lleva el pecho hacia la barra.',
    defaultSets: 4,
    defaultReps: '6-10',
    defaultRestSec: 120,
  },
  {
    id: 'ex-lat-pulldown',
    name: 'Jalón al pecho en polea',
    muscle: 'Espalda',
    equipment: 'Polea',
    cue: 'Agarre ligeramente más ancho que hombros, evita balancear el tronco.',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSec: 90,
  },
  {
    id: 'ex-barbell-row',
    name: 'Remo con barra inclinado',
    muscle: 'Espalda',
    equipment: 'Barra',
    cue: 'Espalda neutra a 45°, tracciona hacia la zona umbilical.',
    defaultSets: 4,
    defaultReps: '8-10',
    defaultRestSec: 90,
  },
  {
    id: 'ex-seated-cable-row',
    name: 'Remo sentado en polea baja',
    muscle: 'Espalda',
    equipment: 'Polea',
    cue: 'Pecho erguido, pausa breve de 1 segundo al juntar escápulas.',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSec: 75,
  },
  {
    id: 'ex-db-row',
    name: 'Remo a una mano con mancuerna',
    muscle: 'Espalda',
    equipment: 'Mancuernas',
    cue: 'Lleva el codo hacia la cadera manteniendo la columna estable.',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSec: 75,
  },
  {
    id: 'ex-facepull',
    name: 'Face pull en polea con soga',
    muscle: 'Espalda',
    equipment: 'Polea',
    cue: 'Tira hacia la frente rotando externamente los hombros al final.',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 60,
  },

  // Piernas
  {
    id: 'ex-squat',
    name: 'Sentadilla trasera con barra',
    muscle: 'Piernas',
    equipment: 'Barra',
    cue: 'Rodillas alineadas con la punta de los pies, profundidad paralela o mayor.',
    defaultSets: 4,
    defaultReps: '6-8',
    defaultRestSec: 150,
  },
  {
    id: 'ex-rdl',
    name: 'Peso muerto rumano con barra',
    muscle: 'Piernas',
    equipment: 'Barra',
    cue: 'Bisagra de cadera, barra pegada a las piernas sintiendo tensión en isquios.',
    defaultSets: 4,
    defaultReps: '8-10',
    defaultRestSec: 120,
  },
  {
    id: 'ex-leg-press',
    name: 'Prensa inclinada 45°',
    muscle: 'Piernas',
    equipment: 'Máquina',
    cue: 'No despegues la zona lumbar del respaldo al descender.',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSec: 90,
  },
  {
    id: 'ex-bulgarian',
    name: 'Zancada búlgara con mancuernas',
    muscle: 'Piernas',
    equipment: 'Mancuernas',
    cue: 'Torso levemente inclinado para mayor activación de glúteo y cuádriceps.',
    defaultSets: 3,
    defaultReps: '10 por pierna',
    defaultRestSec: 90,
  },
  {
    id: 'ex-leg-curl',
    name: 'Curl femoral tumbado en máquina',
    muscle: 'Piernas',
    equipment: 'Máquina',
    cue: 'Cadera pegada al banco en todo momento, excéntrica de 2 segundos.',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-leg-extension',
    name: 'Extensiones de cuádriceps',
    muscle: 'Piernas',
    equipment: 'Máquina',
    cue: 'Pausa de 1 segundo arriba con contracción completa.',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-hip-thrust',
    name: 'Hip thrust con barra',
    muscle: 'Piernas',
    equipment: 'Barra',
    cue: 'Mentón recogido, extensión completa de cadera apretando glúteos arriba.',
    defaultSets: 4,
    defaultReps: '8-12',
    defaultRestSec: 90,
  },
  {
    id: 'ex-calf-raise',
    name: 'Elevación de talones de pie',
    muscle: 'Piernas',
    equipment: 'Máquina',
    cue: 'Pausa abajo en estiramiento y sube de forma explosiva.',
    defaultSets: 4,
    defaultReps: '12-15',
    defaultRestSec: 45,
  },

  // Hombros
  {
    id: 'ex-ohp-bar',
    name: 'Press militar con barra de pie',
    muscle: 'Hombros',
    equipment: 'Barra',
    cue: 'Glúteos y abdomen firmes, empuja en línea vertical sobre la cabeza.',
    defaultSets: 4,
    defaultReps: '6-8',
    defaultRestSec: 120,
  },
  {
    id: 'ex-db-shoulder-press',
    name: 'Press de hombros con mancuernas',
    muscle: 'Hombros',
    equipment: 'Mancuernas',
    cue: 'Codos ligeramente adelantados respecto al plano escapular.',
    defaultSets: 3,
    defaultReps: '8-10',
    defaultRestSec: 90,
  },
  {
    id: 'ex-lateral-raise',
    name: 'Elevaciones laterales con mancuernas',
    muscle: 'Hombros',
    equipment: 'Mancuernas',
    cue: 'Eleva hacia los costados liderando con los codos, sin encoger trapecios.',
    defaultSets: 4,
    defaultReps: '12-15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-cable-lateral',
    name: 'Elevación lateral en polea baja',
    muscle: 'Hombros',
    equipment: 'Polea',
    cue: 'Tensión continua desde el inicio del recorrido.',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-rear-delt-machine',
    name: 'Pájaros en máquina (deltoide posterior)',
    muscle: 'Hombros',
    equipment: 'Máquina',
    cue: 'Pecho apoyado, abre los brazos pensando en alejar las manos.',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 60,
  },

  // Brazos
  {
    id: 'ex-barbell-curl',
    name: 'Curl de bíceps con barra Z',
    muscle: 'Brazos',
    equipment: 'Barra',
    cue: 'Codos fijos a los costados, sin impulso lumbar.',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSec: 60,
  },
  {
    id: 'ex-hammer-curl',
    name: 'Curl martillo con mancuernas',
    muscle: 'Brazos',
    equipment: 'Mancuernas',
    cue: 'Agarre neutro, controla la bajada durante 2 segundos.',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSec: 60,
  },
  {
    id: 'ex-incline-curl',
    name: 'Curl en banco inclinado con mancuernas',
    muscle: 'Brazos',
    equipment: 'Mancuernas',
    cue: 'Banco a 45° para máximo estiramiento del bíceps.',
    defaultSets: 3,
    defaultReps: '10-12',
    defaultRestSec: 60,
  },
  {
    id: 'ex-tricep-pushdown',
    name: 'Extensión de tríceps en polea con barra',
    muscle: 'Brazos',
    equipment: 'Polea',
    cue: 'Codos pegados al torso, bloquea abajo con control.',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-overhead-tricep',
    name: 'Extensión de tríceps tras nuca en polea',
    muscle: 'Brazos',
    equipment: 'Polea',
    cue: 'Estira por completo la cabeza larga del tríceps detrás de la cabeza.',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-skullcrusher',
    name: 'Press francés con barra Z',
    muscle: 'Brazos',
    equipment: 'Barra',
    cue: 'Lleva la barra detrás de la línea de la frente manteniendo tensión.',
    defaultSets: 3,
    defaultReps: '8-10',
    defaultRestSec: 75,
  },

  // Core
  {
    id: 'ex-plank',
    name: 'Plancha abdominal frontal',
    muscle: 'Core',
    equipment: 'Peso corporal',
    cue: 'Retroversión pélvica leve, respira fluido sin hundir la zona lumbar.',
    defaultSets: 3,
    defaultReps: '45 seg',
    defaultRestSec: 45,
  },
  {
    id: 'ex-hanging-leg-raise',
    name: 'Elevación de piernas colgado',
    muscle: 'Core',
    equipment: 'Peso corporal',
    cue: 'Evita el balanceo, eleva la pelvis hacia el pecho.',
    defaultSets: 3,
    defaultReps: '10-15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-cable-crunch',
    name: 'Crunch abdominal en polea alta',
    muscle: 'Core',
    equipment: 'Polea',
    cue: 'Flexiona la columna dorsal manteniendo la cadera fija.',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 60,
  },
  {
    id: 'ex-pallof-press',
    name: 'Press Pallof antirotación',
    muscle: 'Core',
    equipment: 'Polea',
    cue: 'Extiende los brazos al frente resistiendo la torsión lateral.',
    defaultSets: 3,
    defaultReps: '12 por lado',
    defaultRestSec: 45,
  },
];

const makePlanExercise = (
  exId: string,
  overrides?: Partial<{ sets: number; reps: string; load: string; restSec: number; notes: string }>
) => {
  const found = INITIAL_EXERCISES.find((e) => e.id === exId) ?? INITIAL_EXERCISES[0];
  return {
    uid: `${exId}-${Math.random().toString(36).slice(2, 8)}`,
    exerciseId: found.id,
    name: found.name,
    muscle: found.muscle,
    equipment: found.equipment,
    sets: overrides?.sets ?? found.defaultSets,
    reps: overrides?.reps ?? found.defaultReps,
    load: overrides?.load ?? 'RPE 8',
    restSec: overrides?.restSec ?? found.defaultRestSec,
    notes: overrides?.notes ?? '',
  };
};

export const INITIAL_PLANS: GymPlan[] = [
  {
    id: 'plan-upper-lower-4d',
    name: 'Torso / Pierna Hipertrofia',
    goal: 'Hipertrofia',
    level: 'Intermedio',
    weeks: 8,
    clientId: 'cli-1',
    updatedAt: '2026-12-06',
    isTemplate: true,
    days: [
      {
        id: 'day-ul-1',
        label: 'Día 1',
        focus: 'Torso A (Énfasis Empuje)',
        exercises: [
          makePlanExercise('ex-bench-bar', { sets: 4, reps: '6-8', load: 'RPE 8' }),
          makePlanExercise('ex-barbell-row', { sets: 4, reps: '8-10', load: 'RPE 8' }),
          makePlanExercise('ex-incline-db', { sets: 3, reps: '10-12', load: 'RPE 8.5' }),
          makePlanExercise('ex-lat-pulldown', { sets: 3, reps: '10-12', load: 'RPE 8.5' }),
          makePlanExercise('ex-lateral-raise', { sets: 4, reps: '12-15', load: 'RPE 9' }),
          makePlanExercise('ex-tricep-pushdown', { sets: 3, reps: '12-15', load: 'RPE 9' }),
        ],
      },
      {
        id: 'day-ul-2',
        label: 'Día 2',
        focus: 'Pierna A (Cuádriceps)',
        exercises: [
          makePlanExercise('ex-squat', { sets: 4, reps: '6-8', load: 'RPE 8' }),
          makePlanExercise('ex-rdl', { sets: 3, reps: '8-10', load: 'RPE 8' }),
          makePlanExercise('ex-leg-press', { sets: 3, reps: '10-12', load: 'RPE 8.5' }),
          makePlanExercise('ex-leg-curl', { sets: 3, reps: '12-15', load: 'RPE 9' }),
          makePlanExercise('ex-calf-raise', { sets: 4, reps: '12-15', load: 'RPE 9' }),
          makePlanExercise('ex-plank', { sets: 3, reps: '45 seg', load: 'Peso corporal' }),
        ],
      },
      {
        id: 'day-ul-3',
        label: 'Día 3',
        focus: 'Torso B (Énfasis Tirón)',
        exercises: [
          makePlanExercise('ex-pullups', { sets: 4, reps: '6-10', load: 'RPE 8' }),
          makePlanExercise('ex-db-shoulder-press', { sets: 3, reps: '8-10', load: 'RPE 8' }),
          makePlanExercise('ex-seated-cable-row', { sets: 3, reps: '10-12', load: 'RPE 8.5' }),
          makePlanExercise('ex-cable-fly', { sets: 3, reps: '12-15', load: 'RPE 9' }),
          makePlanExercise('ex-facepull', { sets: 3, reps: '15', load: 'RPE 8' }),
          makePlanExercise('ex-barbell-curl', { sets: 3, reps: '10-12', load: 'RPE 9' }),
        ],
      },
      {
        id: 'day-ul-4',
        label: 'Día 4',
        focus: 'Pierna B (Posterior y Glúteo)',
        exercises: [
          makePlanExercise('ex-hip-thrust', { sets: 4, reps: '8-10', load: 'RPE 8.5' }),
          makePlanExercise('ex-bulgarian', { sets: 3, reps: '10 por pierna', load: 'RPE 8' }),
          makePlanExercise('ex-leg-extension', { sets: 3, reps: '12-15', load: 'RPE 9' }),
          makePlanExercise('ex-leg-curl', { sets: 3, reps: '12-15', load: 'RPE 9' }),
          makePlanExercise('ex-hanging-leg-raise', { sets: 3, reps: '12', load: 'Peso corporal' }),
        ],
      },
    ],
  },
  {
    id: 'plan-ppl-3d',
    name: 'Push / Pull / Legs Esencial',
    goal: 'Hipertrofia',
    level: 'Intermedio',
    weeks: 6,
    clientId: 'cli-2',
    updatedAt: '2026-12-04',
    isTemplate: true,
    days: [
      {
        id: 'day-ppl-1',
        label: 'Día 1',
        focus: 'Empuje (Pecho, Hombro, Tríceps)',
        exercises: [
          makePlanExercise('ex-bench-bar', { sets: 4, reps: '6-8', load: 'RPE 8' }),
          makePlanExercise('ex-db-shoulder-press', { sets: 3, reps: '8-10', load: 'RPE 8' }),
          makePlanExercise('ex-incline-db', { sets: 3, reps: '10-12', load: 'RPE 8.5' }),
          makePlanExercise('ex-lateral-raise', { sets: 4, reps: '12-15', load: 'RPE 9' }),
          makePlanExercise('ex-overhead-tricep', { sets: 3, reps: '12-15', load: 'RPE 9' }),
        ],
      },
      {
        id: 'day-ppl-2',
        label: 'Día 2',
        focus: 'Tirón (Espalda, Posterior, Bíceps)',
        exercises: [
          makePlanExercise('ex-lat-pulldown', { sets: 4, reps: '8-10', load: 'RPE 8' }),
          makePlanExercise('ex-barbell-row', { sets: 3, reps: '8-10', load: 'RPE 8' }),
          makePlanExercise('ex-seated-cable-row', { sets: 3, reps: '10-12', load: 'RPE 8.5' }),
          makePlanExercise('ex-rear-delt-machine', { sets: 3, reps: '15', load: 'RPE 8.5' }),
          makePlanExercise('ex-hammer-curl', { sets: 3, reps: '10-12', load: 'RPE 9' }),
        ],
      },
      {
        id: 'day-ppl-3',
        label: 'Día 3',
        focus: 'Piernas Completo',
        exercises: [
          makePlanExercise('ex-squat', { sets: 4, reps: '6-8', load: 'RPE 8' }),
          makePlanExercise('ex-rdl', { sets: 3, reps: '8-10', load: 'RPE 8' }),
          makePlanExercise('ex-leg-press', { sets: 3, reps: '10-12', load: 'RPE 8.5' }),
          makePlanExercise('ex-leg-curl', { sets: 3, reps: '12-15', load: 'RPE 9' }),
          makePlanExercise('ex-calf-raise', { sets: 4, reps: '15', load: 'RPE 9' }),
          makePlanExercise('ex-cable-crunch', { sets: 3, reps: '15', load: 'RPE 8.5' }),
        ],
      },
    ],
  },
  {
    id: 'plan-fullbody-3d',
    name: 'Full Body Base 3 Días',
    goal: 'Full Body',
    level: 'Inicial',
    weeks: 6,
    clientId: 'cli-3',
    updatedAt: '2026-12-02',
    isTemplate: true,
    days: [
      {
        id: 'day-fb-1',
        label: 'Día 1',
        focus: 'Full Body A',
        exercises: [
          makePlanExercise('ex-leg-press', { sets: 3, reps: '10-12', load: 'RPE 7' }),
          makePlanExercise('ex-chest-press-machine', { sets: 3, reps: '10-12', load: 'RPE 7' }),
          makePlanExercise('ex-lat-pulldown', { sets: 3, reps: '10-12', load: 'RPE 7' }),
          makePlanExercise('ex-lateral-raise', { sets: 3, reps: '12-15', load: 'RPE 7.5' }),
          makePlanExercise('ex-plank', { sets: 3, reps: '30-45 seg', load: 'Peso corporal' }),
        ],
      },
      {
        id: 'day-fb-2',
        label: 'Día 2',
        focus: 'Full Body B',
        exercises: [
          makePlanExercise('ex-rdl', { sets: 3, reps: '10', load: 'RPE 7' }),
          makePlanExercise('ex-db-shoulder-press', { sets: 3, reps: '10-12', load: 'RPE 7.5' }),
          makePlanExercise('ex-seated-cable-row', { sets: 3, reps: '10-12', load: 'RPE 7.5' }),
          makePlanExercise('ex-leg-extension', { sets: 3, reps: '12-15', load: 'RPE 8' }),
          makePlanExercise('ex-pallof-press', { sets: 3, reps: '12 por lado', load: 'Moderada' }),
        ],
      },
      {
        id: 'day-fb-3',
        label: 'Día 3',
        focus: 'Full Body C',
        exercises: [
          makePlanExercise('ex-bulgarian', { sets: 3, reps: '10 por pierna', load: 'RPE 7.5' }),
          makePlanExercise('ex-incline-db', { sets: 3, reps: '10-12', load: 'RPE 7.5' }),
          makePlanExercise('ex-db-row', { sets: 3, reps: '10-12', load: 'RPE 7.5' }),
          makePlanExercise('ex-barbell-curl', { sets: 2, reps: '12', load: 'RPE 8' }),
          makePlanExercise('ex-tricep-pushdown', { sets: 2, reps: '12', load: 'RPE 8' }),
        ],
      },
    ],
  },
  {
    id: 'plan-strength-3d',
    name: 'Fuerza Progresiva 3 Días',
    goal: 'Fuerza',
    level: 'Avanzado',
    weeks: 10,
    updatedAt: '2026-11-28',
    isTemplate: true,
    days: [
      {
        id: 'day-str-1',
        label: 'Día 1',
        focus: 'Sentadilla y Empuje Pesado',
        exercises: [
          makePlanExercise('ex-squat', { sets: 5, reps: '5', load: '80% 1RM', restSec: 180 }),
          makePlanExercise('ex-bench-bar', { sets: 4, reps: '5', load: '77.5% 1RM', restSec: 150 }),
          makePlanExercise('ex-barbell-row', { sets: 4, reps: '6-8', load: 'RPE 8', restSec: 120 }),
          makePlanExercise('ex-pallof-press', { sets: 3, reps: '10 por lado', load: 'Firme' }),
        ],
      },
      {
        id: 'day-str-2',
        label: 'Día 2',
        focus: 'Bisagra de Cadera y Press Militar',
        exercises: [
          makePlanExercise('ex-rdl', { sets: 4, reps: '5-6', load: 'RPE 8', restSec: 150 }),
          makePlanExercise('ex-ohp-bar', { sets: 4, reps: '5', load: '80% 1RM', restSec: 150 }),
          makePlanExercise('ex-pullups', { sets: 4, reps: '6-8', load: 'Lastre +5 kg', restSec: 120 }),
          makePlanExercise('ex-facepull', { sets: 3, reps: '15', load: 'RPE 8' }),
        ],
      },
      {
        id: 'day-str-3',
        label: 'Día 3',
        focus: 'Variantes y Asistencia',
        exercises: [
          makePlanExercise('ex-hip-thrust', { sets: 4, reps: '6-8', load: 'RPE 8.5', restSec: 120 }),
          makePlanExercise('ex-incline-db', { sets: 4, reps: '8', load: 'RPE 8', restSec: 90 }),
          makePlanExercise('ex-seated-cable-row', { sets: 3, reps: '8-10', load: 'RPE 8.5' }),
          makePlanExercise('ex-skullcrusher', { sets: 3, reps: '8-10', load: 'RPE 8.5' }),
        ],
      },
    ],
  },
];

export const INITIAL_CLIENTS: GymClient[] = [
  {
    id: 'cli-1',
    name: 'Camila Mendoza',
    goal: 'Hipertrofia',
    level: 'Intermedio',
    phone: '5493541681361',
    weightKg: '61',
    heightCm: '166',
    birthDate: '1997-04-14',
    activePlanId: 'plan-upper-lower-4d',
    renewalDate: '2026-12-10',
    status: 'Por vencer',
    monthlyFee: '35.000',
    paymentDueDay: 10,
    lastPaidMonth: '2026-11',
    notes: 'Prefiere entrenar de lunes a jueves por la mañana.',
    evaluations: [
      {
        id: 'eval-cli1-1',
        date: '2026-11-18',
        shoulder: [
          { movement: 'Flexión', left: '175°', right: '178°', observations: 'Rango completo sin molestias' },
          { movement: 'Extensión', left: '50°', right: '52°', observations: 'Simétrico' },
          { movement: 'Abducción', left: '170°', right: '175°', observations: 'Leve rigidez al final del rango izq.' },
          { movement: 'Rotación Externa', left: '80°', right: '85°', observations: 'Buen control escapular' },
          { movement: 'Rotación Interna', left: '62°', right: '68°', observations: 'Trabajar movilidad cápsula posterior izq.' },
        ],
        ankleDorsiflexionLeft: '10 cm',
        ankleDorsiflexionRight: '11.5 cm',
        overheadSquat: [
          { zone: 'Pies', observation: 'Leve rotación externa bilateral' },
          { zone: 'Tobillo', observation: 'Rigidez leve lado izquierdo' },
          { zone: 'Rodilla (Valgo/Varo)', observation: 'Alineación correcta' },
          { zone: 'Tronco', observation: 'Leve inclinación anterior al fondo' },
        ],
        singleLegSquat: [
          { zone: 'Pie', left: 'Estable', right: 'Estable' },
          { zone: 'Tobillo', left: 'Leve pronación', right: 'Estable' },
          { zone: 'Rodilla (Valgo)', left: 'Leve valgo en descenso', right: 'Alineada' },
          { zone: 'Tronco', left: 'Estable', right: 'Estable' },
        ],
        compensationsNotes: 'Incluir activación de glúteo medio y movilidad de tobillo izquierdo en entrada en calor.',
        gluteBridge: [
          { evaluation: 'Pelvis / Cadera (¿Rota, cae o bascula?)', left: 'Leve caída pélvica derecha', right: 'Estable' },
          { evaluation: 'Compensación Lumbar (¿Hiperlordosis?)', left: 'No', right: 'No' },
        ],
        adamsTestResult: 'Negativo, sin gibosidad costal.',
        extraTests: [
          { id: 'ext-1', label: '1. Extra:', testName: 'Test de Thomas (flexores de cadera)', result: 'Acortamiento leve psoas derecho' },
          { id: 'ext-2', label: '2. Extra:', testName: 'Control escapular en plancha', result: 'Sólido 45 seg sin alado' },
          { id: 'ext-3', label: '3. Extra:', testName: '', result: '' },
          { id: 'ext-4', label: '4. Extra:', testName: '', result: '' },
          { id: 'ext-5', label: '5. Extra:', testName: '', result: '' },
          { id: 'ext-6', label: '6. Extra:', testName: '', result: '' },
        ],
      },
    ],
  },
  {
    id: 'cli-2',
    name: 'Tomás Echeverría',
    goal: 'Hipertrofia',
    level: 'Intermedio',
    phone: '5493514421980',
    weightKg: '78',
    heightCm: '179',
    birthDate: '1994-09-22',
    activePlanId: 'plan-ppl-3d',
    renewalDate: '2026-12-28',
    status: 'Activo',
    monthlyFee: '35.000',
    paymentDueDay: 15,
    lastPaidMonth: '2026-12',
    notes: 'Enfoque en desarrollo de espalda y hombros.',
  },
  {
    id: 'cli-3',
    name: 'Sofía Pereyra',
    goal: 'Full Body',
    level: 'Inicial',
    phone: '5493541559021',
    weightKg: '56',
    heightCm: '162',
    birthDate: '2001-02-08',
    activePlanId: 'plan-fullbody-3d',
    renewalDate: '2026-12-09',
    status: 'Por vencer',
    monthlyFee: '32.000',
    paymentDueDay: 5,
    lastPaidMonth: '2026-11',
    notes: 'Primer mes en sala de musculación, priorizar técnica.',
  },
  {
    id: 'cli-4',
    name: 'Mateo Villalba',
    goal: 'Fuerza',
    level: 'Avanzado',
    phone: '5493516083312',
    weightKg: '84',
    heightCm: '181',
    birthDate: '1992-11-03',
    activePlanId: 'plan-strength-3d',
    renewalDate: '2027-01-15',
    status: 'Activo',
    monthlyFee: '40.000',
    paymentDueDay: 12,
    lastPaidMonth: '2026-12',
    notes: 'Preparando marcas personales en sentadilla y press.',
  },
  {
    id: 'cli-5',
    name: 'Valentina Ríos',
    goal: 'Recomposición',
    level: 'Inicial',
    weightKg: '64',
    heightCm: '165',
    birthDate: '1999-07-19',
    renewalDate: 'Sin fecha',
    status: 'Sin plan',
    notes: 'Evaluación física completada, pendiente asignar rutina.',
    evaluations: [
      {
        id: 'eval-cli5-1',
        date: '2026-12-05',
        shoulder: [
          { movement: 'Flexión', left: '165°', right: '168°', observations: 'Compensa con extensión lumbar al final' },
          { movement: 'Extensión', left: '48°', right: '48°', observations: 'Normal' },
          { movement: 'Abducción', left: '160°', right: '165°', observations: 'Sin dolor' },
          { movement: 'Rotación Externa', left: '75°', right: '78°', observations: 'Normal' },
          { movement: 'Rotación Interna', left: '65°', right: '65°', observations: 'Simétrico' },
        ],
        ankleDorsiflexionLeft: '8.5 cm',
        ankleDorsiflexionRight: '9 cm',
        overheadSquat: [
          { zone: 'Pies', observation: 'Despegue leve de talones sin realce' },
          { zone: 'Tobillo', observation: 'Dorsiflexión limitada bilateral' },
          { zone: 'Rodilla (Valgo/Varo)', observation: 'Valgo dinámico leve' },
          { zone: 'Tronco', observation: 'Inclinación moderada' },
        ],
        singleLegSquat: [
          { zone: 'Pie', left: 'Pronación moderada', right: 'Leve pronación' },
          { zone: 'Tobillo', left: 'Limitado', right: 'Limitado' },
          { zone: 'Rodilla (Valgo)', left: 'Valgo moderado', right: 'Valgo leve' },
          { zone: 'Tronco', left: 'Inclinación lateral', right: 'Estable' },
        ],
        compensationsNotes: 'Iniciar sentadillas con realce de talones y trabajo de estabilidad unilateral progresiva.',
        gluteBridge: [
          { evaluation: 'Pelvis / Cadera (¿Rota, cae o bascula?)', left: 'Rotación leve al elevar', right: 'Estable' },
          { evaluation: 'Compensación Lumbar (¿Hiperlordosis?)', left: 'Leve hiperextensión', right: 'Leve hiperextensión' },
        ],
        adamsTestResult: 'Negativo.',
        extraTests: [
          { id: 'ext-1', label: '1. Extra:', testName: 'Plan de trabajo inicial', result: 'Movilidad torácica + dorsiflexión + estabilidad de rodilla' },
          { id: 'ext-2', label: '2. Extra:', testName: '', result: '' },
          { id: 'ext-3', label: '3. Extra:', testName: '', result: '' },
          { id: 'ext-4', label: '4. Extra:', testName: '', result: '' },
          { id: 'ext-5', label: '5. Extra:', testName: '', result: '' },
          { id: 'ext-6', label: '6. Extra:', testName: '', result: '' },
        ],
      },
    ],
  },
];

export function generateSmartPlan(params: {
  promptText: string;
  goal: PlanGoal;
  daysCount: number;
  level: PlanLevel;
}): GymPlan {
  const { promptText, goal, daysCount, level } = params;
  const clampedDays = Math.min(Math.max(daysCount, 2), 6);
  const cleanPrompt = promptText.trim();

  // Infer adjustments from prompt keywords if user typed something specific
  const lower = cleanPrompt.toLowerCase();
  const isNoBarbell = lower.includes('sin barra') || lower.includes('mancuerna') || lower.includes('casa');
  const isGluteFocus = lower.includes('glúteo') || lower.includes('gluteo') || lower.includes('pierna');

  const pick = (preferredId: string, fallbackId: string) =>
    isNoBarbell ? fallbackId : preferredId;

  const rpeByLevel = level === 'Inicial' ? 'RPE 7' : level === 'Intermedio' ? 'RPE 8' : 'RPE 8.5';
  const setsMain = level === 'Inicial' ? 3 : 4;
  const repsMain = goal === 'Fuerza' ? '5-6' : goal === 'Resistencia' ? '12-15' : '8-10';
  const restMain = goal === 'Fuerza' ? 150 : goal === 'Resistencia' ? 60 : 90;

  const makeEx = (id: string, isCompound = false) =>
    makePlanExercise(id, {
      sets: isCompound ? setsMain : 3,
      reps: isCompound ? repsMain : goal === 'Fuerza' ? '8-10' : '12-15',
      load: rpeByLevel,
      restSec: isCompound ? restMain : 60,
    });

  const dayTemplates: { focus: string; ids: [string, boolean][] }[] =
    clampedDays === 2
      ? [
          {
            focus: 'Full Body A',
            ids: [
              [pick('ex-squat', 'ex-bulgarian'), true],
              [pick('ex-bench-bar', 'ex-incline-db'), true],
              [pick('ex-barbell-row', 'ex-db-row'), true],
              ['ex-lateral-raise', false],
              ['ex-plank', false],
            ],
          },
          {
            focus: 'Full Body B',
            ids: [
              [pick('ex-rdl', 'ex-hip-thrust'), true],
              ['ex-db-shoulder-press', true],
              ['ex-lat-pulldown', true],
              ['ex-leg-curl', false],
              ['ex-cable-crunch', false],
            ],
          },
        ]
      : clampedDays === 3
      ? isGluteFocus
        ? [
            {
              focus: 'Tren Inferior (Glúteo y Cuádriceps)',
              ids: [
                ['ex-hip-thrust', true],
                [pick('ex-squat', 'ex-bulgarian'), true],
                ['ex-leg-press', true],
                ['ex-leg-extension', false],
                ['ex-plank', false],
              ],
            },
            {
              focus: 'Torso Completo',
              ids: [
                [pick('ex-incline-db', 'ex-pushups'), true],
                ['ex-lat-pulldown', true],
                ['ex-db-shoulder-press', true],
                ['ex-seated-cable-row', false],
                ['ex-lateral-raise', false],
              ],
            },
            {
              focus: 'Tren Inferior (Posterior y Glúteo)',
              ids: [
                [pick('ex-rdl', 'ex-hip-thrust'), true],
                ['ex-bulgarian', true],
                ['ex-leg-curl', false],
                ['ex-calf-raise', false],
                ['ex-pallof-press', false],
              ],
            },
          ]
        : [
            {
              focus: 'Empuje (Pecho, Hombros, Tríceps)',
              ids: [
                [pick('ex-bench-bar', 'ex-incline-db'), true],
                ['ex-db-shoulder-press', true],
                ['ex-cable-fly', false],
                ['ex-lateral-raise', false],
                ['ex-tricep-pushdown', false],
              ],
            },
            {
              focus: 'Tirón (Espalda y Bíceps)',
              ids: [
                ['ex-lat-pulldown', true],
                [pick('ex-barbell-row', 'ex-db-row'), true],
                ['ex-seated-cable-row', false],
                ['ex-facepull', false],
                ['ex-hammer-curl', false],
              ],
            },
            {
              focus: 'Piernas y Core',
              ids: [
                [pick('ex-squat', 'ex-bulgarian'), true],
                ['ex-rdl', true],
                ['ex-leg-press', false],
                ['ex-leg-curl', false],
                ['ex-cable-crunch', false],
              ],
            },
          ]
      : [
          {
            focus: 'Torso A (Empuje Principal)',
            ids: [
              [pick('ex-bench-bar', 'ex-incline-db'), true],
              [pick('ex-barbell-row', 'ex-db-row'), true],
              ['ex-db-shoulder-press', true],
              ['ex-lat-pulldown', false],
              ['ex-tricep-pushdown', false],
            ],
          },
          {
            focus: 'Pierna A (Cuádriceps)',
            ids: [
              [pick('ex-squat', 'ex-bulgarian'), true],
              ['ex-leg-press', true],
              ['ex-leg-extension', false],
              ['ex-leg-curl', false],
              ['ex-calf-raise', false],
            ],
          },
          {
            focus: 'Torso B (Tirón y Hombros)',
            ids: [
              ['ex-pullups', true],
              ['ex-incline-db', true],
              ['ex-seated-cable-row', false],
              ['ex-lateral-raise', false],
              ['ex-barbell-curl', false],
            ],
          },
          {
            focus: 'Pierna B (Posterior y Glúteo)',
            ids: [
              ['ex-hip-thrust', true],
              ['ex-rdl', true],
              ['ex-bulgarian', false],
              ['ex-leg-curl', false],
              ['ex-hanging-leg-raise', false],
            ],
          },
          {
            focus: 'Brazos, Hombros y Core',
            ids: [
              ['ex-ohp-bar', true],
              ['ex-cable-lateral', false],
              ['ex-incline-curl', false],
              ['ex-overhead-tricep', false],
              ['ex-pallof-press', false],
            ],
          },
          {
            focus: 'Acondicionamiento y Puntos Débiles',
            ids: [
              ['ex-chest-press-machine', true],
              ['ex-db-row', true],
              ['ex-rear-delt-machine', false],
              ['ex-calf-raise', false],
              ['ex-plank', false],
            ],
          },
        ];

  const days: WorkoutDay[] = dayTemplates.slice(0, clampedDays).map((tpl, idx) => ({
    id: `day-gen-${Date.now()}-${idx}`,
    label: `Día ${idx + 1}`,
    focus: tpl.focus,
    exercises: tpl.ids.map(([id, isCompound]) => makeEx(id, isCompound)),
  }));

  const defaultTitle = cleanPrompt
    ? cleanPrompt.charAt(0).toUpperCase() + cleanPrompt.slice(1, 48)
    : `${goal} · ${clampedDays} días (${level})`;

  return {
    id: `plan-${Date.now()}`,
    name: defaultTitle,
    goal,
    level,
    weeks: goal === 'Fuerza' ? 8 : 6,
    updatedAt: new Date().toISOString().slice(0, 10),
    isTemplate: false,
    days,
  };
}
