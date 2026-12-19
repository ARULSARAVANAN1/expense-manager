import { useState } from "react";
import { formatCurrency, toDateKey } from "../utils.ts/finance";
import type { Expense, ExpenseCategory } from "../types/expense";

interface Props {
  month: string;
  expenses: Expense[];
  category?: ExpenseCategory;
  onSelect: (month: string) => void;
}

export function SpendingProfile({ month, expenses, category, onSelect }: Props) {
  const [year, number] = month.split("-").map(Number);
  const [active, setActive] = useState<number>();
  const history = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(year, number - 6 + i, 1);
    return {
      key: toDateKey(date).slice(0, 7),
      label: date.toLocaleString("en-IN", { month: "short" }),
      total: 0,
      highlighted: 0,
    };
  });
  const byMonth = new Map(history.map(item => [item.key, item]));
  for (const item of expenses) {
    const entry = byMonth.get(item.date.slice(0, 7));
    if (!entry) continue;
    entry.total += item.amount;
    if (item.categoryId === category?.id) entry.highlighted += item.amount;
  }
  const max = Math.max(1, ...history.map(entry => entry.total));
  const current = history[active ?? 5];
  return <article className="trend-panel">
    <h3>Spending trend</h3>
    <p>Six months through {history[5].label} {year}</p>
    <div className="trend-plot">
      <div className="trend-key">
        {category && <span>{category.name}</span>}
        <span>{category ? "Other spending" : "Expenses"}</span>
      </div>
      <output>{current.label} · {formatCurrency(current.total)}{category && active !== undefined && <small> {category.name} {formatCurrency(current.highlighted)}</small>}</output>
      <div className="month-bars" onMouseLeave={() => setActive(undefined)} onBlur={() => setActive(undefined)}>
        {history.map(({ key, label, total, highlighted }, index) =>
          <button key={key} type="button" aria-label={`Show ${key}, ${formatCurrency(total)} spent`}
            aria-pressed={key === month} onClick={() => onSelect(key)}
            onFocus={() => setActive(index)} onMouseEnter={() => setActive(index)}>
            <i style={{height: total/max*100+"%", animationDelay: index*55+"ms"}}>
              <em style={{height: total ? highlighted/total*100+"%" : 0}} />
            </i>
            <span>{label}</span>
          </button>)}
      </div>
    </div>
  </article>;
}
