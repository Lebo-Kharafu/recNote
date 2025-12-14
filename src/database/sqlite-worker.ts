import sqlite3InitModule, { OpfsDatabase, SqlValue } from '@sqlite.org/sqlite-wasm';
import { SQL_STATEMENTS, DB_CONFIG } from './schema';
import { RecordingSqlValue } from '@/interfaces/recording';
import { ScheduleSqlValue } from '@/interfaces/schedule';

// Store database reference
//TODO FIX TYPE
let db: OpfsDatabase | any;
let isInitialized: boolean = false;
let messageQueue: MessageEvent<any>[] = [];

// Set up message handler IMMEDIATELY
self.onmessage = (event) => {

    if (!isInitialized) {
        messageQueue.push(event);
        return;
    }

    // Process the message
    handleMessage(event);
};

// Process a message
function handleMessage(event: MessageEvent<any>) {
    const { requestId, action, payload } = event.data;

    try {
        let data: RecordingSqlValue[] | {} | null = [];

        switch (action) {

            case 'GET_ALL_RECORDS': {
                let recordings: RecordingSqlValue[] = [];
                db.exec({
                    sql: SQL_STATEMENTS.SELECT_ALL_RECORDINGS,
                    rowMode: 'object',
                    //TODO FIX TYPE
                    callback: (row:any) => {
                        recordings.push({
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
                        });
                    }
                });
                data = recordings;
                break;
            }

            case 'GET_RECORD': {
                let record = {};
                db.exec({
                    sql: SQL_STATEMENTS.GET_RECORD,
                    bind: [payload.id],
                    rowMode: 'object',
                    //TODO FIX TYPE
                    callback: (row:any) => {
                        record = { ...row };
                    }
                });
                data = record;
                break;
            }

            case 'ADD_RECORD': {
                const recordValues = [
                    payload.title,
                    payload.path,
                    payload.duration,
                    payload.cover,
                    payload.audio,
                    payload.liveTranscription,
                    payload.postTranscription,
                    payload.notes
                ];
                db.exec({
                    sql: SQL_STATEMENTS.INSERT_RECORD,
                    bind: recordValues,
                });
                const lastId = db.selectValue(SQL_STATEMENTS.SELECT_LAST_ROW_ID);
                data = {
                    id: lastId,
                    ...payload,
                };
                break;
            }

            case 'DELETE_RECORD': {
                db.exec({
                    sql: SQL_STATEMENTS.DELETE_RECORD,
                    bind: [payload.id],

                });
                data = {
                    id: payload.id,
                    deleted: true,
                };
                break;
            }

            case 'GET_ALL_SCHEDULES': {
                let schedules: ScheduleSqlValue[] = [];
                db.exec({
                    sql: SQL_STATEMENTS.SELECT_ALL_SCHEDULES,
                    rowMode: 'object',
                    //TODO FIX TYPE
                    callback: (row:any) => {
                        schedules.push({
                            id: row.id,
                            title: row.title,
                            date: row.date,
                            startTime: row.startTime,
                            duration: row.duration,
                        });
                    }
                });
                data = schedules;
                break;
            }

            case 'GET_SCHEDULE': {
                let schedule = {};
                db.exec({
                    sql: SQL_STATEMENTS.GET_SCHEDULE,
                    bind: [payload.id],
                    rowMode: 'object',
                    //TODO FIX TYPE
                    callback: (row:any) => {
                        schedule = { ...row };
                    }
                });
                data = schedule;
                break;
            }

            case 'ADD_SCHEDULE': {
                const scheduleValues = [
                    payload.title,
                    payload.date,
                    payload.startTime,
                    payload.duration
                ];
                db.exec({
                    sql: SQL_STATEMENTS.INSERT_SCHEDULE,
                    bind: scheduleValues,
                });
                const lastId = db.selectValue(SQL_STATEMENTS.SELECT_LAST_ROW_ID);
                data = {
                    id: lastId,
                    ...payload,
                };
                break;
            }

            case 'DELETE_SCHEDULE': {
                db.exec({
                    sql: SQL_STATEMENTS.DELETE_RECORD,
                    bind: [payload.id],
                });
                data = {
                    id: payload.id,
                    deleted: true,
                };
                break;
            }

            case 'RESET_DATABASE': {
                db.exec(SQL_STATEMENTS.DROP_RECORD_TABLE);
                db.exec(SQL_STATEMENTS.DROP_SCHEDULE_TABLE);
                db.exec(SQL_STATEMENTS.CREATE_RECORD_TABLE);
                db.exec(SQL_STATEMENTS.CREATE_SCHEDULE_TABLE);
                data = { reset: true };
                break;
            }

            default: {
                throw new Error(`Unknown action: ${action}`);
            }
        }

        // Send standardized success response back to main thread
        self.postMessage({
            requestId,  // Echo back the requestId so caller knows which request this is
            success: true,
            data
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Worker error:', err);

            // Send standardized error response
            self.postMessage({
                requestId,
                success: false,
                error: err.message,
            });
        }
        else {
            console.error('Unexpected error:', err);

            // Send standardized error response
            self.postMessage({
                requestId,
                success: false,
                error: 'An unknown error occurred',
            });
        }
    }
};

// Initialize SQLite
sqlite3InitModule({
    print: console.log,
    printErr: console.error,
}).then((sqlite3) => {
    // Open/create database using OPFS (Origin Private File System)
    db = new sqlite3.oo1.OpfsDb('/' + DB_CONFIG.name + '.sqlite3');

    // Create our table if it doesn't exist
    db.exec(SQL_STATEMENTS.CREATE_RECORD_TABLE);
    db.exec(SQL_STATEMENTS.CREATE_SCHEDULE_TABLE);

    // Mark as initialized
    isInitialized = true;

    // Notify main thread we're ready
    self.postMessage({
        type: 'WORKER_READY',
        success: true
    });

    // Process any queued messages
    messageQueue.forEach(event => handleMessage(event));
    messageQueue = [];

}).catch((err) => {
    console.error('Failed to initialize SQLite:', err);
    // Notify main thread of error
    self.postMessage({
        type: 'WORKER_ERROR',
        success: false,
        error: err.message
    });
});