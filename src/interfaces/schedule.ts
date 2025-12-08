import { SqlValue } from "@sqlite.org/sqlite-wasm";

export interface Schedule {
  title: string;
  date: string;
  startTme: string;
  duration: number;
}

export interface ScheduleSqlValue {
  title: SqlValue;
  date: SqlValue;
  startTme: SqlValue;
  duration: SqlValue;
}
