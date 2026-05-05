import { useState } from 'react';
import type { Transaction, CategoryBudget } from '../types';

interface Props {
  transactions: Transaction[];
  categories: CategoryBudget[];
  onUpdate: (id: string, updates: Partial<Transaction>) => void;
  onDelete: (id: string) => void;
  onBulkUpdate: (transactions: Transaction[]) => void;
}

type SortKey = 'date' | 'amount' | 'category' | 'description';
type SortDir = 'asc' | 'desc';

export default function Transactions({ transactions, categories, onUpdate, onDelete }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filter, setFilter] = useState('');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sorted = [...transactions]
    .filter(t => {
      if (!filter) return true;
      const q = filter.toLowerCase();
      return t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.vendor.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'date': cmp = a.date.localeCompare(b.date); break;
        case 'amount': cmp = Math.abs(a.amount) - Math.abs(b.amount); break;
        case 'category': cmp = a.category.localeCompare(b.category); break;
        case 'description': cmp = a.description.localeCompare(b.description); break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const sortIndicator = (key: SortKey) => {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? ' ^' : ' v';
  };

  return (
    <div className="transactions-page">
      <div className="toolbar">
        <input
          type="text"
          placeholder="Search transactions..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="search-input"
        />
        <span className="txn-count">{sorted.length} transactions</span>
      </div>
      <div className="table-wrapper">
        <table className="txn-table">
          <thead>
            <tr>
              <th className="sortable" onClick={() => handleSort('date')}>Date{sortIndicator('date')}</th>
              <th className="sortable" onClick={() => handleSort('description')}>Description{sortIndicator('description')}</th>
              <th className="sortable" onClick={() => handleSort('category')}>Category{sortIndicator('category')}</th>
              <th>Vendor</th>
              <th className="sortable" onClick={() => handleSort('amount')}>Amount{sortIndicator('amount')}</th>
              <th>Account</th>
              <th>Split</th>
              <th>Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(t => (
              <tr key={t.id}>
                <td className="date-cell">{t.date}</td>
                <td className="desc-cell">{t.description}</td>
                <td>
                  <select
                    value={t.category}
                    onChange={e => onUpdate(t.id, { category: e.target.value })}
                    className="cat-select"
                  >
                    <option value="">--</option>
                    {categories.map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="text"
                    value={t.vendor}
                    onChange={e => onUpdate(t.id, { vendor: e.target.value })}
                    className="inline-input vendor-input"
                    placeholder="Vendor"
                  />
                </td>
                <td className={`amount-cell ${t.amount < 0 ? 'negative' : ''}`}>
                  {formatGBP(Math.abs(t.amount))}
                </td>
                <td className="account-cell">{t.account}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={t.splitwise}
                    onChange={e => onUpdate(t.id, { splitwise: e.target.checked })}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={t.notes}
                    onChange={e => onUpdate(t.id, { notes: e.target.value })}
                    className="inline-input notes-input"
                    placeholder="Notes"
                  />
                </td>
                <td>
                  <button className="delete-btn" onClick={() => onDelete(t.id)}>X</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 && (
          <div className="empty-state">No transactions yet. Import a CSV to get started.</div>
        )}
      </div>
    </div>
  );
}

function formatGBP(amount: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
}
