import { SqlValue } from "@sqlite.org/sqlite-wasm";
import { RecordingSqlValue } from "./recording";

export interface DbConfig {
    name:string;
    version: number;
};

export interface PostMessage {
    requestId: number;
    success: boolean;
    data: RecordingSqlValue[];
};

export interface PostError {
    requestId: number;
    success: boolean;
    data: string;
};

