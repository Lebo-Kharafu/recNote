import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { SQL_STATEMENTS, DB_CONFIG} from './schema';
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

      await db.execute(SQL_STATEMENTS.CREATE_RECORD_TABLE);
      await db.execute(SQL_STATEMENTS.CREATE_SCHEDULE_TABLE);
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

  const addRecord = async (record: Omit<Recording, 'id'>) => {
    try {
      const newRecordValues = Object.values(record);
      const result = await db?.run(
        SQL_STATEMENTS.INSERT_RECORD,
        newRecordValues,
      );

      return {
        id: result?.changes?.lastId,
        ...record
      };
    } catch (err: unknown) {
      console.error("Add Record failed: ", err);
      throw err;
    }
  };

  const getRecord = async (id: number) => {
    try {
      const result = await db?.query(
        SQL_STATEMENTS.GET_RECORD,
        [id]
      );

      const record = (result?.values && result.values.length > 0) ? result.values[0] : null;

      return record;

    } catch (err: unknown) {
      console.error("Getting Record failed: ", err);
      throw err;
    }
  };

  const deleteRecord = async (id: number) => {
    try {
      const result = await db?.run(
        SQL_STATEMENTS.DELETE_RECORD,
        [id]
      );

      return {
        id: id,
        deleted: true,
      }

    } catch (err: unknown) {
      console.error("Deleting Record failed: ", err);
      throw err;
    }
  };

  const getAllSchedules = async () => {
    try {
      const result = await db?.query(SQL_STATEMENTS.SELECT_ALL_SCHEDULES);

      const schedules = (result?.values || []).map(row => ({
        id: row.id,
        title: row.title,
        date: row.date,
        startTime: row.startTime,
        duration: row.duration,
      }));

      return schedules;
    } catch (err) {
      console.error('Get all schedules failed:', err);
      throw err;
    }
  };

  const addSchedule = async (schedule: Omit<Schedule, 'id'>) => {
    try {
      const newScheduleValues = Object.values(schedule);
      const result = await db?.run(
        SQL_STATEMENTS.INSERT_SCHEDULE,
        newScheduleValues,
      );

      return {
        id: result?.changes?.lastId,
        ...schedule
      };
    } catch (err: unknown) {
      console.error("Add Schedule failed: ", err);
      throw err;
    }
  };

  const getSchedule = async (id: number) => {
    try {
      const result = await db?.query(
        SQL_STATEMENTS.GET_SCHEDULE,
        [id]
      );

      const schedule = (result?.values && result.values.length > 0) ? result.values[0] : null;

      return schedule;

    } catch (err: unknown) {
      console.error("Getting Schedule failed: ", err);
      throw err;
    }
  };

  const deleteSchedule = async (id: number) => {
    try {
      const result = await db?.run(
        SQL_STATEMENTS.DELETE_SCHEDULE,
        [id]
      );

      return {
        id: id,
        deleted: true,
      }

    } catch (err: unknown) {
      console.error("Deleting Schedule failed: ", err);
      throw err;
    }
  };

  const resetDatabase = async () => {
    try {
      await db?.execute(SQL_STATEMENTS.CREATE_RECORD_TABLE);
      await db?.execute(SQL_STATEMENTS.CREATE_SCHEDULE_TABLE);
      await db?.execute(SQL_STATEMENTS.CREATE_RECORD_TABLE);
      await db?.execute(SQL_STATEMENTS.CREATE_SCHEDULE_TABLE);

      return { reset: true };

    } catch (err: unknown) {
      console.error("Unexpected error: ", err);
      throw err;
    }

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