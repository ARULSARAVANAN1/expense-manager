import DatePicker from "../components/DatePicker";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import PageHeader from "../components/PageHeader";
import { SpendingProfile } from "../components/SpendingProfile";
import { SummaryValue } from "../components/SummaryCard";
import QuickExpense from "../components/QuickExpense";
import MonthlyInsights from "../components/MonthlyInsights";
import MonthlyAiSummary from "../components/MonthlyAiSummary";
import { CategoryDonutChart, DailyExpenseChart } from "../components/FinanceCharts";
import { useAuth } from "../contexts/AuthContext";
import { getExpenses } from "../services/expense.service";
import { getBudgets, getCategories, getIncomes } from "../services/finance-data.service";
import { formatCurrency, formatDate, toDateKey } from "../utils.ts/finance";
import type { Budget, Expense, ExpenseCategory, Income } from "../types/expense";
import "./DashboardPage.css";
import { getCategoryStyle } from "../utils.ts/category-style";

function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userId = user?.id ?? "";
  const [month, setMonth] = useState(() => toDateKey(new Date()).slice(0, 7));
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    void Promise.all([
      getExpenses(),
      getIncomes(),
      getCategories("expense"),
      getBudgets(),
    ]).then(([nextExpenses, nextIncomes, nextCategories, nextBudgets]) => {
      if (!active) return;
      setExpenses(nextExpenses);
      setIncomes(nextIncomes);
      setCategories(nextCategories);
      setBudgets(nextBudgets);
      setLoadError("");
    }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : "Unable to load dashboard data.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [userId, reload]);
  const [year, monthNumber] = month.split("-").map(Number);
  const monthStart = new Date(year, monthNumber - 1, 1);
  const monthEnd = new Date(year, monthNumber, 0);
  const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(monthStart);
  const previousMonth = toDateKey(new Date(year, monthNumber - 2, 1)).slice(0, 7);
  const previousMonthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date(year, monthNumber - 2, 1));
  const today = new Date();
  const firstName = user?.name.trim().split(/\s+/)[0];
  const greeting = today.getHours() < 12 ? "Good morning" : today.getHours() < 18 ? "Good afternoon" : "Good evening";
  const isCurrentMonth = month === toDateKey(today).slice(0, 7);
  const days = isCurrentMonth ? today.getDate() : monthEnd.getDate();
  const comparisonDays = isCurrentMonth ? Math.min(days, new Date(year, monthNumber - 1, 0).getDate()) : new Date(year, monthNumber - 1, 0).getDate();
  const monthlyExpenses = expenses.filter((expense) => expense.date.startsWith(month));
  const total = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const savingsCategoryIds = new Set(categories
    .filter((category) => ["saving", "savings"].includes(category.name.trim().toLowerCase()))
    .map((category) => category.id));
  const savingsTotal = monthlyExpenses
    .filter((expense) => savingsCategoryIds.has(expense.categoryId)
      || ["saving", "savings"].includes(expense.categoryName.trim().toLowerCase()))
    .reduce((sum, expense) => sum + expense.amount, 0);
  const incomeTotal = incomes.filter((income) => income.date.startsWith(month)).reduce((sum, income) => sum + income.amount, 0);
  const previousTotal = expenses.filter((expense) => expense.date.startsWith(previousMonth) && Number(expense.date.slice(8, 10)) <= comparisonDays).reduce((sum, expense) => sum + expense.amount, 0);
  const spendingChange = previousTotal ? (total - previousTotal) / previousTotal * 100 : null;
  const comparisonLabel = isCurrentMonth ? `the first ${comparisonDays} days of ${previousMonthLabel}` : previousMonthLabel;
  const changeDetail = spendingChange !== null
    ? spendingChange === 0
      ? `Same as ${isCurrentMonth ? "the same point last month" : "last month"}`
      : `${Math.abs(spendingChange).toFixed(1)}% ${spendingChange > 0 ? "above" : "below"} ${isCurrentMonth ? "same point last month" : "last month"}`
    : "No comparable spending last month";
  const categoryTotals = categories.map((category) => ({
    ...category,
    total: monthlyExpenses.filter((expense) => expense.categoryId === category.id).reduce((sum, expense) => sum + expense.amount, 0),
  })).sort((a, b) => b.total - a.total);
  const topCategory = categoryTotals.find((category) => category.total > 0);
  const spendingInsight = spendingChange === null
    ? topCategory
      ? `${topCategory.name} is your top category at ${formatCurrency(topCategory.total)}. There is no comparable spending recorded for ${previousMonthLabel}.`
      : "Add an expense to start your monthly spending snapshot."
    : spendingChange === 0
      ? `Your spending matches ${comparisonLabel}.`
      : `You have spent ${Math.abs(spendingChange).toFixed(1)}% ${spendingChange < 0 ? "less" : "more"} than ${comparisonLabel}.`;
  const matching = monthlyExpenses.filter((expense) =>
    (!categoryId || expense.categoryId === categoryId)
    && (!selectedDate || expense.date === selectedDate)
    && (!search.trim() || `${expense.description} ${expense.notes ?? ""} ${expense.accountName ?? ""}`.toLowerCase().includes(search.trim().toLowerCase())),
  ).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const visible = showAll ? matching : matching.slice(0, 5);
  const dateQuery = `from=${toDateKey(monthStart)}&to=${toDateKey(monthEnd)}`;
  const monthlyExpensesUrl = `/app/expenses?${dateQuery}#expense-list`;
  const savingsCategory = categories.find((category) => ["saving", "savings"].includes(category.name.trim().toLowerCase()));
  const savingsCategoryId = savingsCategory?.id ?? monthlyExpenses.find((expense) =>
    ["saving", "savings"].includes(expense.categoryName.trim().toLowerCase()),
  )?.categoryId;
  const savingsParams = new URLSearchParams(dateQuery);
  if (savingsCategoryId) savingsParams.set("category", savingsCategoryId);
  const savingsUrl = `/app/expenses?${savingsParams.toString()}#expense-list`;
  const limit = budgets.filter(item => item.month === month).reduce((sum, item) => sum + item.amount, 0);
  const ranked = categoryTotals.filter(c => c.total > 0).slice(0, 4);
  const net = incomeTotal - total;
  const metrics = [
    { label: "Expenses", value: formatCurrency(total), detail: changeDetail, icon: "expense", url: monthlyExpensesUrl },
    { label: "Income", value: formatCurrency(incomeTotal), detail: monthLabel, icon: "income", url: `/app/income?${dateQuery}` },
    { label: "Savings", value: formatCurrency(savingsTotal), detail: "Savings category", icon: "target", url: savingsUrl },
    { label: "Transactions", value: String(monthlyExpenses.length), detail: "Expenses recorded", icon: "transactions", url: monthlyExpensesUrl },
  ];

  function selectMonth(value: string) {
    if (!/^\d{4}-\d{2}$/.test(value) || Number(value.slice(0, 4)) < 1000 || Number(value.slice(5)) < 1 || Number(value.slice(5)) > 12) return;
    setMonth(value);
    setSearch("");
    setCategoryId("");
    setSelectedDate("");
    setExpandedId(null);
    setShowAll(false);
  }

  function moveMonth(offset: number) {
    selectMonth(toDateKey(new Date(year, monthNumber - 1 + offset, 1)).slice(0, 7));
  }

  function selectCategory(id: string) {
    const params = new URLSearchParams({ category: id, from: toDateKey(monthStart), to: toDateKey(monthEnd) });
    navigate(`/app/expenses?${params.toString()}#expense-list`);
  }

  function selectDate(date: string) {
    setCategoryId("");
    setSelectedDate(date);
    setExpandedId(null);
    setShowAll(false);
    document.getElementById("dashboard-activity-title")?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="monthly-dashboard">
      <PageHeader title="Dashboard" subtitle={`${greeting}${firstName ? ", " + firstName : ""}`} action={
        <div className="header-actions">
          <div className="dashboard-month-picker">
            <button type="button" aria-label="Previous month" onClick={() => moveMonth(-1)}><Icon name="back" size={16} /></button>
            <DatePicker required type="month" min="1000-01" max="9999-12" aria-label="Dashboard month" value={month} onChange={(value) => selectMonth(value)} />
            <button type="button" aria-label="Next month" onClick={() => moveMonth(1)}><Icon name="next" size={16} /></button>
          </div>
          <Link className="button button-primary" to="/app/expenses/new"><Icon name="plus" />Add expense</Link>
        </div>
      } />

      {loading ? <div className="overview-loading" aria-hidden="true" /> : !loadError && <>
        <p className="overview-note">{spendingInsight}</p>
        <section className="overview-row" key={month} aria-label={`${monthLabel} summary`}>
          <article className="balance-panel">
            <div className="overview-label">Monthly net balance <small>INR</small></div>
            <strong><SummaryValue animate value={formatCurrency(net)}/></strong>
            <p>Income minus expenses</p>
            <div className="balance-actions">
              <Link to="/app/expenses/new"><Icon name="plus" size={16}/> Expense</Link>
              <Link to={`/app/income?${dateQuery}`}><Icon name="income" size={16}/> Income</Link>
            </div>
            <div className="account-snapshot">
              <div className="overview-label">Top categories <Link to={monthlyExpensesUrl}>View all <Icon name="next" size={13}/></Link></div>
              <div>{ranked.slice(0,3).map(c =>
                <button key={c.id} onClick={() => selectCategory(c.id)}>
                  <span><Icon name={c.icon} size={15}/> {c.name}</span>
                  <b>{formatCurrency(c.total)}</b>
                  <small>{total ? Math.round(c.total/total*100) : 0}%</small>
                </button>)}
                {!ranked.length && <p>Categories appear after your first expense.</p>}
              </div>
            </div>
          </article>
          <div className="metric-panel">
            {metrics.map(item => <Link key={item.label} to={item.url}>
              <span>{item.label}<Icon name={item.icon} size={17}/></span>
              <strong><SummaryValue animate value={item.value}/></strong>
              <small>{item.detail}</small>
            </Link>)}
          </div>
          <SpendingProfile month={month} expenses={expenses} category={topCategory} onSelect={selectMonth}/>
        </section>
      </>}
      <div className="activity-layout">
        <div className="planning-column">
          {!loading && !loadError && <Link className="limit-panel" to="/app/budgets">
            <h3>Monthly spending limit <Icon name="next" size={16}/></h3>
            {limit > 0 ? <>
              <div><i style={{width:Math.min(100,total/limit*100)+"%"}}/></div>
              <span>{formatCurrency(total)} spent <b>{formatCurrency(limit)}</b></span>
              <small>{formatCurrency(Math.abs(limit-total))} {total > limit ? "over" : "left across"} combined budgets</small>
            </> : <p>Set a budget to track this month’s spending.</p>}
          </Link>}
          <QuickExpense />
        </div>
        <div className="transaction-column">
          {loadError && <div className="inline-error" role="alert">{loadError}<button className="button button-secondary" onClick={() => { setLoading(true); setReload((value) => value + 1); }}>Retry</button></div>}
          {loading && <p className="sr-only" role="status">Loading your finance data…</p>}
          <section className="content-card dashboard-activity" aria-labelledby="dashboard-activity-title">
            <div className="card-heading">
              <div><h3 id="dashboard-activity-title">Recent transactions <span className="activity-count">{matching.length}</span></h3><p>{selectedDate ? `Showing expenses for ${formatDate(selectedDate)}` : `Explore your expenses for ${monthLabel}. Select a transaction for a quick preview.`}{categoryId ? ` · ${categories.find((category) => category.id === categoryId)?.name ?? "Selected category"}` : ""}</p></div>
              <Link className="text-link" to={`/app/expenses?${dateQuery}`}>View all <Icon name="next" size={15} /></Link>
            </div>
            <div className="activity-toolbar">
              <label className="search-field"><Icon name="search" size={17} /><input aria-label="Search recent transactions" placeholder="Search merchant, notes or account…" value={search} onChange={(event) => { setSearch(event.target.value); setShowAll(false); }} /></label>
              <select className="select-control" aria-label="Recent transaction category" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setShowAll(false); }}>
                <option value="">All categories</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
              </select>
              {(search || categoryId || selectedDate) && <button className="reset-button" onClick={() => { setSearch(""); setCategoryId(""); setSelectedDate(""); setShowAll(false); }}><Icon name="reset" size={14} />Clear</button>}
            </div>
            <div className="activity-list" key={`${search.trim().toLowerCase()}-${categoryId}-${selectedDate}-${showAll}`}>
              {visible.map((expense) => {
                const category = categories.find((item) => item.id === expense.categoryId);
                const expanded = expense.id === expandedId;
                return (
                  <article className={`activity-item${expanded ? " is-expanded" : ""}`} key={expense.id}>
                    <button className="activity-trigger" type="button" aria-expanded={expanded} aria-controls={`preview-${expense.id}`} onClick={() => setExpandedId(expanded ? null : expense.id)}>
                      <span className="activity-category-icon" style={getCategoryStyle(category)}><Icon name={category?.icon ?? "categories"} size={21} /></span>
                      <span className="activity-description"><strong>{expense.description}</strong><span>{expense.categoryName} <span aria-hidden="true">·</span> {expense.accountName ?? "No account"}</span></span>
                      <span className="activity-date">{formatDate(expense.date)}</span>
                      <span className="activity-amount" data-finance-tone="expense">{formatCurrency(expense.amount)}<small data-finance-tone="expense">Expense</small></span>
                      <span className="activity-chevron"><Icon name="next" size={16} /></span>
                    </button>
                    {expanded && <div className="activity-preview" id={`preview-${expense.id}`}>
                      <dl><div><dt>Transaction date</dt><dd>{formatDate(expense.date)}</dd></div><div><dt>Payment method</dt><dd>{expense.accountName ?? "No account"}</dd></div><div><dt>Notes</dt><dd>{expense.notes || "No notes added."}</dd></div></dl>
                      <div className="activity-preview-actions"><Link className="button button-secondary" to={`/app/expenses/${expense.id}`}>View details<Icon name="next" size={14} /></Link><Link className="button button-secondary" to={`/app/expenses/${expense.id}/edit`}><Icon name="edit" size={14} />Edit expense</Link></div>
                    </div>}
                  </article>
                );
              })}
              {!visible.length && <div className="empty-state"><span><Icon name="search" size={22} /></span><h3>{monthlyExpenses.length ? "No matching transactions" : "No expenses this month"}</h3><p>{monthlyExpenses.length ? "Try another search, date, or category." : `Start tracking your spending for ${monthLabel}.`}</p>{!monthlyExpenses.length && <Link className="button button-primary" to="/app/expenses/new"><Icon name="plus" size={16} />Add expense</Link>}</div>}
            </div>
            {matching.length > 5 && <button className="activity-show-more" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer transactions" : `Show all ${matching.length} matching transactions`}<Icon name={showAll ? "back" : "next"} size={15} /></button>}
          </section>

        </div>
      </div>
      <MonthlyAiSummary key={`${userId}-${month}`} month={month} />
      <MonthlyInsights key={month} month={month} expenses={expenses} incomes={incomes} categories={categories} budgets={budgets}>
        <section className="dashboard-month-charts" aria-label={`${monthLabel} spending charts`}>
          <article className="content-card">
            <div className="card-heading"><div><h3>Daily spending</h3><p>Day-by-day activity in {monthLabel}. Select a point to view expenses.</p></div><span className="chart-heading-icon blue"><Icon name="reports" /></span></div>
            <div className="dashboard-daily-chart"><DailyExpenseChart expenses={monthlyExpenses} month={month} onSelect={selectDate} /></div>
            <Link className="text-link dashboard-chart-link" to="/app/reports">Explore reports<Icon name="next" size={15} /></Link>
          </article>
          <article className="content-card">
            <div className="card-heading"><div><h3>Spending by category</h3><p>Where your money went in {monthLabel}</p></div><span className="chart-heading-icon purple"><Icon name="budget" /></span></div>
            <CategoryDonutChart expenses={monthlyExpenses} categories={categories} onSelect={selectCategory} />
          </article>
        </section>
      </MonthlyInsights>
    </div>
  );
}

export default DashboardPage;
