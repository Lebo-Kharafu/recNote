import { useDatabase } from '@/database/useDatabase';

let initialized = false;

export async function initializeDatabase() {
  if (initialized) return;  // run only once

  const { initWorker, isReady } = useDatabase();

  console.log('Initializing database...');
  await initWorker();                // ← this starts the worker OR native DB
  console.log('Database initialized and ready:', isReady.value);

  initialized = true;
}