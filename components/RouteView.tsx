'use client';
import { useState, useCallback, useEffect } from 'react';
import {
  DndContext, DragEndEvent, DragOverEvent, DragStartEvent,
  PointerSensor, TouchSensor, useSensor, useSensors,
  closestCenter, DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext, useSortable, verticalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Customer, DayOfWeek, AmPm, CarNumber, TimeRecord } from '@/lib/types';

// ── 定数 ──────────────────────────────────────────────────
const DAY_OPTIONS: { value: DayOfWeek; label: string }[] = [
  { value: 1, label: '月' },
  { value: 2, label: '火' },
  { value: 3, label: '水' },
  { value: 4, label: '木' },
  { value: 5, label: '金' },
  { value: 6, label: '土' },
];

const CAR_COLORS = [
  { bg: 'bg-sky-50',     border: 'border-sky-200',     header: 'bg-sky-500',     badge: 'bg-sky-100 text-sky-700' },
  { bg: 'bg-emerald-50', border: 'border-emerald-200', header: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700' },
  { bg: 'bg-pink-50',    border: 'border-pink-200',    header: 'bg-pink-500',    badge: 'bg-pink-100 text-pink-700' },
  { bg: 'bg-violet-50',  border: 'border-violet-200',  header: 'bg-violet-500',  badge: 'bg-violet-100 text-violet-700' },
  { bg: 'bg-rose-50',    border: 'border-rose-200',    header: 'bg-rose-500',    badge: 'bg-rose-100 text-rose-700' },
  { bg: 'bg-orange-50',  border: 'border-orange-200',  header: 'bg-orange-500',  badge: 'bg-orange-100 text-orange-700' },
];

// 時刻の選択肢（5分刻み）
function buildTimeOptions(): string[] {
  const opts: string[] = [''];
  for (let h = 7; h <= 20; h++) {
    for (let m = 0; m < 60; m += 5) {
      opts.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);
    }
  }
  return opts;
}
const TIME_OPTIONS = buildTimeOptions();

// ── 時刻プルダウン ──────────────────────────────────────────
function TimeSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-[10px] text-gray-500 whitespace-nowrap w-14 shrink-0">{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="text-xs border border-gray-200 rounded px-1 py-0.5 bg-white w-20 focus:outline-none focus:ring-1 focus:ring-sky-400"
      >
        <option value="">--:--</option>
        {TIME_OPTIONS.filter(Boolean).map(t => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>
    </div>
  );
}

// ── 地図リンクボタン ────────────────────────────────────────
function MapLink({ address }: { address: string }) {
  if (!address) return null;
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-0.5 text-[10px] text-sky-500 hover:text-sky-700"
      title="Google マップで開く"
      onClick={e => e.stopPropagation()}
    >
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      地図
    </a>
  );
}

// ── 日付ユーティリティ ──────────────────────────────────────
function toDateStr(date: Date): string {
  return date.toISOString().slice(0, 10);
}
function getDateDayOfWeek(date: Date): DayOfWeek {
  return date.getDay() as DayOfWeek;
}
function formatDateLabel(date: Date): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return '今日';
  if (diff === 1) return '明日';
  if (diff === 2) return '明後日';
  return '';
}

// ── ソータブルカード ────────────────────────────────────────
interface SortableCustomerCardProps {
  customer: Customer;
  car: CarNumber;
  index: number;
  timeRecord: TimeRecord;
  onTimeChange: (field: keyof TimeRecord, value: string) => void;
}

