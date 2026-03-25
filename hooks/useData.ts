'use client';
import { useState, useEffect, useCallback } from 'react';
import { Customer, RouteMap, DayOfWeek, AmPm, CarNumber, TimeRecord } from '@/lib/types';
import {
  getCustomers, saveCustomers, getRoutes, saveRoutes, getRouteKey,
  getTimeRecord, saveTimeRecord, getAllTimeRecordsForDay,
} from '@/lib/storage';
import { sampleCustomers } from '@/lib/sampleData';

export function useData() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [routes, setRoutes] = useState<RouteMap>({});
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const stored = getCustomers();
    if (stored.length === 0) {
      saveCustomers(sampleCustomers);
      setCustomers(sampleCustomers);
    } else {
      setCustomers(stored);
    }
    const storedRoutes = getRoutes();
    setRoutes(storedRoutes);
    setInitialized(true);
  }, []);

  const updateCustomers = useCallback((updated: Customer[]) => {
    setCustomers(updated);
    saveCustomers(updated);
  }, []);

  const updateRoutes = useCallback((updated: RouteMap) => {
    setRoutes(updated);
    saveRoutes(updated);
  }, []);

  const addCustomer = useCallback((customer: Customer) => {
    const updated = [...customers, customer];
    updateCustomers(updated);
  }, [customers, updateCustomers]);

  const editCustomer = useCallback((customer: Customer) => {
    const updated = customers.map(c => c.id === customer.id ? customer : c);
    updateCustomers(updated);
  }, [customers, updateCustomers]);

  const deleteCustomer = useCallback((id: string) => {
    const updated = customers.filter(c => c.id !== id);
    updateCustomers(updated);
    const updatedRoutes = { ...routes };
    for (const key in updatedRoutes) {
      updatedRoutes[key] = updatedRoutes[key].filter(e => e.customerId !== id);
    }
    updateRoutes(updatedRoutes);
  }, [customers, routes, updateCustomers, updateRoutes]);

  const getRouteEntries = useCallback((day: DayOfWeek, ampm: AmPm, car: CarNumber) => {
    const key = getRouteKey(day, ampm, car);
    return routes[key] || [];
  }, [routes]);

  const getCustomersForRoute = useCallback((day: DayOfWeek, ampm: AmPm, car: CarNumber): Customer[] => {
    const key = getRouteKey(day, ampm, car);
    const entries = routes[key] || [];

    const matchingCustomers = customers.filter(c =>
      c.days.includes(day) &&
      c.ampm.includes(ampm) &&
      c.carNumber === car
    );

    if (entries.length > 0) {
      const ordered: Customer[] = [];
      entries.forEach(entry => {
        const customer = customers.find(c => c.id === entry.customerId);
        if (customer) ordered.push(customer);
      });
      matchingCustomers.forEach(c => {
        if (!ordered.find(o => o.id === c.id)) ordered.push(c);
      });
      return ordered;
    }

    return matchingCustomers.sort((a, b) => a.order - b.order);
  }, [customers, routes]);

  const reorderRoute = useCallback((day: DayOfWeek, ampm: AmPm, car: CarNumber, orderedCustomerIds: string[]) => {
    const key = getRouteKey(day, ampm, car);
    const entries = orderedCustomerIds.map((customerId, index) => ({ customerId, order: index }));
    const updatedRoutes = { ...routes, [key]: entries };
    updateRoutes(updatedRoutes);
  }, [routes, updateRoutes]);

  const moveCustomerBetweenCars = useCallback((
    day: DayOfWeek, ampm: AmPm,
    fromCar: CarNumber, toCar: CarNumber,
    customerId: string, newOrder: number
  ) => {
    const fromKey = getRouteKey(day, ampm, fromCar);
    const toKey = getRouteKey(day, ampm, toCar);

    const fromEntries = (routes[fromKey] || []).filter(e => e.customerId !== customerId);
    const toEntries = [...(routes[toKey] || [])];
    toEntries.splice(newOrder, 0, { customerId, order: newOrder });
    const reindexedTo = toEntries.map((e, i) => ({ ...e, order: i }));

    const updatedRoutes = {
      ...routes,
      [fromKey]: fromEntries.map((e, i) => ({ ...e, order: i })),
      [toKey]: reindexedTo,
    };

    // carNumber を更新
    const updatedCustomers = customers.map(c =>
      c.id === customerId ? { ...c, carNumber: toCar } : c
    );
    updateCustomers(updatedCustomers);
    updateRoutes(updatedRoutes);
  }, [customers, routes, updateCustomers, updateRoutes]);

  const suggestCar = useCallback((day: DayOfWeek, ampm: AmPm): { car: CarNumber; count: number }[] => {
    const cars: CarNumber[] = [1, 2, 3, 4, 5, 6];
    return cars.map(car => {
      const count = customers.filter(c =>
        c.days.includes(day) && c.ampm.includes(ampm) && c.carNumber === car
      ).length;
      return { car, count };
    });
  }, [customers]);

  // 時刻記録
  const saveCustomerTimeRecord = useCallback((
    date: string, ampm: AmPm, car: CarNumber, customerId: string, record: TimeRecord
  ) => {
    saveTimeRecord(date, ampm, car, customerId, record);
  }, []);

  const getCustomerTimeRecord = useCallback((
    date: string, ampm: AmPm, car: CarNumber, customerId: string
  ): TimeRecord | null => {
    return getTimeRecord(date, ampm, car, customerId);
  }, []);

  const getTimeRecordsForDay = useCallback((
    date: string, ampm: AmPm, car: CarNumber
  ): Record<string, TimeRecord> => {
    return getAllTimeRecordsForDay(date, ampm, car);
  }, []);

  return {
    customers,
    routes,
    initialized,
    addCustomer,
    editCustomer,
    deleteCustomer,
    getRouteEntries,
    getCustomersForRoute,
    reorderRoute,
    moveCustomerBetweenCars,
    suggestCar,
    saveCustomerTimeRecord,
    getCustomerTimeRecord,
    getTimeRecordsForDay,
  };
}
