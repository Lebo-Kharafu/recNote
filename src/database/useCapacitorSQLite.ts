import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { SQL_STATEMENTS, DB_CONFIG, CREATE_RECORD_TABLE_SQL, CREATE_SCHEDULE_TABLE_SQL } from './schema';
import { Recording } from '@/interfaces/recording';
import { Schedule } from '@/interfaces/schedule';
import { ref } from 'vue';

let db: SQLiteDBConnection | null = null;
let sqlite: SQLiteConnection | null = null;

export function useCapacitorSQLite() {
  const isReady = ref<boolean>(false);
  const error = ref<string | null>(null);

  const IS_ENCRYPTED: boolean = false;
  const IS_READONLY: boolean = false;

  const initWorker = async () => {

    if (db) {
      isReady.value = true;
      return Promise.resolve();
    }

    try {
      console.log('Initializing Capacitor SQLite (Native)...');

      sqlite = new SQLiteConnection(CapacitorSQLite);

      const isHealthy = await sqlite.checkConnectionsConsistency();
      const isConn = (await sqlite.isConnection(DB_CONFIG.name, IS_READONLY)).result;

      if (isHealthy.result && isConn) {
        db = await sqlite.retrieveConnection(DB_CONFIG.name, IS_READONLY);
      } else {
        db = await sqlite.createConnection(
          DB_CONFIG.name,
          IS_ENCRYPTED,
          'no-encryption',
          DB_CONFIG.version,
          IS_READONLY
        );
      }

      await db.open();
      console.log('Capacitor SQLite database opened:', DB_CONFIG.name);

      await db.execute(CREATE_RECORD_TABLE_SQL);
      await db.execute(CREATE_SCHEDULE_TABLE_SQL);
      console.log('Table created/verified');

      isReady.value = true;
      console.log('Capacitor SQLite ready!');

    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error('Failed to initialize Capacitor SQLite:', err);
        error.value = err.message;
      }
      else {
        console.error('Unexpected error', err);
        error.value = 'An unknown error occurred';
      }
      throw err;
    }
  };

  const getAllRecords = async () => {
    try {
      const result = await db?.query(SQL_STATEMENTS.SELECT_ALL_RECORDINGS);

      const recordings = (result?.values || []).map(row => ({
        id: row.id,
        title: row.title,
        path: row.path,
        cover: row.cover,
        audio: row.audio,
        date: row.date,
        duration: row.duration,
        liveTranscription: row.liveTranscription,
        postTranscription: row.postTranscription,
        notes: row.notes
      }));

      return recordings;
    } catch (err) {
      console.error('Get all recordings failed:', err);
      throw err;
    }
  };

  const addRecord = async (record: Recording) => {

  };

  const getRecord = async (id: number) => {

  };

  const deleteRecord = async (id: number) => {

  };

  const getAllSchedules = async () => {
    try {
      const result = await db?.query(SQL_STATEMENTS.SELECT_ALL_SCHEDULES);

      const schedules = (result?.values || []).map(row => ({
        id: row.id,
        title: row.title,
        date: row.date,
        startTme: row.startTme,
        duration: row.duration,
      }));

      return schedules;
    } catch (err) {
      console.error('Get all schedules failed:', err);
      throw err;
    }
  };

  const addSchedule = async (schedule: Schedule) => {

  };

  const getSchedule = async (id: number) => {

  };

  const deleteSchedule = async (id: number) => {

  };

  const resetDatabase = async () => {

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