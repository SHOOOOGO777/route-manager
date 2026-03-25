export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Sun, 1=Mon...6=Sat
export type AmPm = 'AM' | 'PM';
export type CarNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface TimeRecord {
  scheduledPickup: string;
  actualPickup: string;
  dropoff: string;
}

export interface Customer {
  id: string;
  name: string;
  address: string;
  area: string;
  days: DayOfWeek[];
  ampm: AmPm[];
  carNumber: CarNumber;
  boardingTime: string;
  order: number;
  note: string;
}

export interface RouteEntry {
  customerId: string;
  order: number;
  timeRecord?: TimeRecord;
}

// Key: "day-ampm-car" e.g. "1-AM-1"
export type RouteMap = Record<string, RouteEntry[]>;

// Key: "YYYY-MM-DD-ampm-car" e.g. "2026-03-26-AM-1"
export type DateRouteMap = Record<string, RouteEntry[]>;
