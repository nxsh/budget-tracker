import { useState, useRef } from 'react';
import type { DragEvent } from 'react';
import type { Transaction, CategoryBudget, Account } from '../types';

interface Props {
  categories: CategoryBudget[];
  onImport: (transactions: Transaction[]) => void;
  generateId: () => string;
}

interface PreviewRow {
  date: string;
  description: string;
  amount: number;
  balance?: number;
  category: string;
  vendor: string;
}

export default function Import({ categories, onImport, generateId }: Props) {
  const [preview, setPreview] = useState<PreviewRow[]>([]);
  const [account, setAccount] = useState<Account>('First Direct');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) return;

    const header = lines[0].toLowerCase();
    const hasCategory = header.includes('category');
    const hasBalance = header.includes('balance');

    const rows: PreviewRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]);
      if (cols.length < 3) continue;

      if (hasCategory) {
        // Converted format: Date, Description, Category, Vendor, Amount, Account, Splitwise, Notes
        rows.push({
          date: normalizeDate(cols[0]),
          description: cols[1] || '',
          category: cols[2] || '',
          vendor: cols[3] || '',
          amount: parseFloat(cols[4]) || 0,
        });
      } else if (hasBalance) {
        // Raw bank format: Date, Description, Amount, Balance
        rows.push({
          date: normalizeDate(cols[0]),
          description: cols[1] || '',
          amount: parseFloat(cols[2]) || 0,
          balance: parseFloat(cols[3]) || 0,
          category: '',
          vendor: '',
        });
      } else {
        // Assume: Date, Description, Amount
        rows.push({
          date: normalizeDate(cols[0]),
          description: cols[1] || '',
          amount: parseFloat(cols[2]) || 0,
          category: '',
          vendor: '',
        });
      }
    }

    setPreview(rows);
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleImport = () => {
    const txns: Transaction[] = preview.map(row => ({
      id: generateId(),
      date: row.date,
      description: row.description,
      category: row.category,
      vendor: row.vendor,
      amount: row.amount,
      account,
      splitwise: false,
      notes: '',
    }));
    onImport(txns);
    setPreview([]);
  };

  const updateRow = (idx: number, updates: Partial<PreviewRow>) => {
    setPreview(prev => prev.map((r, i) => i === idx ? { ...r, ...updates } : r));
  };

  const removeRow = (idx: number) => {
    setPreview(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="import-page">
      <div className="import-controls">
        <div className="account-select">
          <label>Account:</label>
          <select value={account} onChange={e => setAccount(e.target.value as Account)}>
            <option value="First Direct">First Direct</option>
            <option value="Starling">Starling</option>
          </select>
        </div>
      </div>

      <div
        className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
      >
        <p>Drop a CSV file here or click to browse</p>
        <p className="hint">Supports raw bank format (Date, Description, Amount, Balance) or converted format with Category/Vendor columns</p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>

      {preview.length > 0 && (
        <>
          <div className="preview-header">
            <h3>Preview ({preview.length} rows)</h3>
            <div className="preview-actions">
              <button className="btn-secondary" onClick={() => setPreview([])}>Clear</button>
              <button className="btn-primary" onClick={handleImport}>Import All</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="txn-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Category</th>
                  <th>Vendor</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {preview.map((row, idx) => (
                  <tr key={idx}>
                    <td>{row.date}</td>
                    <td className="desc-cell">{row.description}</td>
                    <td className={`amount-cell ${row.amount < 0 ? 'negative' : ''}`}>
                      {formatGBP(Math.abs(row.amount))}
                    </td>
                    <td>
                      <select
                        value={row.category}
                        onChange={e => updateRow(idx, { category: e.target.value })}
                        className="cat-select"
                      >
                        <option value="">-- Assign --</option>
                        {categories.map(c => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="text"
                        value={row.vendor}
                        onChange={e => updateRow(idx, { vendor: e.target.value })}
                        className="inline-input vendor-input"
                        placeholder="Vendor"
                      />
                    </td>
                    <td>
                      <button className="delete-btn" onClick={() => removeRow(idx)}>X</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeDate(raw: string): string {
  // Try DD/MM/YYYY -> YYYY-MM-DD
  const parts = raw.split('/');
  if (parts.length === 3) {
    const [d, m, y] = parts;
    return `${y.length === 2 ? '20' + y : y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return raw;
}

function formatGBP(amount: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
}
