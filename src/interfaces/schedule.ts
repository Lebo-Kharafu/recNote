import { SqlValue } from "@sqlite.org/sqlite-wasm";

export interface Schedule {
  id:number;
  title: string;
  date: string;
  startTime: string;
  duration: number;
}

export interface ScheduleSqlValue {
  id:SqlValue;
  title: SqlValue;
  date: SqlValue;
  startTime: SqlValue;
  duration: SqlValue;
}
