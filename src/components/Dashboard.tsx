import type { AppData } from '../types';
import { EXCLUDED_FROM_DISCRETIONARY } from '../types';

interface Props {
  data: AppData;
}

export default function Dashboard({ data }: Props) {
  const { transactions, categories, startingMoney } = data;

  const totalSpent = transactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const remaining = startingMoney - totalSpent;

  const discretionarySpent = transactions
    .filter(t => !EXCLUDED_FROM_DISCRETIONARY.includes(t.category))
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const discretionaryBudget = categories
    .filter(c => !EXCLUDED_FROM_DISCRETIONARY.includes(c.name) && c.budget !== null)
    .reduce((sum, c) => sum + (c.budget ?? 0), 0);

  const totalOwed = transactions
    .filter(t => t.splitwise)
    .reduce((sum, t) => sum + Math.abs(t.amount) / 2, 0);

  return (
    <div className="dashboard">
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Starting Money</div>
          <div className="stat-value">{formatGBP(startingMoney)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Money Out</div>
          <div className="stat-value negative">{formatGBP(totalSpent)}</div>
        </div>
        <div className="stat-card">
          <div className={`stat-value ${remaining >= 0 ? 'positive' : 'negative'}`}>
            <div className="stat-label">Remaining</div>
            {formatGBP(remaining)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Discretionary Spent</div>
          <div className={`stat-value ${discretionarySpent <= discretionaryBudget ? 'positive' : 'negative'}`}>
            {formatGBP(discretionarySpent)} / {formatGBP(discretionaryBudget)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Owed (Splitwise)</div>
          <div className="stat-value">{formatGBP(totalOwed)}</div>
        </div>
      </div>

      <table className="budget-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Budget</th>
            <th>Actual</th>
            <th>Difference</th>
            <th>First Direct</th>
            <th>Starling</th>
            <th>Owed</th>
            <th>Progress</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(cat => {
            const actual = transactions
              .filter(t => t.category === cat.name)
              .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            const fd = transactions
              .filter(t => t.category === cat.name && t.account === 'First Direct')
              .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            const starling = transactions
              .filter(t => t.category === cat.name && t.account === 'Starling')
              .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            const owed = transactions
              .filter(t => t.category === cat.name && t.splitwise)
              .reduce((sum, t) => sum + Math.abs(t.amount) / 2, 0);

            const budget = cat.budget ?? 0;
            const diff = budget - actual;
            const pct = budget > 0 ? Math.min((actual / budget) * 100, 100) : 0;
            const over = budget > 0 && actual > budget;

            return (
              <tr key={cat.name}>
                <td>{cat.name}</td>
                <td>{cat.budget !== null ? formatGBP(cat.budget) : '-'}</td>
                <td>{formatGBP(actual)}</td>
                <td className={diff >= 0 ? 'positive' : 'negative'}>
                  {cat.budget !== null ? formatGBP(diff) : '-'}
                </td>
                <td>{fd > 0 ? formatGBP(fd) : '-'}</td>
                <td>{starling > 0 ? formatGBP(starling) : '-'}</td>
                <td>{owed > 0 ? formatGBP(owed) : '-'}</td>
                <td>
                  {cat.budget !== null && cat.budget > 0 && (
                    <div className="progress-bar-container">
                      <div
                        className={`progress-bar-fill ${over ? 'over' : 'under'}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                      <span className="progress-label">{Math.round(pct)}%</span>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="total-row">
            <td>Total</td>
            <td>{formatGBP(categories.reduce((s, c) => s + (c.budget ?? 0), 0))}</td>
            <td>{formatGBP(totalSpent)}</td>
            <td className={remaining >= 0 ? 'positive' : 'negative'}>
              {formatGBP(categories.reduce((s, c) => s + (c.budget ?? 0), 0) - totalSpent)}
            </td>
            <td>{formatGBP(transactions.filter(t => t.account === 'First Direct').reduce((s, t) => s + Math.abs(t.amount), 0))}</td>
            <td>{formatGBP(transactions.filter(t => t.account === 'Starling').reduce((s, t) => s + Math.abs(t.amount), 0))}</td>
            <td>{formatGBP(totalOwed)}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function formatGBP(amount: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
}
