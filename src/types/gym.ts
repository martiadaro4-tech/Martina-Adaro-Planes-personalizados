export type MuscleGroup =
  | 'Pecho'
  | 'Espalda'
  | 'Piernas'
  | 'Hombros'
  | 'Brazos'
  | 'Core';

export type EquipmentType =
  | 'Barra'
  | 'Mancuernas'
  | 'Polea'
  | 'Máquina'
  | 'Peso corporal';

export type PlanGoal =
  | 'Hipertrofia'
  | 'Fuerza'
  | 'Full Body'
  | 'Recomposición'
  | 'Resistencia';

export type PlanLevel = 'Inicial' | 'Intermedio' | 'Avanzado';

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: EquipmentType;
  cue: string;
  defaultSets: number;
  defaultReps: string;
  defaultRestSec: number;
  isCustom?: boolean;
}

export interface WorkoutBlock {
  id: string;
  title: string;
  notes?: string;
}

export interface PlanExercise {
  uid: string;
  exerciseId: string;
  name: string;
  muscle: MuscleGroup;
  equipment: EquipmentType;
  sets: number;
  reps: string;
  load: string;
  restSec: number;
  notes?: string;
  blockId?: string;
}

export interface WorkoutDay {
  id: string;
  label: string;
  focus: string;
  blocks?: WorkoutBlock[];
  exercises: PlanExercise[];
}

export interface GymPlan {
  id: string;
  name: string;
  goal: PlanGoal;
  level: PlanLevel;
  weeks: number;
  clientId?: string;
  updatedAt: string;
  isTemplate?: boolean;
  days: WorkoutDay[];
}

export type ClientStatus = 'Activo' | 'Por vencer' | 'Sin plan';

export interface ShoulderMovementRow {
  movement: 'Flexión' | 'Extensión' | 'Abducción' | 'Rotación Externa' | 'Rotación Interna';
  left: string;
  right: string;
  observations: string;
}

export interface OverheadSquatRow {
  zone: 'Pies' | 'Tobillo' | 'Rodilla (Valgo/Varo)' | 'Tronco';
  observation: string;
}

export interface SingleLegSquatRow {
  zone: 'Pie' | 'Tobillo' | 'Rodilla (Valgo)' | 'Tronco';
  left: string;
  right: string;
}

export interface GluteBridgeRow {
  evaluation: 'Pelvis / Cadera (¿Rota, cae o bascula?)' | 'Compensación Lumbar (¿Hiperlordosis?)';
  left: string;
  right: string;
}

export interface ExtraTestRow {
  id: string;
  label: string;
  testName: string;
  result: string;
  isFixedLabel?: boolean;
}

export interface MobilityAssessment {
  id: string;
  date: string;
  shoulder: ShoulderMovementRow[];
  ankleDorsiflexionLeft: string;
  ankleDorsiflexionRight: string;
  overheadSquat: OverheadSquatRow[];
  singleLegSquat: SingleLegSquatRow[];
  compensationsNotes: string;
  gluteBridge: GluteBridgeRow[];
  adamsTestResult: string;
  extraTests: ExtraTestRow[];
}

export interface GymClient {
  id: string;
  name: string;
  goal: PlanGoal;
  level: PlanLevel;
  phone?: string;
  weightKg?: string;
  heightCm?: string;
  birthDate?: string;
  activePlanId?: string;
  renewalDate: string;
  status: ClientStatus;
  monthlyFee?: string;
  paymentDueDay?: number;
  lastPaidMonth?: string;
  lastReminderSentAt?: string;
  notes?: string;
  evaluations?: MobilityAssessment[];
}

export interface CoachContactInfo {
  displayName: string;
  phone: string;
  email: string;
  instagram: string;
  location: string;
  footerNote: string;
  includeInPlans: boolean;
}

export type AppView = 'inicio' | 'constructor' | 'planes' | 'ejercicios' | 'alumnos';
