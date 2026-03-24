export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Sun, 1=Mon...6=Sat
export type AmPm = 'AM' | 'PM';
export type CarNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface Customer {
  id: string;
  name: string;
  address: string;
  area: string;
  days: DayOfWeek[];       // 利用曜日（複数可）
  ampm: AmPm[];            // AM/PM（複数可）
  carNumber: CarNumber;
  boardingTime: string;    // "HH:mm"
  order: number;           // 乗車順
  note: string;
}

export interface RouteEntry {
  customerId: string;
  order: number;
}

// Key: "day-ampm-car" e.g. "1-AM-1"
export type RouteMap = Record<string, RouteEntry[]>;
