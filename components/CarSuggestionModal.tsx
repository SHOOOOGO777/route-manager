'use client';

import { DayOfWeek, AmPm, CarNumber } from '@/lib/types';

interface CarCount {
  car: CarNumber;
  count: number;
}

interface CarSuggestionModalProps {
  day: DayOfWeek;
  ampm: AmPm;
  carCounts: CarCount[];
  onClose: () => void;
}

const CAR_COLORS = [
  'bg-sky-100 border-sky-300',
  'bg-emerald-100 border-emerald-300',
  'bg-amber-100 border-amber-300',
  'bg-violet-100 border-violet-300',
  'bg-rose-100 border-rose-300',
  'bg-orange-100 border-orange-300',
];

const DAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'];

export default function CarSuggestionModal({
  day,
  ampm,
  carCounts,
  onClose,
}: CarSuggestionModalProps) {
  const sorted = [...carCounts].sort((a, b) => a.count - b.count);
  const suggestedCar = sorted[0];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800">振替・配車提案</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {DAY_NAMES[day]}曜日 {ampm} の現在の配車状況
          </p>
        </div>

        <div className="p-6">
          {/* Suggestion */}
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-1">
              <svg className="w-5 h-5 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.347a3.001 3.001 0 01-.765.894l-.773.642a1 1 0 01-1.282 0l-.773-.642a3.001 3.001 0 01-.765-.894l-.347-.347z" />
              </svg>
              <span className="font-semibold text-sky-700">おすすめの配車</span>
            </div>
            <p className="text-sky-800">
              <span className="text-2xl font-bold">{suggestedCar.car}号車</span>
              <span className="ml-2 text-sm">（現在 {suggestedCar.count}名）が最も空いています</span>
            </p>
          </div>

          {/* Car count table */}
          <h3 className="text-sm font-semibold text-gray-600 mb-3">車両別乗客数</h3>
          <div className="grid grid-cols-3 gap-2">
            {carCounts.map(({ car, count }) => (
              <div
                key={car}
                className={`border rounded-xl p-3 text-center ${CAR_COLORS[car - 1]} ${
                  car === suggestedCar.car ? 'ring-2 ring-sky-400' : ''
                }`}
              >
                <div className="text-xs text-gray-500 mb-1">{car}号車</div>
                <div className="text-2xl font-bold text-gray-700">{count}</div>
                <div className="text-xs text-gray-500">名</div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 pt-0">
          <button
            onClick={onClose}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 rounded-xl transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
