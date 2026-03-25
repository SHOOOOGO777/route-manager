'use client';
import { Customer, DayOfWeek } from '@/lib/types';

const DAY_LABELS: Record<DayOfWeek, string> = {
  0: '日', 1: '月', 2: '火', 3: '水', 4: '木', 5: '金', 6: '土',
};

function MapButton({ address }: { address: string }) {
  if (!address) return <span className="text-gray-400">—</span>;
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-gray-600 truncate max-w-[160px]">{address}</span>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-0.5 text-xs text-sky-500 hover:text-sky-700 whitespace-nowrap shrink-0"
        title="Google マップで開く"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        地図
      </a>
    </div>
  );
}

interface CustomerListProps {
  customers: Customer[];
  onAdd: () => void;
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
}

export default function CustomerList({ customers, onAdd, onEdit, onDelete }: CustomerListProps) {
  const handleDelete = (customer: Customer) => {
    if (confirm(`「${customer.name}」を削除しますか？`)) {
      onDelete(customer.id);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-gray-800">お客様マスタ</h2>
          <p className="text-sm text-gray-500">全{customers.length}名</p>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-sm font-medium transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          新規追加
        </button>
      </div>

      {customers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <div className="text-gray-300 mb-3">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <p className="text-gray-500">お客様が登録されていません</p>
          <button onClick={onAdd} className="mt-4 text-sky-500 hover:text-sky-600 text-sm font-medium">
            最初のお客様を追加する →
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-gray-600 font-semibold">名前</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-semibold">住所</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-semibold">エリア</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-semibold">曜日</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-semibold">AM/PM</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-semibold">車番号</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-semibold">乗車時間</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-semibold">メモ</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer, i) => (
                  <tr
                    key={customer.id}
                    className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}
                  >
                    <td className="px-4 py-3 font-medium text-gray-800">{customer.name}</td>
                    <td className="px-4 py-3"><MapButton address={customer.address} /></td>
                    <td className="px-4 py-3 text-gray-600">{customer.area || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {customer.days.sort((a, b) => a - b).map(d => (
                          <span key={d} className="bg-sky-100 text-sky-700 px-1.5 py-0.5 rounded text-xs font-medium">
                            {DAY_LABELS[d]}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {customer.ampm.map(ap => (
                          <span key={ap} className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                            ap === 'AM' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'
                          }`}>{ap}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="font-medium text-gray-700">{customer.carNumber}号車</span></td>
                    <td className="px-4 py-3 text-gray-600">{customer.boardingTime}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[120px] truncate">{customer.note || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => onEdit(customer)} className="text-sky-500 hover:text-sky-700 transition-colors" title="編集">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button onClick={() => handleDelete(customer)} className="text-red-400 hover:text-red-600 transition-colors" title="削除">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-gray-100">
            {customers.map(customer => (
              <div key={customer.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800">{customer.name}</div>
                    <div className="text-sm text-gray-500 mt-0.5">
                      {customer.area && <span>{customer.area} · </span>}
                      {customer.carNumber}号車 · {customer.boardingTime}
                    </div>
                    {customer.address && (
                      <div className="mt-1">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(customer.address)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-sky-500 hover:text-sky-700"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {customer.address}
                        </a>
                      </div>
                    )}
                    <div className="flex gap-1 mt-1.5 flex-wrap">
                      {customer.days.sort((a, b) => a - b).map(d => (
                        <span key={d} className="bg-sky-100 text-sky-700 px-1.5 py-0.5 rounded text-xs font-medium">
                          {DAY_LABELS[d]}
                        </span>
                      ))}
                      {customer.ampm.map(ap => (
                        <span key={ap} className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                          ap === 'AM' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'
                        }`}>{ap}</span>
                      ))}
                    </div>
                    {customer.note && (
                      <div className="text-xs text-amber-600 mt-1">{customer.note}</div>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => onEdit(customer)} className="text-sky-500 hover:text-sky-700 p-1">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button onClick={() => handleDelete(customer)} className="text-red-400 hover:text-red-600 p-1">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
