import { User } from 'firebase/auth';
import { CalendarClock, Cloud, Contact } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ClientsFilterOption, ClientsView } from './components/ClientsView';
import { CloudSyncModal } from './components/CloudSyncModal';
import { ContactSettingsModal } from './components/ContactSettingsModal';
import { ExerciseLibraryView } from './components/ExerciseLibraryView';
import { GoogleWorkspaceSyncModal } from './components/GoogleWorkspaceSyncModal';
import { HomeWorkspace } from './components/HomeWorkspace';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlanBuilder } from './components/PlanBuilder';
import { PlansListView } from './components/PlansListView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SidebarNav } from './components/SidebarNav';
import {
  deletePlanCloud,
  initializeCloudWorkspace,
  saveClientCloud,
  saveExerciseCloud,
  savePlanCloud,
  saveUserProfileCloud,
  subscribeCloudWorkspace,
} from './services/cloudSync';
import { subscribeAuthUser } from './services/googleWorkspaceAuth';
import {
  generateSmartPlan,
  INITIAL_CLIENTS,
  INITIAL_EXERCISES,
  INITIAL_PLANS,
} from './data/gymData';
import {
  AppView,
  CoachContactInfo,
  Exercise,
  GymClient,
  GymPlan,
  PlanGoal,
  PlanLevel,
} from './types/gym';
import { getClientFeeStatus } from './utils/planFormatting';

const STORAGE_KEYS = {
  plans: 'korafit_plans_v1',
  exercises: 'korafit_exercises_v1',
  clients: 'korafit_clients_v1',
  activePlanId: 'korafit_active_plan_v1',
  contactInfo: 'martina_contact_v1',
};

