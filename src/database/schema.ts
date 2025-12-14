import { DbConfig } from "../interfaces/databaseTypes";

export const DB_CONFIG: DbConfig = {
  name: 'recNote',  
  version: 1,      
};

export const RECORD_TABLE: {} = {
  name: 'recordings',  
  columns: {   
    id: 'INTEGER PRIMARY KEY AUTOINCREMENT',  
    title: 'TEXT NOT NULL',
    path: 'TEXT NOT NULL',
    cover: 'BLOB',
    audio: 'BLOB',
    date: 'TEXT DEFAULT CURRENT_TIMESTAMP',
    duration: 'INTEGER NOT NULL',
    liveTranscription: 'TEXT',
    postTranscription: 'TEXT',
    notes: 'TEXT'

  }
};

export const SCHEDULE_TABLE: {} = {
  name: 'schedules',  
  columns: {   
    id: 'INTEGER PRIMARY KEY AUTOINCREMENT',
    title: 'TEXT NOT NULL',
    date: 'TEXT NOT NULL',
    startTime: 'TEXT NOT NULL', 
    duration: 'INTEGER NOT NULL'
  }
};

const CREATE_RECORD_TABLE_SQL: string = `
  CREATE TABLE IF NOT EXISTS recordings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    path TEXT NOT NULL,
    cover BLOB,
    audio BLOB,
    date TEXT DEFAULT CURRENT_TIMESTAMP,
    duration INTEGER NOT NULL,
    liveTranscription TEXT,
    postTranscription TEXT,
    notes TEXT
  )
`;

const CREATE_SCHEDULE_TABLE_SQL: string = `
  CREATE TABLE IF NOT EXISTS schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    startTime TEXT NOT NULL,
    duration INTEGER NOT NULL
  )
`;

export const SQL_STATEMENTS = {
  CREATE_SCHEDULE_TABLE: CREATE_SCHEDULE_TABLE_SQL,
  CREATE_RECORD_TABLE: CREATE_RECORD_TABLE_SQL,
  SELECT_LAST_ROW_ID: 'SELECT last_insert_rowid()',
  INSERT_RECORD: 'INSERT INTO recordings (title,path,duration,cover,audio,liveTranscription,postTranscription,notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  INSERT_SCHEDULE: 'INSERT INTO schedules (title,date,startTime,duration) VALUES (?, ?, ?, ?)',
  SELECT_ALL_RECORDINGS: 'SELECT * FROM recordings ORDER BY date DESC',
  SELECT_ALL_SCHEDULES: 'SELECT * FROM schedules ORDER BY date DESC',
  GET_SCHEDULE: 'SELECT * FROM schedules WHERE id = ?',
  GET_RECORD: 'SELECT * FROM recordings WHERE id = ?',
  DROP_SCHEDULE_TABLE: 'DROP TABLE IF EXISTS schedules',
  DROP_RECORD_TABLE: 'DROP TABLE IF EXISTS recordings',
  DELETE_SCHEDULE: 'DELETE FROM schedules WHERE id = ?',
  DELETE_RECORD: 'DELETE FROM recordings WHERE id = ?',
};