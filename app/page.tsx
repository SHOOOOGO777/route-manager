'use client';
import { useState } from 'react';
import { useData } from '@/hooks/useData';
import { Customer, DayOfWeek, AmPm } from '@/lib/types';
import CustomerModal from '@/components/CustomerModal';
import CarSuggestionModal from '@/components/CarSuggestionModal';
import RouteView from '@/components/RouteView';
import CustomerList from '@/components/CustomerList';

type Tab = 'routes' | 'customers';

export default function Home() {
  const [tab, setTab] = useState<Tab>('routes');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showSuggestionModal, setShowSuggestionModal] = useState(false);
  const [suggestionDay, setSuggestionDay] = useState<DayOfWeek>(1);
  const [suggestionAmpm, setSuggestionAmpm] = useState<AmPm>('AM');

  const {
    customers,
    initialized,
    addCustomer,
    editCustomer,
    deleteCustomer,
    getCustomersForRoute,
    reorderRoute,
    moveCustomerBetweenCars,
    suggestCar,
    saveCustomerTimeRecord,
    getCustomerTimeRecord,
  } = useData();

  const handleSaveCustomer = (customer: Customer) => {
    if (editingCustomer) {
      editCustomer(customer);
    } else {
      addCustomer(customer);
    }
    setShowCustomerModal(false);
    setEditingCustomer(null);
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setShowCustomerModal(true);
  };

  const handleShowSuggestion = (day: DayOfWeek, ampm: AmPm) => {
    setSuggestionDay(day);
    setSuggestionAmpm(ampm);
    setShowSuggestionModal(true);
  };

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-sky-500 text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <h1 className="text-lg font-bold">送迎ルート管理</h1>
          </div>
          <div className="flex items-center gap-1 bg-sky-600 rounded-full p-1">
            <button
              onClick={() => setTab('routes')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                tab === 'routes' ? 'bg-white text-sky-600' : 'text-white hover:bg-sky-500'
              }`}
            >
              ルート表示
            </button>
            <button
              onClick={() => setTab('customers')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                tab === 'customers' ? 'bg-white text-sky-600' : 'text-white hover:bg-sky-500'
              }`}
            >
              お客様管理
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {tab === 'routes' && (
          <RouteView
            customers={customers}
            getCustomersForRoute={getCustomersForRoute}
            reorderRoute={reorderRoute}
            moveCustomerBetweenCars={moveCustomerBetweenCars}
            onShowSuggestion={handleShowSuggestion}
            saveCustomerTimeRecord={saveCustomerTimeRecord}
            getCustomerTimeRecord={getCustomerTimeRecord}
          />
        )}
        {tab === 'customers' && (
          <CustomerList
            customers={customers}
            onAdd={() => { setEditingCustomer(null); setShowCustomerModal(true); }}
            onEdit={handleEdit}
            onDelete={deleteCustomer}
          />
        )}
      </main>

      {showCustomerModal && (
        <CustomerModal
          customer={editingCustomer}
          suggestedCar={undefined}
          onSave={handleSaveCustomer}
          onClose={() => { setShowCustomerModal(false); setEditingCustomer(null); }}
          totalCustomers={customers.length}
        />
      )}
      {showSuggestionModal && (
        <CarSuggestionModal
          day={suggestionDay}
          ampm={suggestionAmpm}
          carCounts={suggestCar(suggestionDay, suggestionAmpm)}
          onClose={() => setShowSuggestionModal(false)}
        />
      )}
    </div>
  );
}