function SortableCustomerCard({ customer, car, index, timeRecord, onTimeChange }: SortableCustomerCardProps) {
  const [expanded, setExpanded] = useState(false);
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
    <div ref={setNodeRef} style={style} className="bg-white rounded-lg border border-gray-200 shadow-sm select-none">
      {/* ドラッグ可能エリア */}
      <div
        className="p-2.5 cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <div className="flex items-start gap-2">
          <span className="text-xs text-gray-400 font-mono w-4 shrink-0 pt-0.5">{index + 1}</span>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-gray-800 truncate">{customer.name}</div>
            <div className="flex items-center gap-1 mt-0.5 flex-wrap">
              <span className="text-xs text-gray-500">{customer.boardingTime}</span>
              {customer.area && (
                <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full truncate max-w-[80px]">
                  {customer.area}
                </span>
              )}
              <MapLink address={customer.address} />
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

      {/* 時刻入力トグル（ドラッグ外） */}
      <div className="border-t border-gray-100">
        <button
          className="w-full text-[10px] text-gray-400 hover:text-gray-600 py-1 flex items-center justify-center gap-1"
          onClick={() => setExpanded(p => !p)}
          onPointerDown={e => e.stopPropagation()}
        >
          <svg className={`w-3 h-3 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          時刻記録
        </button>
        {expanded && (
          <div className="px-2.5 pb-2.5 space-y-1" onPointerDown={e => e.stopPropagation()}>
            <TimeSelect
              label="予定お迎え"
              value={timeRecord.scheduledPickup}
              onChange={v => onTimeChange('scheduledPickup', v)}
            />
            <TimeSelect
              label="実際お迎え"
              value={timeRecord.actualPickup}
              onChange={v => onTimeChange('actualPickup', v)}
            />
            <TimeSelect
              label="帰り送り"
              value={timeRecord.dropoff}
              onChange={v => onTimeChange('dropoff', v)}
            />
          </div>
        )}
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

// ── Props ──────────────────────────────────────────────────
interface RouteViewProps {
  customers: Customer[];
  getCustomersForRoute: (day: DayOfWeek, ampm: AmPm, car: CarNumber) => Customer[];
  reorderRoute: (day: DayOfWeek, ampm: AmPm, car: CarNumber, ids: string[]) => void;
  moveCustomerBetweenCars: (day: DayOfWeek, ampm: AmPm, fromCar: CarNumber, toCar: CarNumber, customerId: string, newOrder: number) => void;
  onShowSuggestion: (day: DayOfWeek, ampm: AmPm) => void;
  saveCustomerTimeRecord: (date: string, ampm: AmPm, car: CarNumber, customerId: string, record: TimeRecord) => void;
  getCustomerTimeRecord: (date: string, ampm: AmPm, car: CarNumber, customerId: string) => TimeRecord | null;
}

// ── メインコンポーネント ────────────────────────────────────
export default function RouteView({
  customers,
  getCustomersForRoute,
  reorderRoute,
  moveCustomerBetweenCars,
  onShowSuggestion,
  saveCustomerTimeRecord,
  getCustomerTimeRecord,
}: RouteViewProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 表示モード: 'weekday'（曜日） or 'date'（日付）
  const [viewMode, setViewMode] = useState<'weekday' | 'date'>('weekday');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(
    (today.getDay() === 0 ? 1 : today.getDay()) as DayOfWeek
  );
  // 日付モード: 今日/明日/明後日
  const [selectedDateOffset, setSelectedDateOffset] = useState<0 | 1 | 2>(0);
  const [selectedAmpm, setSelectedAmpm] = useState<AmPm>('AM');
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [activeCar, setActiveCar] = useState<CarNumber | null>(null);

  // 日付モードのとき、選択日付の曜日を自動セット
  const selectedDate = new Date(today);
  selectedDate.setDate(today.getDate() + selectedDateOffset);
  const effectiveDay: DayOfWeek = viewMode === 'date' ? getDateDayOfWeek(selectedDate) : selectedDay;
  const selectedDateStr = toDateStr(selectedDate);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  const getCarCustomers = useCallback(
    (car: CarNumber) => getCustomersForRoute(effectiveDay, selectedAmpm, car),
    [getCustomersForRoute, effectiveDay, selectedAmpm]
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

    // 号車コンテナへのドロップ
    const overCarMatch = overId.match(/^car-(\d+)$/);
    if (overCarMatch) {
      const toCar = Number(overCarMatch[1]) as CarNumber;
      if (fromCar !== toCar) {
        const toCustomers = getCarCustomers(toCar);
        moveCustomerBetweenCars(effectiveDay, selectedAmpm, fromCar, toCar, activeId, toCustomers.length);
      }
      return;
    }

    // 別カードへのドロップ
    const toCar = over.data.current?.car as CarNumber;
    if (!toCar) return;

    if (fromCar === toCar) {
      // 同号車内の並び替え
      const carCustomers = getCarCustomers(fromCar);
      const oldIndex = carCustomers.findIndex(c => c.id === activeId);
      const newIndex = carCustomers.findIndex(c => c.id === overId);
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(carCustomers, oldIndex, newIndex);
        reorderRoute(effectiveDay, selectedAmpm, fromCar, reordered.map(c => c.id));
      }
    } else {
      // 号車間の移動
      const toCustomers = getCarCustomers(toCar);
      const insertIndex = toCustomers.findIndex(c => c.id === overId);
      moveCustomerBetweenCars(
        effectiveDay, selectedAmpm, fromCar, toCar, activeId,
        insertIndex >= 0 ? insertIndex : toCustomers.length
      );
    }
  };

  const handleDragOver = (event: DragOverEvent) => { void event; };

  const cars: CarNumber[] = [1, 2, 3, 4, 5, 6];

  // 日曜を選択した場合の表示（利用者0表示）
  const isSunday = effectiveDay === 0;

  return (
    <div>
      {/* ── コントロールエリア ── */}
      <div className="flex flex-wrap items-center gap-3 mb-6">

        {/* 表示モード切替 */}
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          <button
            onClick={() => setViewMode('weekday')}
            className={`px-4 h-10 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'weekday' ? 'bg-sky-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            曜日
          </button>
          <button
            onClick={() => setViewMode('date')}
            className={`px-4 h-10 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'date' ? 'bg-sky-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            日付
          </button>
        </div>

        {/* 曜日モード */}
        {viewMode === 'weekday' && (
          <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
            {DAY_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setSelectedDay(value)}
                className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                  selectedDay === value ? 'bg-sky-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* 日付モード */}
        {viewMode === 'date' && (
          <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
            {([0, 1, 2] as const).map(offset => {
              const d = new Date(today);
              d.setDate(today.getDate() + offset);
              const dayLabel = DAY_OPTIONS.find(o => o.value === d.getDay())?.label ?? '日';
              return (
                <button
                  key={offset}
                  onClick={() => setSelectedDateOffset(offset)}
                  className={`px-3 h-10 rounded-lg text-sm font-medium transition-colors ${
                    selectedDateOffset === offset ? 'bg-sky-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <div className="leading-none">{formatDateLabel(d)}</div>
                  <div className="text-[10px] opacity-80">({dayLabel})</div>
                </button>
              );
            })}
          </div>
        )}

        {/* AM/PM */}
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          {(['AM', 'PM'] as AmPm[]).map(ap => (
            <button
              key={ap}
              onClick={() => setSelectedAmpm(ap)}
              className={`px-5 h-10 rounded-lg text-sm font-medium transition-colors ${
                selectedAmpm === ap ? 'bg-sky-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {ap}
            </button>
          ))}
        </div>

        {/* 振替提案 */}
        <button
          onClick={() => onShowSuggestion(effectiveDay, selectedAmpm)}
          className="flex items-center gap-1.5 px-4 h-10 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-colors"
        >
          <svg className="w-4 h-4 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.347a3.001 3.001 0 01-.765.894l-.773.642a1 1 0 01-1.282 0l-.773-.642a3.001 3.001 0 01-.765-.894l-.347-.347z" />
          </svg>
          振替・配車提案
        </button>
      </div>

      {/* 日曜警告 */}
      {isSunday && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
          日曜日は通常お休みです。利用者は表示されません。
        </div>
      )}

      {/* ── 号車グリッド ── */}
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
                    id={`sortable-${car}`}
                    items={carCustomers.map(c => c.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {carCustomers.map((customer, index) => {
                      const tr = getCustomerTimeRecord(selectedDateStr, selectedAmpm, car, customer.id) ?? {
                        scheduledPickup: customer.boardingTime,
                        actualPickup: '',
                        dropoff: '',
                      };
                      return (
                        <SortableCustomerCard
                          key={customer.id}
                          customer={customer}
                          car={car}
                          index={index}
                          timeRecord={tr}
                          onTimeChange={(field, value) => {
                            const updated = { ...tr, [field]: value };
                            saveCustomerTimeRecord(selectedDateStr, selectedAmpm, car, customer.id, updated);
                          }}
                        />
                      );
                    })}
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
