import type { Transaction } from '../types';

interface Props {
  transactions: Transaction[];
  onUpdate: (id: string, updates: Partial<Transaction>) => void;
}

export default function Splitwise({ transactions, onUpdate }: Props) {
  const splitTxns = transactions.filter(t => t.splitwise);

  const totalAmount = splitTxns.reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const totalOwed = totalAmount / 2;
  const totalOnApp = splitTxns
    .filter(t => t.onSplitwiseApp)
    .reduce((sum, t) => sum + Math.abs(t.amount) / 2, 0);
  const totalDirect = splitTxns
    .filter(t => t.directSplit)
    .reduce((sum, t) => sum + Math.abs(t.amount) / 2, 0);
  const outstanding = totalOwed - totalOnApp - totalDirect;

  return (
    <div className="splitwise-page">
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Total Split Amount</div>
          <div className="stat-value">{formatGBP(totalAmount)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Owed</div>
          <div className="stat-value">{formatGBP(totalOwed)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">On App</div>
          <div className="stat-value positive">{formatGBP(totalOnApp)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Direct Split</div>
          <div className="stat-value positive">{formatGBP(totalDirect)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Outstanding</div>
          <div className={`stat-value ${outstanding > 0 ? 'negative' : 'positive'}`}>
            {formatGBP(outstanding)}
          </div>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="txn-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Total</th>
              <th>Your Half</th>
              <th>On App?</th>
              <th>Direct?</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {splitTxns.map(t => (
              <tr key={t.id}>
                <td className="date-cell">{t.date}</td>
                <td className="desc-cell">{t.description}</td>
                <td>{t.category}</td>
                <td className="amount-cell">{formatGBP(Math.abs(t.amount))}</td>
                <td className="amount-cell">{formatGBP(Math.abs(t.amount) / 2)}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={t.onSplitwiseApp ?? false}
                    onChange={e => onUpdate(t.id, { onSplitwiseApp: e.target.checked })}
                  />
                </td>
                <td>
                  <input
                    type="checkbox"
                    checked={t.directSplit ?? false}
                    onChange={e => onUpdate(t.id, { directSplit: e.target.checked })}
                  />
                </td>
                <td>{t.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {splitTxns.length === 0 && (
          <div className="empty-state">No splitwise transactions. Mark transactions as split in the Transactions tab.</div>
        )}
      </div>
    </div>
  );
}

function formatGBP(amount: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
}