const DEFAULT_CONTACT_INFO: CoachContactInfo = {
  displayName: 'Martina Adaro',
  phone: '',
  email: 'martiadaro4@gmail.com',
  instagram: '',
  location: '',
  footerNote: '',
  includeInPlans: true,
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('inicio');
  const [clientsFilter, setClientsFilter] = useState<ClientsFilterOption>('Todos');

  const [plans, setPlans] = useState<GymPlan[]>(() =>
    loadFromStorage(STORAGE_KEYS.plans, INITIAL_PLANS)
  );
  const [exercises, setExercises] = useState<Exercise[]>(() =>
    loadFromStorage(STORAGE_KEYS.exercises, INITIAL_EXERCISES)
  );
  const [clients, setClients] = useState<GymClient[]>(() =>
    loadFromStorage(STORAGE_KEYS.clients, INITIAL_CLIENTS)
  );
  const [activePlanId, setActivePlanId] = useState<string>(() =>
    loadFromStorage(STORAGE_KEYS.activePlanId, INITIAL_PLANS[0].id)
  );
  const [contactInfo, setContactInfo] = useState<CoachContactInfo>(() =>
    loadFromStorage(STORAGE_KEYS.contactInfo, DEFAULT_CONTACT_INFO)
  );
  const [showContactModal, setShowContactModal] = useState(false);
  const [showWorkspaceSyncModal, setShowWorkspaceSyncModal] = useState(false);
  const [showCloudSyncModal, setShowCloudSyncModal] = useState(false);

  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudWorkspaceExists, setCloudWorkspaceExists] = useState<boolean | null>(null);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  const cloudWorkspaceExistsRef = useRef(false);
  const cloudPlanIdsRef = useRef<Set<string>>(new Set());
  const cloudClientIdsRef = useRef<Set<string>>(new Set());
  const planSyncTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    return subscribeAuthUser((user) => {
      setCloudUser(user);
      setAuthReady(true);
      if (!user) {
        cloudWorkspaceExistsRef.current = false;
        setCloudWorkspaceExists(null);
        cloudPlanIdsRef.current = new Set();
        cloudClientIdsRef.current = new Set();
      }
    });
  }, []);

  const cloudUid = cloudUser?.uid ?? null;

  useEffect(() => {
    if (!authReady || !cloudUid) return;
    setCloudSyncError(null);
    let active = true;

    const unsubscribe = subscribeCloudWorkspace(cloudUid, {
      onProfile: (profile) => {
        if (!active) return;
        cloudWorkspaceExistsRef.current = profile.exists;
        setCloudWorkspaceExists(profile.exists);
        if (profile.exists) {
          if (profile.contactInfo) setContactInfo(profile.contactInfo);
          if (profile.activePlanId) setActivePlanId(profile.activePlanId);
        }
      },
      onPlans: (cloudPlans, ids) => {
        if (!active) return;
        cloudPlanIdsRef.current = ids;
        if (cloudWorkspaceExistsRef.current && cloudPlans.length > 0) {
          setPlans(cloudPlans);
        }
      },
      onClients: (cloudClients, ids) => {
        if (!active) return;
        cloudClientIdsRef.current = ids;
        if (cloudWorkspaceExistsRef.current) {
          setClients(cloudClients);
        }
      },
      onCustomExercises: (customEx) => {
        if (!active) return;
        if (cloudWorkspaceExistsRef.current && customEx.length > 0) {
          setExercises((prev) => {
            const customMap = new Map(customEx.map((e) => [e.id, e]));
            const base = INITIAL_EXERCISES.filter((e) => !customMap.has(e.id));
            const localExtra = prev.filter(
              (e) => !INITIAL_EXERCISES.some((b) => b.id === e.id) && !customMap.has(e.id)
            );
            return [...customEx, ...localExtra, ...base];
          });
        }
      },
      onError: (err) => {
        if (!active) return;
        setCloudSyncError(err.message);
      },
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [authReady, cloudUid]);

  const syncPlanNow = (plan: GymPlan) => {
    if (!cloudUid || !cloudWorkspaceExistsRef.current) return;
    void savePlanCloud(cloudUid, plan, cloudPlanIdsRef.current.has(plan.id)).catch((err) => {
      setCloudSyncError(err instanceof Error ? err.message : 'Error al sincronizar plan.');
    });
  };

  const schedulePlanSync = (plan: GymPlan) => {
    if (!cloudUid || !cloudWorkspaceExistsRef.current) return;
    const existingTimer = planSyncTimersRef.current[plan.id];
    if (existingTimer) clearTimeout(existingTimer);
    planSyncTimersRef.current[plan.id] = setTimeout(() => {
      delete planSyncTimersRef.current[plan.id];
      syncPlanNow(plan);
    }, 1100);
  };

  const syncClientNow = (client: GymClient) => {
    if (!cloudUid || !cloudWorkspaceExistsRef.current) return;
    void saveClientCloud(cloudUid, client, cloudClientIdsRef.current.has(client.id)).catch((err) => {
      setCloudSyncError(err instanceof Error ? err.message : 'Error al sincronizar alumno.');
    });
  };

  const handleActivateAndUploadCloud = async () => {
    if (!cloudUser) return;
    setIsCloudSyncing(true);
    setCloudSyncError(null);
    try {
      await initializeCloudWorkspace({
        uid: cloudUser.uid,
        email: cloudUser.email || contactInfo.email || 'martiadaro4@gmail.com',
        contactInfo,
        activePlanId,
        plans,
        clients,
        customExercises: exercises.filter((e) => e.isCustom),
      });
      cloudWorkspaceExistsRef.current = true;
      setCloudWorkspaceExists(true);
    } catch (err) {
      setCloudSyncError(err instanceof Error ? err.message : 'Error al activar sincronización.');
      throw err;
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const handleSaveContactInfo = (updated: CoachContactInfo) => {
    setContactInfo(updated);
    if (cloudUser && cloudWorkspaceExistsRef.current) {
      void saveUserProfileCloud({
        uid: cloudUser.uid,
        email: cloudUser.email || updated.email || 'martiadaro4@gmail.com',
        contactInfo: updated,
        activePlanId,
      }).catch((err) => {
        setCloudSyncError(err instanceof Error ? err.message : 'Error al guardar contacto.');
      });
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.plans, JSON.stringify(plans));
    } catch {
      // Ignore storage quota errors
    }
  }, [plans]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.exercises, JSON.stringify(exercises));
    } catch {
      // Ignore storage quota errors
    }
  }, [exercises]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(clients));
    } catch {
      // Ignore storage quota errors
    }
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activePlanId, JSON.stringify(activePlanId));
    } catch {
      // Ignore storage quota errors
    }
  }, [activePlanId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.contactInfo, JSON.stringify(contactInfo));
    } catch {
      // Ignore storage quota errors
    }
  }, [contactInfo]);

  const activePlan = useMemo(
    () => plans.find((p) => p.id === activePlanId) ?? plans[0],
    [plans, activePlanId]
  );

  const expiringClientsCount = useMemo(
    () => clients.filter((c) => c.status === 'Por vencer').length,
    [clients]
  );

  const pendingFeesCount = useMemo(
    () => clients.filter((c) => getClientFeeStatus(c).needsReminder).length,
    [clients]
  );

  const handleQuickCreate = (params: {
    promptText: string;
    goal: PlanGoal;
    daysCount: number;
    level: PlanLevel;
  }) => {
    const created = generateSmartPlan(params);
    setPlans((prev) => [created, ...prev]);
    setActivePlanId(created.id);
    setActiveView('constructor');
    syncPlanNow(created);
  };

  const handleStartBlankPlan = () => {
    const blank: GymPlan = {
      id: `plan-${Date.now()}`,
      name: 'Nuevo Plan de Entrenamiento',
      goal: 'Hipertrofia',
      level: 'Intermedio',
      weeks: 6,
      updatedAt: new Date().toISOString().slice(0, 10),
      days: [
        {
          id: `day-${Date.now()}-1`,
          label: 'Día 1',
          focus: 'Sesión 1',
          exercises: [],
        },
      ],
    };
    setPlans((prev) => [blank, ...prev]);
    setActivePlanId(blank.id);
    setActiveView('constructor');
    syncPlanNow(blank);
  };

  const handleLoadTemplate = (templateId: string) => {
    const found = plans.find((p) => p.id === templateId);
    if (found) {
      setActivePlanId(found.id);
      setActiveView('constructor');
      return;
    }
    const base = INITIAL_PLANS.find((p) => p.id === templateId);
    if (base) {
      const cloned: GymPlan = {
        ...base,
        id: `plan-${Date.now()}`,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setPlans((prev) => [cloned, ...prev]);
      setActivePlanId(cloned.id);
      setActiveView('constructor');
      syncPlanNow(cloned);
    }
  };

  const handleUpdatePlan = (updated: GymPlan) => {
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    schedulePlanSync(updated);
    if (updated.clientId) {
      const targetClient = clients.find((c) => c.id === updated.clientId);
      setClients((prev) =>
        prev.map((c) =>
          c.id === updated.clientId
            ? {
                ...c,
                activePlanId: updated.id,
                status: c.status === 'Sin plan' ? 'Activo' : c.status,
              }
            : c
        )
      );
      if (targetClient && (targetClient.activePlanId !== updated.id || targetClient.status === 'Sin plan')) {
        syncClientNow({
          ...targetClient,
          activePlanId: updated.id,
          status: targetClient.status === 'Sin plan' ? 'Activo' : targetClient.status,
        });
      }
    }
  };

  const handleDuplicatePlan = (source: GymPlan) => {
    const copy: GymPlan = {
      ...source,
      id: `plan-${Date.now()}`,
      name: `${source.name} (copia)`,
      clientId: undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
      days: source.days.map((d) => ({
        ...d,
        id: `day-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        blocks: d.blocks?.map((b) => ({ ...b })),
        exercises: d.exercises.map((ex) => ({
          ...ex,
          uid: `${ex.exerciseId}-${Math.random().toString(36).slice(2, 8)}`,
        })),
      })),
    };
    setPlans((prev) => [copy, ...prev]);
    setActivePlanId(copy.id);
    setActiveView('constructor');
    syncPlanNow(copy);
  };

  const handleDeletePlan = (planId: string) => {
    if (plans.length <= 1) return;
    setPlans((prev) => {
      if (prev.length <= 1) return prev;
      const remaining = prev.filter((p) => p.id !== planId);
      if (activePlanId === planId && remaining[0]) {
        setActivePlanId(remaining[0].id);
      }
      return remaining;
    });
    const affectedClients = clients.filter((c) => c.activePlanId === planId);
    setClients((prev) =>
      prev.map((c) =>
        c.activePlanId === planId ? { ...c, activePlanId: undefined, status: 'Sin plan' } : c
      )
    );
    if (cloudUid && cloudWorkspaceExistsRef.current) {
      void deletePlanCloud(cloudUid, planId).catch(() => {});
      affectedClients.forEach((c) => {
        syncClientNow({ ...c, activePlanId: undefined, status: 'Sin plan' });
      });
    }
  };

  const handleAddCustomExercise = (exercise: Exercise) => {
    setExercises((prev) => [exercise, ...prev]);
    if (cloudUid && cloudWorkspaceExistsRef.current) {
      void saveExerciseCloud(cloudUid, exercise).catch(() => {});
    }
  };

  const handleAddExerciseToActivePlan = (ex: Exercise) => {
    if (!activePlan) return;
    const firstDay = activePlan.days[0];
    if (!firstDay) return;
    const updated: GymPlan = {
      ...activePlan,
      updatedAt: new Date().toISOString().slice(0, 10),
      days: activePlan.days.map((d, idx) =>
        idx === 0
          ? {
              ...d,
              exercises: [
                ...d.exercises,
                {
                  uid: `${ex.id}-${Math.random().toString(36).slice(2, 8)}`,
                  exerciseId: ex.id,
                  name: ex.name,
                  muscle: ex.muscle,
                  equipment: ex.equipment,
                  sets: ex.defaultSets,
                  reps: ex.defaultReps,
                  load: activePlan.level === 'Inicial' ? 'RPE 7' : 'RPE 8',
                  restSec: ex.defaultRestSec,
                  notes: '',
                },
              ],
            }
          : d
      ),
    };
    handleUpdatePlan(updated);
  };

  const handleAddClient = (client: GymClient) => {
    setClients((prev) => [client, ...prev]);
    syncClientNow(client);
  };

  const handleUpdateClient = (updated: GymClient) => {
    setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    syncClientNow(updated);
  };

  const handleAssignPlanToClient = (clientId: string, planId: string) => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 30);
    const formattedDate = nextDate.toISOString().slice(0, 10);
    const targetClient = clients.find((c) => c.id === clientId);
    const targetPlan = planId ? plans.find((p) => p.id === planId) : undefined;

    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              activePlanId: planId || undefined,
              status: planId ? 'Activo' : 'Sin plan',
              renewalDate: planId ? formattedDate : 'Sin fecha',
            }
          : c
      )
    );

    if (targetClient) {
      syncClientNow({
        ...targetClient,
        activePlanId: planId || undefined,
        status: planId ? 'Activo' : 'Sin plan',
        renewalDate: planId ? formattedDate : 'Sin fecha',
      });
    }

    if (planId) {
      setPlans((prev) =>
        prev.map((p) => (p.id === planId ? { ...p, clientId } : p))
      );
      if (targetPlan) {
        syncPlanNow({ ...targetPlan, clientId });
      }
    }
  };

  const handleCreatePlanForClient = (client: GymClient) => {
    const generated = generateSmartPlan({
      promptText: `Plan ${client.goal} — ${client.name}`,
      goal: client.goal,
      daysCount: client.level === 'Inicial' ? 3 : 4,
      level: client.level,
    });
    generated.clientId = client.id;
    setPlans((prev) => [generated, ...prev]);
    syncPlanNow(generated);

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 30);
    const formattedDate = nextDate.toISOString().slice(0, 10);
    const updatedClient: GymClient = {
      ...client,
      activePlanId: generated.id,
      status: 'Activo',
      renewalDate: formattedDate,
    };
    setClients((prev) => prev.map((c) => (c.id === client.id ? updatedClient : c)));
    syncClientNow(updatedClient);

    setActivePlanId(generated.id);
    setActiveView('constructor');
  };

  return (
    <div className="min-h-screen flex bg-[#F5F8F8] text-[#0D2626]">
      <SidebarNav
        activeView={activeView}
        onSelectView={(view) => {
          if (view === 'alumnos') setClientsFilter('Todos');
          setActiveView(view);
        }}
        plansCount={plans.length}
        expiringClientsCount={expiringClientsCount}
        contactInfo={contactInfo}
        onOpenContactSettings={() => setShowContactModal(true)}
        onOpenWorkspaceSync={() => setShowWorkspaceSyncModal(true)}
        onOpenCloudSync={() => setShowCloudSyncModal(true)}
        isCloudConnected={Boolean(cloudUser && cloudWorkspaceExists)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact mobile top brand strip */}
        <header className="no-print md:hidden flex items-center justify-between px-4 py-3 bg-[#0B3B3B] border-b border-[#165252]">
          <button
            type="button"
            onClick={() => setActiveView('inicio')}
            aria-label="Martina Adaro Entrenamiento Personalizado"
            className="flex items-center bg-white rounded-lg px-2 py-1"
          >
            <img
              src="/assets/aistudio/Logo_entrenamiento_personalizado_380bbf6f.png"
              alt="Martina Adaro Entrenamiento Personalizado"
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain"
            />
          </button>

          <div className="flex items-center gap-1.5">
            <PWAInstallButton variant="compact" />

            <button
              type="button"
              onClick={() => setShowCloudSyncModal(true)}
              aria-label="Sincronización en la nube"
              className="h-8 px-2 rounded-lg border border-[#236A6A] bg-[#124D4D] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Cloud className="h-3.5 w-3.5 text-[#9AD4D4]" />
            </button>

            <button
              type="button"
              onClick={() => setShowWorkspaceSyncModal(true)}
              aria-label="Google Calendar y Mail"
              className="h-8 px-2 rounded-lg border border-[#236A6A] bg-[#124D4D] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <CalendarClock className="h-3.5 w-3.5 text-[#9AD4D4]" />
            </button>

            <button
              type="button"
              onClick={() => setShowContactModal(true)}
              aria-label="Mis datos de contacto"
              className="h-8 px-2 rounded-lg border border-[#236A6A] bg-[#124D4D] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Contact className="h-3.5 w-3.5 text-[#9AD4D4]" />
            </button>

            <button
              type="button"
              onClick={handleStartBlankPlan}
              className="h-8 px-2.5 rounded-lg bg-white text-[#0B3B3B] text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Nuevo plan
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0">
          {activeView === 'inicio' && (
            <HomeWorkspace
              onQuickCreate={handleQuickCreate}
              onStartBlankPlan={handleStartBlankPlan}
              onLoadTemplate={handleLoadTemplate}
              onOpenExpiringClients={() => {
                setClientsFilter('Por vencer');
                setActiveView('alumnos');
              }}
              onOpenPendingFees={() => {
                setClientsFilter('Cuota pendiente');
                setActiveView('alumnos');
              }}
              onOpenWorkspaceSync={() => setShowWorkspaceSyncModal(true)}
              onOpenBuilder={() => setActiveView('constructor')}
              onOpenPlans={() => setActiveView('planes')}
              expiringCount={expiringClientsCount}
              pendingFeesCount={pendingFeesCount}
              clientsCount={clients.length}
            />
          )}

          {activeView === 'constructor' && activePlan && (
            <PlanBuilder
              plan={activePlan}
              exercises={exercises}
              clients={clients}
              contactInfo={contactInfo}
              onOpenContactSettings={() => setShowContactModal(true)}
              onUpdatePlan={handleUpdatePlan}
              onDuplicatePlan={handleDuplicatePlan}
              onAddCustomExercise={handleAddCustomExercise}
            />
          )}

          {activeView === 'planes' && (
            <PlansListView
              plans={plans}
              clients={clients}
              activePlanId={activePlan?.id ?? ''}
              contactInfo={contactInfo}
              onOpenPlan={(id) => {
                setActivePlanId(id);
                setActiveView('constructor');
              }}
              onDuplicatePlan={handleDuplicatePlan}
              onDeletePlan={handleDeletePlan}
              onCreateNewPlan={handleStartBlankPlan}
            />
          )}

          {activeView === 'ejercicios' && (
            <ExerciseLibraryView
              exercises={exercises}
              activePlanName={activePlan?.name ?? 'Sin plan activo'}
              onAddExercise={handleAddCustomExercise}
              onAddToActivePlan={handleAddExerciseToActivePlan}
            />
          )}

          {activeView === 'alumnos' && (
            <ClientsView
              key={clientsFilter}
              clients={clients}
              plans={plans}
              contactInfo={contactInfo}
              initialFilter={clientsFilter}
              onAddClient={handleAddClient}
              onUpdateClient={handleUpdateClient}
              onAssignPlanToClient={handleAssignPlanToClient}
              onCreatePlanForClient={handleCreatePlanForClient}
              onOpenPlan={(id) => {
                setActivePlanId(id);
                setActiveView('constructor');
              }}
              onOpenWorkspaceSync={() => setShowWorkspaceSyncModal(true)}
            />
          )}
        </main>
      </div>

      {showContactModal && (
        <ContactSettingsModal
          contact={contactInfo}
          onSave={handleSaveContactInfo}
          onClose={() => setShowContactModal(false)}
        />
      )}

      {showWorkspaceSyncModal && (
        <GoogleWorkspaceSyncModal
          clients={clients}
          plans={plans}
          contactInfo={contactInfo}
          onClose={() => setShowWorkspaceSyncModal(false)}
        />
      )}

      {showCloudSyncModal && (
        <CloudSyncModal
          user={cloudUser}
          cloudWorkspaceExists={cloudWorkspaceExists}
          plansCount={plans.length}
          clientsCount={clients.length}
          customExercisesCount={exercises.filter((e) => e.isCustom).length}
          isSyncing={isCloudSyncing}
          syncError={cloudSyncError}
          onActivateAndUpload={handleActivateAndUploadCloud}
          onClose={() => setShowCloudSyncModal(false)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
