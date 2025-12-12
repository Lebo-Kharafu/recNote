import { SqlValue } from "@sqlite.org/sqlite-wasm";

export interface Recording {
  id: number;
  title: string;
  path: string;
  cover: Uint8Array | Blob | null;
  audio: Uint8Array | Blob | null; 
  date: string;
  duration: number;
  liveTranscription: string;
  postTranscription: string;
  notes: string;
}

export interface RecordingSqlValue {
  id: SqlValue;
  title: SqlValue;
  path: SqlValue;
  cover: SqlValue;
  audio: SqlValue; 
  date: SqlValue;
  duration: SqlValue;
  liveTranscription: SqlValue;
  postTranscription: SqlValue;
  notes: SqlValue;
}
