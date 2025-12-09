import { usePlatform } from './usePlatform';
import { useSQLite } from './useSQLite';
import { useCapacitorSQLite } from './useCapacitorSQLite';

/**
 * Unified Database API
 * 
 * Automatically selects the right SQLite engine based on platform:
 * - Web Browser → SQLite WASM (OPFS persistence)
 * - iOS/Android → Capacitor SQLite (Native performance)
 * 
 * Usage:
 *   import { useDatabase } from './database/useDatabase';
 *   const { initWorker, addItem, getAllItems } = useDatabase();
 * 
 **/
export function useDatabase() {
  const { isNative, platform } = usePlatform();

  console.info(`Database: Using ${isNative() ? 'Native' : 'WASM'} SQLite (platform: ${platform})`);

  if (isNative()) {
    return useCapacitorSQLite();
  } else {
    return useSQLite();
  }
}
