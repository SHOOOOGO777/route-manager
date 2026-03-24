'use client';

import { useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Customer, DayOfWeek, AmPm, CarNumber } from '@/lib/types';

const DAY_OPTIONS: { value: DayOfWeek; label: string }[] = [
  { value: 1, label: '月' },
  { value: 2, label: '火' },
  { value: 3, label: '水' },
  { value: 4, label: '木' },
  { value: 5, label: '金' },
  { value: 6, label: '土' },
];

const CAR_COLORS = [
  { bg: 'bg-sky-50', border: 'border-sky-200', header: 'bg-sky-500', badge: 'bg-sky-100 text-sky-700' },
  { bg: 'bg-emerald-50', border: 'border-emerald-200', header: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700' },
  { bg: 'bg-amber-50', border: 'border-amber-200', header: 'bg-amber-500', badge: 'bg-amber-100 text-amber-700' },
  { bg: 'bg-violet-50', border: 'border-violet-200', header: 'bg-violet-500', badge: 'bg-violet-100 text-violet-700' },
  { bg: 'bg-rose-50', border: 'border-rose-200', header: 'bg-rose-500', badge: 'bg-rose-100 text-rose-700' },
  { bg: 'bg-orange-50', border: 'border-orange-200', header: 'bg-orange-500', badge: 'bg-orange-100 text-orange-700' },
];

interface SortableCustomerCardProps {
  customer: Customer;
  car: CarNumber;
  index: number;
}

function SortableCustomerCard({ customer, car, index }: SortableCustomerCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: customer.id,
    data: { customer, car },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-lg border border-gray-200 p-2.5 shadow-sm cursor-grab active:cursor-grabbing select-none"
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start gap-2">
        <span className="text-xs text-gray-400 font-mono w-4 shrink-0 pt-0.5">{index + 1}</span>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm text-gray-800 truncate">{customer.name}</div>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="text-xs text-gray-500">{customer.boardingTime}</span>
            {customer.area && (
              <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full truncate max-w-[80px]">
                {customer.area}
              </span>
            )}
          </div>
          {customer.note && (
            <div className="text-xs text-amber-600 mt-0.5 truncate">{customer.note}</div>
          )}
        </div>
        <div className="text-gray-300 shrink-0">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function CustomerCardOverlay({ customer }: { customer: Customer }) {
  return (
    <div className="bg-white rounded-lg border border-sky-300 p-2.5 shadow-lg w-48 rotate-2">
      <div className="font-medium text-sm text-gray-800">{customer.name}</div>
      <div className="text-xs text-gray-500">{customer.boardingTime}</div>
    </div>
  );
}

interface RouteViewProps {
  customers: Customer[];
  getCustomersForRoute: (day: DayOfWeek, ampm: AmPm, car: CarNumber) => Customer[];
  reorderRoute: (day: DayOfWeek, ampm: AmPm, car: CarNumber, ids: string[]) => void;
  moveCustomerBetweenCars: (day: DayOfWeek, ampm: AmPm, fromCar: CarNumber, toCar: CarNumber, customerId: string, newOrder: number) => void;
  onShowSuggestion: (day: DayOfWeek, ampm: AmPm) => void;
}

export default function RouteView({
  customers,
  getCustomersForRoute,
  reorderRoute,
  moveCustomerBetweenCars,
  onShowSuggestion,
}: RouteViewProps) {
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(1);
  const [selectedAmpm, setSelectedAmpm] = useState<AmPm>('AM');
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [activeCar, setActiveCar] = useState<CarNumber | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  const getCarCustomers = useCallback(
    (car: CarNumber) => getCustomersForRoute(selectedDay, selectedAmpm, car),
    [getCustomersForRoute, selectedDay, selectedAmpm]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { data } = event.active;
    if (data.current) {
      setActiveCustomer(data.current.customer);
      setActiveCar(data.current.car);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCustomer(null);
    setActiveCar(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    const fromCar = active.data.current?.car as CarNumber;

    // Check if dropped on a car container
    const overCarMatch = overId.match(/^car-(\d+)$/);
    if (overCarMatch) {
      const toCar = Number(overCarMatch[1]) as CarNumber;
      if (fromCar !== toCar) {
        const toCustomers = getCarCustomers(toCar);
        moveCustomerBetweenCars(selectedDay, selectedAmpm, fromCar, toCar, activeId, toCustomers.length);
      }
      return;
    }

    // Dropped on another customer
    const overCustomer = customers.find(c => c.id === overId);
    if (!overCustomer) return;

    const toCar = over.data.current?.car as CarNumber;

    if (fromCar === toCar) {
      // Reorder within same car
      const carCustomers = getCarCustomers(fromCar);
      const oldIndex = carCustomers.findIndex(c => c.id === activeId);
      const newIndex = carCustomers.findIndex(c => c.id === overId);
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(carCustomers, oldIndex, newIndex);
        reorderRoute(selectedDay, selectedAmpm, fromCar, reordered.map(c => c.id));
      }
    } else {
      // Move between cars
      const toCustomers = getCarCustomers(toCar);
      const insertIndex = toCustomers.findIndex(c => c.id === overId);
      moveCustomerBetweenCars(selectedDay, selectedAmpm, fromCar, toCar, activeId, insertIndex >= 0 ? insertIndex : toCustomers.length);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Visual feedback handled by dnd-kit automatically
    void event;
  };

  const cars: CarNumber[] = [1, 2, 3, 4, 5, 6];

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          {DAY_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setSelectedDay(value)}
              className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                selectedDay === value
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          {(['AM', 'PM'] as AmPm[]).map(ap => (
            <button
              key={ap}
              onClick={() => setSelectedAmpm(ap)}
              className={`px-5 h-10 rounded-lg text-sm font-medium transition-colors ${
                selectedAmpm === ap
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {ap}
            </button>
          ))}
        </div>
        <button
          onClick={() => onShowSuggestion(selectedDay, selectedAmpm)}
          className="flex items-center gap-1.5 px-4 h-10 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-colors"
        >
          <svg className="w-4 h-4 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.347a3.001 3.001 0 01-.765.894l-.773.642a1 1 0 01-1.282 0l-.773-.642a3.001 3.001 0 01-.765-.894l-.347-.347z" />
          </svg>
          振替・配車提案
        </button>
      </div>

      {/* Car Columns */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {cars.map(car => {
            const color = CAR_COLORS[car - 1];
            const carCustomers = getCarCustomers(car);
            return (
              <div
                key={car}
                id={`car-${car}`}
                className={`rounded-xl border ${color.border} ${color.bg} flex flex-col min-h-[200px]`}
              >
                <div className={`${color.header} text-white px-3 py-2 rounded-t-xl flex items-center justify-between`}>
                  <span className="font-bold text-sm">{car}号車</span>
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">{carCustomers.length}名</span>
                </div>
                <div className="p-2 flex-1 flex flex-col gap-1.5">
                  <SortableContext
                    items={carCustomers.map(c => c.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {carCustomers.map((customer, index) => (
                      <SortableCustomerCard
                        key={customer.id}
                        customer={customer}
                        car={car}
                        index={index}
                      />
                    ))}
                  </SortableContext>
                  {carCustomers.length === 0 && (
                    <div className="flex-1 flex items-center justify-center text-gray-400 text-xs py-4">
                      利用者なし
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <DragOverlay>
          {activeCustomer ? <CustomerCardOverlay customer={activeCustomer} /> : null}
        </DragOverlay>
      </DndContext>

      <p className="text-xs text-gray-400 mt-4 text-center">
        カードをドラッグして順番や号車を変更できます
      </p>
    </div>
  );
}
