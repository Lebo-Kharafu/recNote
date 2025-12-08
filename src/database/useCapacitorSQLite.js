import { ref } from 'vue';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import { SQL_STATEMENTS, CREATE_TABLE_SQL, DB_CONFIG } from './schema.js';

let db = null;
let sqlite = null;

export function useCapacitorSQLite() {
  const isReady = ref(false);
  const error = ref(null);
  
  const IS_ENCRYPTED = false;
  const IS_READONLY = false;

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
      
      await db.execute(CREATE_TABLE_SQL);
      console.log('Table created/verified');
      
      isReady.value = true;
      console.log('Capacitor SQLite ready!');
      
    } catch (err) {
      console.error('Failed to initialize Capacitor SQLite:', err);
      error.value = err.message;
      throw err;
    }
  };

  const addItem = async (text) => {
    try {
      const result = await db.run(
        SQL_STATEMENTS.INSERT_ITEM,
        [text]
      );
      
      return {
        id: result.changes.lastId,
        text: text
      };
    } catch (err) {
      console.error('Add item failed:', err);
      throw err;
    }
  };
  

  const getAllItems = async () => {
    try {
      const result = await db.query(SQL_STATEMENTS.SELECT_ALL);
      
      const items = (result.values || []).map(row => ({
        id: row.id,
        text: row.text,
        created_at: row.created_at,
        completed: row.completed === 1 
      }));
      
      return items;
    } catch (err) {
      console.error('Get all items failed:', err);
      throw err;
    }
  };
  
  const deleteItem = async (id) => {
    try {
      await db.run(SQL_STATEMENTS.DELETE_ITEM, [id]);
      
      return {
        deleted: true,
        id: id
      };
    } catch (err) {
      console.error('Delete item failed:', err);
      throw err;
    }
  };
  
  return {
    initWorker, 
    isReady,
    error,
    addItem,
    getAllItems,
    deleteItem
  };
}