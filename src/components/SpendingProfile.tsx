import { useState } from "react";
import { Link } from "react-router-dom";
import { formatCurrency, toDateKey } from "../utils.ts/finance";
import type { Expense } from "../types/expense";
import Icon from "./Icon";

interface Props {
  month: string;
  expenses: Expense[];
  limit: number;
  onSelect: (date: string) => void;
}

export function SpendingProfile({month, expenses, limit, onSelect}: Props) {
  const [year, number] = month.split("-").map(Number);
  const [active, setActive] = useState<number>();
  const totals = new Map<string, number>();
  const daily = Array<number>(new Date(year, number, 0).getDate()).fill(0);
  for (const item of expenses) {
    const key = item.date.slice(0, 7);
    totals.set(key, (totals.get(key) ?? 0) + item.amount);
    if (key === month) daily[Number(item.date.slice(8,10)) - 1] += item.amount;
  }
  const history = Array.from({length: 6}, (_, i) => {
    const date = new Date(year, number - 6 + i, 1);
    return { label: date.toLocaleString("en-IN", {month:"short"}), amount: totals.get(toDateKey(date).slice(0,7)) ?? 0 };
  });
  const max = Math.max(1, ...history.map(m => m.amount));
  const total = totals.get(month) ?? 0;
  const peak = Math.max(1, ...daily);
  const day = active ?? daily.indexOf(Math.max(...daily));
  const dateKey = (i: number) => month + "-" + String(i+1).padStart(2, "0");
  return <>
    <article className="pulse">
      <div className="line-title"><h3>Daily spending</h3><Link to="/app/reports">Reports <Icon name="next" size={13}/></Link></div>
      <div className="day-detail" aria-live="polite">{total ? <>{active === undefined ? "Peak · " : ""}{day+1} {history[5].label} <b>{formatCurrency(daily[day])}</b></> : "Add an expense to see your daily pattern."}</div>
      <div className="daily-bars" onMouseLeave={()=>setActive(undefined)} onBlur={()=>setActive(undefined)}>
        {daily.map((amount,i) => <button key={i} type="button" disabled={!amount}
          aria-label={`View expenses on ${dateKey(i)}, ${formatCurrency(amount)}`}
          onClick={()=>onSelect(dateKey(i))} onFocus={()=>setActive(i)} onMouseEnter={()=>setActive(i)}
          className={day === i && amount ? "peak" : ""}>
          <i style={{height: Math.max(3, amount / peak * 100)+"%", animationDelay: i*12+"ms"}}/>
        </button>)}
      </div>
      <div className="day-axis" style={{gridTemplateColumns:`repeat(${daily.length}, 1fr)`}}>{[1,8,15,22,daily.length].map(d=><span key={d} style={{gridColumn:d}}>{d}</span>)}</div>
    </article>
    <Link className="budget-feature" to="/app/budgets">
      <div className="line-title">Monthly spending <Icon name="next" size={18}/></div>
      <strong>{formatCurrency(total)}</strong>
      <div className="six-months">{history.map(({label, amount},i) =>
        <div key={label} title={label+" · "+formatCurrency(amount)}>
          <i style={{height: Math.max(3,amount/max*100)+"%",animationDelay:i*60+"ms"}}/>
          <span>{label}</span><span className="sr-only">{formatCurrency(amount)}</span>
        </div>)}</div>
      <div className="limit-info">{limit > 0 ? <>
        <span>All expenses vs. combined budgets</span>
        <b>{Math.round(total / limit * 100)}% <small>of {formatCurrency(limit)}</small></b>
        <div><i style={{width:Math.min(100,total/limit*100)+"%"}}/></div>
      </> : <><span>No budget for {history[5].label}</span><b>Set a budget ↗</b></>}</div>
    </Link>
  </>;
}
