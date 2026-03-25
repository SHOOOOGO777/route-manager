import { Customer, RouteMap, DayOfWeek, AmPm, CarNumber, TimeRecord } from './types';

const CUSTOMERS_KEY = 'route_manager_customers';
const ROUTES_KEY = 'route_manager_routes';
const TIME_RECORDS_KEY = 'route_manager_time_records';

export function getCustomers(): Customer[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(CUSTOMERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCustomers(customers: Customer[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
}

export function getRoutes(): RouteMap {
  if (typeof window === 'undefined') return {};
  try {
    const data = localStorage.getItem(ROUTES_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export function saveRoutes(routes: RouteMap): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ROUTES_KEY, JSON.stringify(routes));
}

export function getRouteKey(day: DayOfWeek, ampm: AmPm, car: CarNumber): string {
  return `${day}-${ampm}-${car}`;
}

// 日付ベースのルートキー: "YYYY-MM-DD-AM-1"
export function getDateRouteKey(date: string, ampm: AmPm, car: CarNumber): string {
  return `date-${date}-${ampm}-${car}`;
}

// 時刻記録の保存/読み込み
// Key: "date-YYYY-MM-DD-AM-1-customerId"
export function getTimeRecord(date: string, ampm: AmPm, car: CarNumber, customerId: string): TimeRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = `${TIME_RECORDS_KEY}-${date}-${ampm}-${car}-${customerId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveTimeRecord(date: string, ampm: AmPm, car: CarNumber, customerId: string, record: TimeRecord): void {
  if (typeof window === 'undefined') return;
  const key = `${TIME_RECORDS_KEY}-${date}-${ampm}-${car}-${customerId}`;
  localStorage.setItem(key, JSON.stringify(record));
}

export function getAllTimeRecordsForDay(date: string, ampm: AmPm, car: CarNumber): Record<string, TimeRecord> {
  if (typeof window === 'undefined') return {};
  const prefix = `${TIME_RECORDS_KEY}-${date}-${ampm}-${car}-`;
  const result: Record<string, TimeRecord> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix)) {
      const customerId = k.slice(prefix.length);
      try {
        const val = localStorage.getItem(k);
        if (val) result[customerId] = JSON.parse(val);
      } catch { /* skip */ }
    }
  }
  return result;
}
