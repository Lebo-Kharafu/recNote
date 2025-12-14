import { Recording } from '@/interfaces/recording';
import { Schedule } from '@/interfaces/schedule';
import { ref } from 'vue';

// Singleton worker instance - shared across all components
let worker: Worker | null = null;

let pendingCallbacks: Record<number, { resolve: (value: any) => void, reject: (reason: any) => void }> = {};

let requestIdCounter: number = 0;

export function useSQLite() {
  // const isLoading = ref<boolean>(true);
  const isReady = ref<boolean>(false);
  const error = ref<string | null>(null);

  // Initialize worker if not already done
  const initWorker = () => {
    if (worker) {
      isReady.value = true;
      return Promise.resolve();
    }

    return new Promise<void>((resolve, reject) => {
      // Create the worker from our worker file
      worker = new Worker(
        new URL('./sqlite-worker.ts', import.meta.url),
        { type: 'module' }
      );

      // Handle messages from worker
      worker.onmessage = (event) => {
        const { type, requestId, success, data, error: workerError } = event.data;

        if (type === 'WORKER_READY') {
          // console.log('Worker is ready!');
          isReady.value = true;
          resolve();
          return;
        }

        if (type === 'WORKER_ERROR') {
          console.error('Worker initialization failed:', workerError);
          error.value = workerError;
          reject(new Error(workerError));
          return;
        }

        // Find the specific callback for THIS request
        const callback = pendingCallbacks[requestId];


        if (!callback) {
          console.warn(`No callback found for requestId: ${requestId}`);
          return;
        }

        // Call the appropriate callback
        if (!success) {
          callback.reject(new Error(workerError));
        } else {
          callback.resolve(data);
        }

        // Clean up - remove this callback
        delete pendingCallbacks[requestId];
      };

      worker.onerror = (err) => {
        console.error('Worker error:', err);
        error.value = err.message;
        reject(err);
      };

    });
  };

  // Helper to send message to worker and wait for response
  const sendMessage = (action: string, payload = {}) => {
    return new Promise((resolve, reject) => {
      if (!worker) {
        reject(new Error('Worker not initialized'));
        return;
      }

      // Generate unique request ID
      const requestId = ++requestIdCounter;

      // Store callback for THIS specific request
      pendingCallbacks[requestId] = { resolve, reject };

      // Send message to worker with requestId
      worker.postMessage({ requestId, action, payload });

      // Optional: Timeout after 10 seconds
      setTimeout(() => {
        if (pendingCallbacks[requestId]) {
          delete pendingCallbacks[requestId];
          reject(new Error(`Request ${requestId} (${action}) timed out`));
        }
      }, 15000);

    });
  };

  // Public API methods
  const addRecord = async (record:Omit<Recording,"id"> ) => {
    const data = await sendMessage('ADD_RECORD',  record );
    return data;
  };

  const getRecord = async (id: number) => {
    const data = await sendMessage('GET_RECORD', { id });
    return data;
  };

  const getAllRecords = async () => {
    const data = await sendMessage('GET_ALL_RECORDS');
    return data;
  };

  const deleteRecord = async (id: number) => {
    const data = await sendMessage('DELETE_RECORD', { id });
    return data;
  };

  const addSchedule = async (schedule:Omit<Schedule,"id">) => {
    const data = await sendMessage('ADD_SCHEDULE', schedule);
    return data;
  };
  
  const getAllSchedules = async () => {
    const data = await sendMessage('GET_ALL_SCHEDULES');
    return data;
  };

  const getSchedule = async (id: number) => {
    const data = await sendMessage('GET_SCHEDULE', { id });
    return data;
  };
  
  const deleteSchedule = async (id: number) => {
    const data = await sendMessage('DELETE_SCHEDULE', { id });
    return data;
  };
  
  const resetDatabase = async () => {
    const data = await sendMessage('RESET_DATABASE');
    return data;
  };

  return {
    initWorker,
    isReady,
    error,
    addRecord,
    getRecord,
    deleteRecord,
    getAllRecords,
    addSchedule,
    getSchedule,
    getAllSchedules,
    deleteSchedule,
    resetDatabase,
  };
}