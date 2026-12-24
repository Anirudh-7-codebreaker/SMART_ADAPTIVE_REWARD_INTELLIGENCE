import {
  SEED_ACHIEVEMENTS,
  SEED_COLLECTIONS,
  SEED_MEMORIES,
  SEED_ORDER_EVENTS,
  SEED_PERSONAS,
} from '../data/seedData';
import type {
  Achievement,
  AuditLogEntry,
  CartPresetId,
  Collection,
  FoodMemory,
  OrderEvent,
  PersonaProfile,
} from '../types/domain';

const STORAGE_KEY = 'swiggy_foodfolio_ari_state_v1';

export interface PersistedDemoState {
  personas: PersonaProfile[];
  orders: OrderEvent[];
  memories: FoodMemory[];
  collections: Collection[];
  achievements: Achievement[];
  auditLog: AuditLogEntry[];
  activeCartPresetId: CartPresetId;
  activePersonaId: string;
}

export function createInitialDemoState(): PersistedDemoState {
  return {
    personas: structuredClone(SEED_PERSONAS),
    orders: structuredClone(SEED_ORDER_EVENTS),
    memories: structuredClone(SEED_MEMORIES),
    collections: structuredClone(SEED_COLLECTIONS),
    achievements: structuredClone(SEED_ACHIEVEMENTS),
    auditLog: [],
    activeCartPresetId: 'biryani_239',
    activePersonaId: SEED_PERSONAS[0].userId,
  };
}

export function loadDemoState(): PersistedDemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialDemoState();
    }
    const parsed = JSON.parse(raw) as Partial<PersistedDemoState>;
    if (!parsed.personas || !Array.isArray(parsed.personas) || parsed.personas.length === 0) {
      return createInitialDemoState();
    }
    const seedById = new Map(SEED_PERSONAS.map((p) => [p.userId, p]));
    const existingPersonaIds = new Set(parsed.personas.map((p) => p.userId));
    const hydratedExisting = parsed.personas.map((p) => {
      const seed = seedById.get(p.userId);
      if (!seed) return p;
      return {
        ...p,
        studentContext: p.studentContext ?? seed.studentContext,
        tasteMix: p.tasteMix ?? structuredClone(seed.tasteMix),
        mealTimeMix: p.mealTimeMix ?? structuredClone(seed.mealTimeMix),
        preferences: p.preferences ?? structuredClone(seed.preferences),
      };
    });
    const mergedPersonas = [
      ...hydratedExisting,
      ...structuredClone(SEED_PERSONAS).filter((p) => !existingPersonaIds.has(p.userId)),
    ];
    const existingOrderIds = new Set((parsed.orders ?? []).map((o) => o.orderId));
    const mergedOrders = [
      ...(Array.isArray(parsed.orders) ? parsed.orders : []),
      ...structuredClone(SEED_ORDER_EVENTS).filter((o) => !existingOrderIds.has(o.orderId)),
    ];
    const existingMemoryIds = new Set((parsed.memories ?? []).map((m) => m.memoryId));
    const mergedMemories = [
      ...(Array.isArray(parsed.memories) ? parsed.memories : []),
      ...structuredClone(SEED_MEMORIES).filter((m) => !existingMemoryIds.has(m.memoryId)),
    ];
    const existingCollectionIds = new Set((parsed.collections ?? []).map((c) => c.collectionId));
    const mergedCollections = [
      ...(Array.isArray(parsed.collections) ? parsed.collections : []),
      ...structuredClone(SEED_COLLECTIONS).filter((c) => !existingCollectionIds.has(c.collectionId)),
    ];
    const existingAchievementIds = new Set((parsed.achievements ?? []).map((a) => a.achievementId));
    const mergedAchievements = [
      ...(Array.isArray(parsed.achievements) ? parsed.achievements : []),
      ...structuredClone(SEED_ACHIEVEMENTS).filter((a) => !existingAchievementIds.has(a.achievementId)),
    ];

    return {
      personas: mergedPersonas,
      orders: mergedOrders,
      memories: mergedMemories,
      collections: mergedCollections,
      achievements: mergedAchievements,
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : [],
      activeCartPresetId: parsed.activeCartPresetId === 'bowl_380' ? 'bowl_380' : 'biryani_239',
      activePersonaId: parsed.activePersonaId || SEED_PERSONAS[0].userId,
    };
  } catch {
    return createInitialDemoState();
  }
}

export function saveDemoState(state: PersistedDemoState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted iframe sandboxes
  }
}

export function resetDemoState(): PersistedDemoState {
  const initial = createInitialDemoState();
  saveDemoState(initial);
  return initial;
}
