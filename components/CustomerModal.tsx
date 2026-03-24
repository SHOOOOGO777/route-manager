'use client';

import { useState, useEffect } from 'react';
import { Customer, DayOfWeek, AmPm, CarNumber } from '@/lib/types';

const DAY_OPTIONS: { value: DayOfWeek; label: string }[] = [
  { value: 1, label: '月' },
  { value: 2, label: '火' },
  { value: 3, label: '水' },
  { value: 4, label: '木' },
  { value: 5, label: '金' },
  { value: 6, label: '土' },
];

interface CustomerModalProps {
  customer?: Customer | null;
  suggestedCar?: CarNumber;
  onSave: (customer: Customer) => void;
  onClose: () => void;
  totalCustomers: number;
}

export default function CustomerModal({
  customer,
  suggestedCar,
  onSave,
  onClose,
  totalCustomers,
}: CustomerModalProps) {
  const [form, setForm] = useState<{
    name: string;
    address: string;
    area: string;
    days: DayOfWeek[];
    ampm: AmPm[];
    carNumber: CarNumber;
    boardingTime: string;
    order: number;
    note: string;
  }>({
    name: '',
    address: '',
    area: '',
    days: [],
    ampm: [],
    carNumber: suggestedCar || 1,
    boardingTime: '09:00',
    order: totalCustomers + 1,
    note: '',
  });

  useEffect(() => {
    if (customer) {
      setForm({
        name: customer.name,
        address: customer.address,
        area: customer.area,
        days: customer.days,
        ampm: customer.ampm,
        carNumber: customer.carNumber,
        boardingTime: customer.boardingTime,
        order: customer.order,
        note: customer.note,
      });
    }
  }, [customer]);

  const toggleDay = (day: DayOfWeek) => {
    setForm(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day],
    }));
  };

  const toggleAmpm = (ap: AmPm) => {
    setForm(prev => ({
      ...prev,
      ampm: prev.ampm.includes(ap)
        ? prev.ampm.filter(a => a !== ap)
        : [...prev.ampm, ap],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (form.days.length === 0) { alert('利用曜日を選択してください'); return; }
    if (form.ampm.length === 0) { alert('AM/PMを選択してください'); return; }

    const saved: Customer = {
      id: customer?.id || `cust-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      ...form,
    };
    onSave(saved);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800">
              {customer ? 'お客様を編集' : '新規お客様追加'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              名前 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="例: 田中 花子"
              required
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">住所</label>
            <input
              type="text"
              value={form.address}
              onChange={e => setForm(prev => ({ ...prev, address: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="例: 東京都渋谷区1-2-3"
            />
          </div>

          {/* Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">エリア</label>
            <input
              type="text"
              value={form.area}
              onChange={e => setForm(prev => ({ ...prev, area: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="例: 渋谷"
            />
          </div>

          {/* Days */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              利用曜日 <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2 flex-wrap">
              {DAY_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleDay(value)}
                  className={`w-10 h-10 rounded-full text-sm font-medium transition-colors ${
                    form.days.includes(value)
                      ? 'bg-sky-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* AM/PM */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              AM/PM <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-3">
              {(['AM', 'PM'] as AmPm[]).map(ap => (
                <button
                  key={ap}
                  type="button"
                  onClick={() => toggleAmpm(ap)}
                  className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                    form.ampm.includes(ap)
                      ? 'bg-sky-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {ap}
                </button>
              ))}
            </div>
          </div>

          {/* Car Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">車番号</label>
            <select
              value={form.carNumber}
              onChange={e => setForm(prev => ({ ...prev, carNumber: Number(e.target.value) as CarNumber }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            >
              {([1, 2, 3, 4, 5, 6] as CarNumber[]).map(n => (
                <option key={n} value={n}>{n}号車</option>
              ))}
            </select>
            {suggestedCar && !customer && (
              <p className="text-xs text-sky-600 mt-1">
                提案: {suggestedCar}号車が最も空いています
              </p>
            )}
          </div>

          {/* Boarding Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">乗車時間</label>
            <input
              type="time"
              value={form.boardingTime}
              onChange={e => setForm(prev => ({ ...prev, boardingTime: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* Order */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">乗車順</label>
            <input
              type="number"
              value={form.order}
              onChange={e => setForm(prev => ({ ...prev, order: Number(e.target.value) }))}
              min={1}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">メモ</label>
            <textarea
              value={form.note}
              onChange={e => setForm(prev => ({ ...prev, note: e.target.value }))}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
              placeholder="備考・特記事項"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 rounded-xl transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="flex-1 bg-sky-500 hover:bg-sky-600 text-white font-medium py-3 rounded-xl transition-colors"
            >
              {customer ? '更新する' : '追加する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
