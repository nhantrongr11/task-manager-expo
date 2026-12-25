import AsyncStorage from '@react-native-async-storage/async-storage';
import { SEED_FOLDERS, SEED_STATS, SEED_TODOS } from '../data/seedTodos';

const KEYS = {
  TODOS: '@task_manager_todos_v1',
  FOLDERS: '@task_manager_folders_v1',
  STATS: '@task_manager_stats_v1',
};

const safeParse = (raw, fallback) => {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

export async function loadAppData() {
  const [rawTodos, rawFolders, rawStats] = await Promise.all([
    AsyncStorage.getItem(KEYS.TODOS),
    AsyncStorage.getItem(KEYS.FOLDERS),
    AsyncStorage.getItem(KEYS.STATS),
  ]);

  const hasExisting = rawTodos !== null || rawFolders !== null;
  if (!hasExisting) {
    await saveAppData({
      todos: SEED_TODOS,
      folders: SEED_FOLDERS,
      stats: SEED_STATS,
    });
    return {
      todos: SEED_TODOS,
      folders: SEED_FOLDERS,
      stats: SEED_STATS,
    };
  }

  return {
    todos: safeParse(rawTodos, SEED_TODOS),
    folders: safeParse(rawFolders, SEED_FOLDERS),
    stats: safeParse(rawStats, SEED_STATS),
  };
}

export async function saveAppData({ todos, folders, stats }) {
  await Promise.all([
    AsyncStorage.setItem(KEYS.TODOS, JSON.stringify(todos)),
    AsyncStorage.setItem(KEYS.FOLDERS, JSON.stringify(folders)),
    AsyncStorage.setItem(KEYS.STATS, JSON.stringify(stats)),
  ]);
}

export async function resetSeedData() {
  const fresh = {
    todos: SEED_TODOS,
    folders: SEED_FOLDERS,
    stats: SEED_STATS,
  };
  await saveAppData(fresh);
  return fresh;
}
