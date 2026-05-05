import { useState } from 'react';
import type { AppData, CategoryBudget } from '../types';

interface Props {
  data: AppData;
  onUpdate: (data: AppData) => void;
}

export default function Settings({ data, onUpdate }: Props) {
  const [newCatName, setNewCatName] = useState('');
  const [newCatBudget, setNewCatBudget] = useState('');

  const updateCategory = (idx: number, updates: Partial<CategoryBudget>) => {
    const cats = [...data.categories];
    cats[idx] = { ...cats[idx], ...updates };
    onUpdate({ ...data, categories: cats });
  };

  const removeCategory = (idx: number) => {
    const cats = data.categories.filter((_, i) => i !== idx);
    onUpdate({ ...data, categories: cats });
  };

  const addCategory = () => {
    if (!newCatName.trim()) return;
    const budget = newCatBudget.trim() ? parseFloat(newCatBudget) : null;
    onUpdate({
      ...data,
      categories: [...data.categories, { name: newCatName.trim(), budget }],
    });
    setNewCatName('');
    setNewCatBudget('');
  };

  return (
    <div className="settings-page">
      <section className="settings-section">
        <h3>General</h3>
        <div className="settings-field">
          <label>Starting Money</label>
          <input
            type="number"
            value={data.startingMoney}
            onChange={e => onUpdate({ ...data, startingMoney: parseFloat(e.target.value) || 0 })}
            className="settings-input"
          />
        </div>
        <div className="settings-field">
          <label>Month</label>
          <input
            type="month"
            value={data.month}
            onChange={e => onUpdate({ ...data, month: e.target.value })}
            className="settings-input"
          />
        </div>
      </section>

      <section className="settings-section">
        <h3>Categories</h3>
        <table className="settings-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Budget</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.categories.map((cat, idx) => (
              <tr key={idx}>
                <td>
                  <input
                    type="text"
                    value={cat.name}
                    onChange={e => updateCategory(idx, { name: e.target.value })}
                    className="settings-input"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={cat.budget ?? ''}
                    onChange={e => {
                      const val = e.target.value.trim();
                      updateCategory(idx, { budget: val ? parseFloat(val) : null });
                    }}
                    className="settings-input"
                    placeholder="No budget"
                  />
                </td>
                <td>
                  <button className="delete-btn" onClick={() => removeCategory(idx)}>X</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="add-category-row">
          <input
            type="text"
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
            placeholder="Category name"
            className="settings-input"
          />
          <input
            type="number"
            value={newCatBudget}
            onChange={e => setNewCatBudget(e.target.value)}
            placeholder="Budget"
            className="settings-input"
          />
          <button className="btn-primary" onClick={addCategory}>Add</button>
        </div>
      </section>

      <section className="settings-section">
        <h3>Data</h3>
        <button className="btn-danger" onClick={() => {
          if (confirm('Clear all transactions? This cannot be undone.')) {
            onUpdate({ ...data, transactions: [] });
          }
        }}>
          Clear All Transactions
        </button>
      </section>
    </div>
  );
}
