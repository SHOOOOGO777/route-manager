import { Customer, RouteMap, DayOfWeek, AmPm, CarNumber } from './types';

const CUSTOMERS_KEY = 'route_manager_customers';
const ROUTES_KEY = 'route_manager_routes';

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
