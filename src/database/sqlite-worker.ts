import sqlite3InitModule, { OpfsDatabase } from '@sqlite.org/sqlite-wasm';
import { SQL_STATEMENTS, DB_CONFIG, CREATE_RECORD_TABLE_SQL, CREATE_SCHEDULE_TABLE_SQL } from './schema.js';
import { RecordingSqlValue } from '@/interfaces/recording';

// Store database reference
let db: OpfsDatabase;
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
        let data: RecordingSqlValue[] | null = [];

        switch (action) {

            case 'GET_ALL_RECORDS':
                let recordings: RecordingSqlValue[] = [];
                db.exec({
                    sql: SQL_STATEMENTS.SELECT_ALL_RECORDINGS,
                    rowMode: 'object',
                    callback: (row) => {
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

            case 'GET_RECORD':
                break;

            case 'ADD_RECORD':
                break;

            case 'DELETE_RECORD':
                break;

            case 'GET_ALL_SCHEDULES':
                break;

            case 'GET_SCHEDULE':
                break;

            case 'ADD_SCHEDULE':
                break;

            case 'DELETE_SCHEDULE':
                break;

            case 'RESET_DATABASE':
                break;

            default:
                throw new Error(`Unknown action: ${action}`);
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
    db.exec(CREATE_RECORD_TABLE_SQL);
    db.exec(CREATE_SCHEDULE_TABLE_SQL);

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