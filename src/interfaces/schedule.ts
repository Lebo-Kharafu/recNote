import { SqlValue } from "@sqlite.org/sqlite-wasm";

export interface Schedule {
  id:number;
  title: string;
  date: string;
  startTme: string;
  duration: number;
}

export interface ScheduleSqlValue {
  id:SqlValue;
  title: SqlValue;
  date: SqlValue;
  startTme: SqlValue;
  duration: SqlValue;
}
