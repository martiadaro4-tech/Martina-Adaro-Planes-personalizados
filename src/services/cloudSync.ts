import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  FieldValue,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CoachContactInfo, Exercise, GymClient, GymPlan } from '../types/gym';
import { db, handleFirestoreError, OperationType } from './firebaseClient';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

function safeId(rawId: string, prefix: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned && VALID_ID_REGEX.test(cleaned) ? cleaned : `${prefix}-${Date.now()}`;
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').slice(0, max);
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function sanitizeContactInfo(contact: CoachContactInfo): CoachContactInfo {
  return {
    displayName: clampStr(contact.displayName, 120),
    phone: clampStr(contact.phone, 40),
    email: clampStr(contact.email, 160),
    instagram: clampStr(contact.instagram, 80),
    location: clampStr(contact.location, 120),
    footerNote: clampStr(contact.footerNote, 300),
    includeInPlans: Boolean(contact.includeInPlans),
  };
}

function buildPlanCreatePayload(plan: GymPlan, ownerId: string) {
  const id = safeId(plan.id, 'plan');
  const payload: Record<string, unknown> = {
    id,
    ownerId,
    name: clampStr(plan.name.trim() || 'Plan sin título', 160),
    goal: plan.goal,
    level: plan.level,
    weeks: Math.min(52, Math.max(1, Number(plan.weeks) || 4)),
    planUpdatedDate: clampStr(plan.updatedAt || new Date().toISOString().slice(0, 10), 32),
    days: stripUndefinedDeep((plan.days ?? []).slice(0, 14)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (plan.clientId && VALID_ID_REGEX.test(plan.clientId)) {
    payload.clientId = plan.clientId.slice(0, 128);
  }
  if (typeof plan.isTemplate === 'boolean') {
    payload.isTemplate = plan.isTemplate;
  }
  return { id, payload };
}

function buildPlanUpdatePayload(plan: GymPlan): Record<string, unknown | FieldValue> {
  const payload: Record<string, unknown | FieldValue> = {
    name: clampStr(plan.name.trim() || 'Plan sin título', 160),
    goal: plan.goal,
    level: plan.level,
    weeks: Math.min(52, Math.max(1, Number(plan.weeks) || 4)),
    planUpdatedDate: clampStr(plan.updatedAt || new Date().toISOString().slice(0, 10), 32),
    days: stripUndefinedDeep((plan.days ?? []).slice(0, 14)),
    clientId:
      plan.clientId && VALID_ID_REGEX.test(plan.clientId)
        ? plan.clientId.slice(0, 128)
        : deleteField(),
    updatedAt: serverTimestamp(),
  };
  if (typeof plan.isTemplate === 'boolean') {
    payload.isTemplate = plan.isTemplate;
  }
  return payload;
}

function buildClientCreatePayload(client: GymClient, ownerId: string) {
  const id = safeId(client.id, 'cli');
  const payload: Record<string, unknown> = {
    id,
    ownerId,
    name: clampStr(client.name.trim() || 'Alumno', 140),
    goal: client.goal,
    level: client.level,
    renewalDate: clampStr(client.renewalDate || 'Sin fecha', 32),
    status: client.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (client.phone) payload.phone = clampStr(client.phone, 40);
  if (client.weightKg) payload.weightKg = clampStr(client.weightKg, 20);
  if (client.heightCm) payload.heightCm = clampStr(client.heightCm, 20);
  if (client.birthDate) payload.birthDate = clampStr(client.birthDate, 20);
  if (client.activePlanId && VALID_ID_REGEX.test(client.activePlanId)) {
    payload.activePlanId = client.activePlanId.slice(0, 128);
  }
  if (client.monthlyFee) payload.monthlyFee = clampStr(client.monthlyFee, 40);
  if (typeof client.paymentDueDay === 'number' && client.paymentDueDay >= 1 && client.paymentDueDay <= 31) {
    payload.paymentDueDay = Math.round(client.paymentDueDay);
  }
  if (client.lastPaidMonth) payload.lastPaidMonth = clampStr(client.lastPaidMonth, 16);
  if (client.lastReminderSentAt) payload.lastReminderSentAt = clampStr(client.lastReminderSentAt, 32);
  if (client.notes !== undefined) payload.notes = clampStr(client.notes, 1000);
  if (client.evaluations) {
    payload.evaluations = stripUndefinedDeep(client.evaluations.slice(0, 30));
  }

  return { id, payload };
}

function buildClientUpdatePayload(client: GymClient): Record<string, unknown | FieldValue> {
  return {
    name: clampStr(client.name.trim() || 'Alumno', 140),
    goal: client.goal,
    level: client.level,
    phone: client.phone ? clampStr(client.phone, 40) : deleteField(),
    weightKg: client.weightKg ? clampStr(client.weightKg, 20) : deleteField(),
    heightCm: client.heightCm ? clampStr(client.heightCm, 20) : deleteField(),
    birthDate: client.birthDate ? clampStr(client.birthDate, 20) : deleteField(),
    activePlanId:
      client.activePlanId && VALID_ID_REGEX.test(client.activePlanId)
        ? client.activePlanId.slice(0, 128)
        : deleteField(),
    renewalDate: clampStr(client.renewalDate || 'Sin fecha', 32),
    status: client.status,
    monthlyFee: client.monthlyFee ? clampStr(client.monthlyFee, 40) : deleteField(),
    paymentDueDay:
      typeof client.paymentDueDay === 'number' && client.paymentDueDay >= 1 && client.paymentDueDay <= 31
        ? Math.round(client.paymentDueDay)
        : deleteField(),
    lastPaidMonth: client.lastPaidMonth ? clampStr(client.lastPaidMonth, 16) : deleteField(),
    lastReminderSentAt: client.lastReminderSentAt ? clampStr(client.lastReminderSentAt, 32) : deleteField(),
    notes: client.notes !== undefined ? clampStr(client.notes, 1000) : deleteField(),
    evaluations: client.evaluations
      ? stripUndefinedDeep(client.evaluations.slice(0, 30))
      : deleteField(),
    updatedAt: serverTimestamp(),
  };
}

function buildExerciseCreatePayload(ex: Exercise, ownerId: string) {
  const id = safeId(ex.id, 'ex');
  const payload: Record<string, unknown> = {
    id,
    ownerId,
    name: clampStr(ex.name.trim() || 'Ejercicio', 140),
    muscle: ex.muscle,
    equipment: ex.equipment,
    cue: clampStr(ex.cue, 400),
    defaultSets: Math.min(20, Math.max(1, Number(ex.defaultSets) || 3)),
    defaultReps: clampStr(ex.defaultReps || '10', 40),
    defaultRestSec: Math.min(600, Math.max(0, Number(ex.defaultRestSec) || 60)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (typeof ex.isCustom === 'boolean') {
    payload.isCustom = ex.isCustom;
  }
  return { id, payload };
}

function fromPlanDoc(data: Record<string, unknown>): GymPlan {
  return {
    id: String(data.id ?? ''),
    name: String(data.name ?? 'Plan sin título'),
    goal: data.goal as GymPlan['goal'],
    level: data.level as GymPlan['level'],
    weeks: Number(data.weeks ?? 4),
    clientId: typeof data.clientId === 'string' ? data.clientId : undefined,
    updatedAt: String(data.planUpdatedDate ?? new Date().toISOString().slice(0, 10)),
    isTemplate: typeof data.isTemplate === 'boolean' ? data.isTemplate : undefined,
    days: Array.isArray(data.days) ? (data.days as GymPlan['days']) : [],
  };
}

function fromClientDoc(data: Record<string, unknown>): GymClient {
  return {
    id: String(data.id ?? ''),
    name: String(data.name ?? 'Alumno'),
    goal: data.goal as GymClient['goal'],
    level: data.level as GymClient['level'],
    phone: typeof data.phone === 'string' ? data.phone : undefined,
    weightKg: typeof data.weightKg === 'string' ? data.weightKg : undefined,
    heightCm: typeof data.heightCm === 'string' ? data.heightCm : undefined,
    birthDate: typeof data.birthDate === 'string' ? data.birthDate : undefined,
    activePlanId: typeof data.activePlanId === 'string' ? data.activePlanId : undefined,
    renewalDate: String(data.renewalDate ?? 'Sin fecha'),
    status: data.status as GymClient['status'],
    monthlyFee: typeof data.monthlyFee === 'string' ? data.monthlyFee : undefined,
    paymentDueDay: typeof data.paymentDueDay === 'number' ? data.paymentDueDay : undefined,
    lastPaidMonth: typeof data.lastPaidMonth === 'string' ? data.lastPaidMonth : undefined,
    lastReminderSentAt: typeof data.lastReminderSentAt === 'string' ? data.lastReminderSentAt : undefined,
    notes: typeof data.notes === 'string' ? data.notes : undefined,
    evaluations: Array.isArray(data.evaluations)
      ? (data.evaluations as GymClient['evaluations'])
      : undefined,
  };
}

function fromExerciseDoc(data: Record<string, unknown>): Exercise {
  return {
    id: String(data.id ?? ''),
    name: String(data.name ?? 'Ejercicio'),
    muscle: data.muscle as Exercise['muscle'],
    equipment: data.equipment as Exercise['equipment'],
    cue: String(data.cue ?? ''),
    defaultSets: Number(data.defaultSets ?? 3),
    defaultReps: String(data.defaultReps ?? '10'),
    defaultRestSec: Number(data.defaultRestSec ?? 60),
    isCustom: typeof data.isCustom === 'boolean' ? data.isCustom : true,
  };
}

export async function checkCloudWorkspaceExists(uid: string): Promise<boolean> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function initializeCloudWorkspace(params: {
  uid: string;
  email: string;
  contactInfo: CoachContactInfo;
  activePlanId?: string;
  plans: GymPlan[];
  clients: GymClient[];
  customExercises: Exercise[];
}): Promise<void> {
  const { uid, email, contactInfo, activePlanId, plans, clients, customExercises } = params;
  const userPath = `users/${uid}`;

  try {
    const batch = writeBatch(db);
    const userPayload: Record<string, unknown> = {
      ownerId: uid,
      email: clampStr(email, 160),
      contactInfo: sanitizeContactInfo(contactInfo),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (activePlanId && VALID_ID_REGEX.test(activePlanId)) {
      userPayload.activePlanId = activePlanId.slice(0, 128);
    }

    batch.set(doc(db, 'users', uid), userPayload);

    plans.slice(0, 100).forEach((plan) => {
      const { id, payload } = buildPlanCreatePayload(plan, uid);
      batch.set(doc(db, 'users', uid, 'plans', id), payload);
    });

    clients.slice(0, 150).forEach((client) => {
      const { id, payload } = buildClientCreatePayload(client, uid);
      batch.set(doc(db, 'users', uid, 'clients', id), payload);
    });

    customExercises.slice(0, 100).forEach((ex) => {
      const { id, payload } = buildExerciseCreatePayload(ex, uid);
      batch.set(doc(db, 'users', uid, 'exercises', id), payload);
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function saveUserProfileCloud(params: {
  uid: string;
  email: string;
  contactInfo: CoachContactInfo;
  activePlanId?: string;
}): Promise<void> {
  const { uid, email, contactInfo, activePlanId } = params;
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      const createPayload: Record<string, unknown> = {
        ownerId: uid,
        email: clampStr(email, 160),
        contactInfo: sanitizeContactInfo(contactInfo),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (activePlanId && VALID_ID_REGEX.test(activePlanId)) {
        createPayload.activePlanId = activePlanId.slice(0, 128);
      }
      await setDoc(ref, createPayload);
      return;
    }

    const updatePayload: Record<string, unknown | FieldValue> = {
      email: clampStr(email, 160),
      contactInfo: sanitizeContactInfo(contactInfo),
      updatedAt: serverTimestamp(),
    };
    if (activePlanId && VALID_ID_REGEX.test(activePlanId)) {
      updatePayload.activePlanId = activePlanId.slice(0, 128);
    }
    await updateDoc(ref, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePlanCloud(
  uid: string,
  plan: GymPlan,
  existsInCloud: boolean
): Promise<void> {
  const id = safeId(plan.id, 'plan');
  const path = `users/${uid}/plans/${id}`;
  try {
    const ref = doc(db, 'users', uid, 'plans', id);
    if (existsInCloud) {
      await updateDoc(ref, buildPlanUpdatePayload(plan));
    } else {
      const { payload } = buildPlanCreatePayload(plan, uid);
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePlanCloud(uid: string, planId: string): Promise<void> {
  const id = safeId(planId, 'plan');
  const path = `users/${uid}/plans/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'plans', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveClientCloud(
  uid: string,
  client: GymClient,
  existsInCloud: boolean
): Promise<void> {
  const id = safeId(client.id, 'cli');
  const path = `users/${uid}/clients/${id}`;
  try {
    const ref = doc(db, 'users', uid, 'clients', id);
    if (existsInCloud) {
      await updateDoc(ref, buildClientUpdatePayload(client));
    } else {
      const { payload } = buildClientCreatePayload(client, uid);
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveExerciseCloud(uid: string, exercise: Exercise): Promise<void> {
  const { id, payload } = buildExerciseCreatePayload(exercise, uid);
  const path = `users/${uid}/exercises/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'exercises', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeCloudWorkspace(
  uid: string,
  callbacks: {
    onProfile: (data: { contactInfo?: CoachContactInfo; activePlanId?: string; exists: boolean }) => void;
    onPlans: (plans: GymPlan[], cloudIds: Set<string>) => void;
    onClients: (clients: GymClient[], cloudIds: Set<string>) => void;
    onCustomExercises: (exercises: Exercise[]) => void;
    onError: (err: Error) => void;
  }
): () => void {
  const userPath = `users/${uid}`;
  const plansPath = `users/${uid}/plans`;
  const clientsPath = `users/${uid}/clients`;
  const exercisesPath = `users/${uid}/exercises`;

  const unsubUser = onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        callbacks.onProfile({ exists: false });
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      callbacks.onProfile({
        exists: true,
        contactInfo: data.contactInfo as CoachContactInfo | undefined,
        activePlanId: typeof data.activePlanId === 'string' ? data.activePlanId : undefined,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, userPath);
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const plansQ = query(
    collection(db, 'users', uid, 'plans'),
    where('ownerId', '==', uid),
    limit(100)
  );
  const unsubPlans = onSnapshot(
    plansQ,
    (snapshot) => {
      const ids = new Set<string>();
      const list: GymPlan[] = [];
      snapshot.forEach((d) => {
        ids.add(d.id);
        list.push(fromPlanDoc(d.data() as Record<string, unknown>));
      });
      callbacks.onPlans(list, ids);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, plansPath);
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const clientsQ = query(
    collection(db, 'users', uid, 'clients'),
    where('ownerId', '==', uid),
    limit(150)
  );
  const unsubClients = onSnapshot(
    clientsQ,
    (snapshot) => {
      const ids = new Set<string>();
      const list: GymClient[] = [];
      snapshot.forEach((d) => {
        ids.add(d.id);
        list.push(fromClientDoc(d.data() as Record<string, unknown>));
      });
      callbacks.onClients(list, ids);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, clientsPath);
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const exercisesQ = query(
    collection(db, 'users', uid, 'exercises'),
    where('ownerId', '==', uid),
    limit(200)
  );
  const unsubExercises = onSnapshot(
    exercisesQ,
    (snapshot) => {
      const list: Exercise[] = [];
      snapshot.forEach((d) => {
        list.push(fromExerciseDoc(d.data() as Record<string, unknown>));
      });
      callbacks.onCustomExercises(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, exercisesPath);
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  return () => {
    unsubUser();
    unsubPlans();
    unsubClients();
    unsubExercises();
  };
}
