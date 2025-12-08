import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { SQL_STATEMENTS, CREATE_TABLE_SQL, ITEMS_TABLE, DB_CONFIG } from '../database/schema.js';


// Store database reference
let db = null;
let isInitialized = false;
let messageQueue = [];

// Set up message handler IMMEDIATELY
self.onmessage = (event) => {

    if (!isInitialized) {
        // console.log('Queueing message until SQLite is ready:', event.data);
        messageQueue.push(event);
        return;
    }

    // Process the message
    handleMessage(event);
};

// Process a message
function handleMessage(event) {
    const { requestId, action, payload } = event.data;

    try {
        let data = null;

        switch (action) {
            case 'ADD_ITEM':
                db.exec({
                    sql: SQL_STATEMENTS.INSERT_ITEM,
                    bind: [payload.text]
                });
                data = {
                    id: db.lastInsertRowid,
                    text: payload.text
                };
                break;

            case 'GET_ALL_ITEMS':
                const items = [];
                db.exec({
                    sql: SQL_STATEMENTS.SELECT_ALL,
                    rowMode: 'object',  // ← ADD THIS LINE
                    callback: (row) => {
                        items.push({
                            id: row.id,
                            text: row.text,
                            created_at: row.created_at,
                            completed: row.completed === 1
                        });
                    }
                });
                data = items;
                break;

            case 'DELETE_ITEM':
                db.exec({
                    sql: SQL_STATEMENTS.DELETE_ITEM,
                    bind: [payload.id]
                });
                data = {
                    deleted: true,
                    id: payload.id
                };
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

    } catch (error) {
        console.error('Worker error:', error);

        // Send standardized error response
        self.postMessage({
            requestId,
            success: false,
            error: error.message
        });
    }
};

// Initialize SQLite
sqlite3InitModule({
    print: console.log,
    printErr: console.error,
}).then((sqlite3) => {
    // console.log('SQLite initialized in worker');

    // Open/create database using OPFS (Origin Private File System)
    db = new sqlite3.oo1.OpfsDb('/' + DB_CONFIG.name + '.sqlite3');
    // console.log('Database opened:', db.filename);

    // Create our table if it doesn't exist
    db.exec(CREATE_TABLE_SQL);

    // Mark as initialized
    isInitialized = true;

    // Notify main thread we're ready
    self.postMessage({
        type: 'WORKER_READY',
        success: true
    });

    // Process any queued messages
    // console.log(`Processing ${messageQueue.length} queued messages`);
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