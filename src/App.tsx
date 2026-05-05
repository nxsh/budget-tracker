import { useState, useEffect, useCallback } from 'react';
import type { AppData, Transaction } from './types';
import { loadData, saveData, generateId, exportTransactionsCSV } from './store';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Import from './components/Import';
import Splitwise from './components/Splitwise';
import Settings from './components/Settings';
import './App.css';

type Tab = 'dashboard' | 'transactions' | 'import' | 'splitwise' | 'settings';

function App() {
  const [data, setData] = useState<AppData>(loadData);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  useEffect(() => {
    saveData(data);
  }, [data]);

  const updateTransactions = useCallback((transactions: Transaction[]) => {
    setData(prev => ({ ...prev, transactions }));
  }, []);

  const addTransactions = useCallback((newTxns: Transaction[]) => {
    setData(prev => ({
      ...prev,
      transactions: [...prev.transactions, ...newTxns],
    }));
  }, []);

  const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.map(t => t.id === id ? { ...t, ...updates } : t),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id),
    }));
  }, []);

  const handleExport = () => {
    const csv = exportTransactionsCSV(data.transactions);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget-${data.month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Budget Tracker</h1>
        <span className="month-label">{data.month}</span>
        <button className="export-btn" onClick={handleExport}>Export CSV</button>
      </header>
      <nav className="tab-bar">
        {(['dashboard', 'transactions', 'import', 'splitwise', 'settings'] as Tab[]).map(tab => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>
      <main className="tab-content">
        {activeTab === 'dashboard' && (
          <Dashboard data={data} />
        )}
        {activeTab === 'transactions' && (
          <Transactions
            transactions={data.transactions}
            categories={data.categories}
            onUpdate={updateTransaction}
            onDelete={deleteTransaction}
            onBulkUpdate={updateTransactions}
          />
        )}
        {activeTab === 'import' && (
          <Import
            categories={data.categories}
            onImport={addTransactions}
            generateId={generateId}
          />
        )}
        {activeTab === 'splitwise' && (
          <Splitwise
            transactions={data.transactions}
            onUpdate={updateTransaction}
          />
        )}
        {activeTab === 'settings' && (
          <Settings
            data={data}
            onUpdate={setData}
          />
        )}
      </main>
    </div>
  );
}

export default App;
