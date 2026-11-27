import { useState } from "react";
import {
  AmountInput, BottomSheet, Button, Card, CategoryIcon, Chip, EmptyState,
  IconButton, Input, ListRow, SegmentedControl, Skeleton, TabBar, Toast,
} from "./index";

export default function DesignSystemExample() {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [period, setPeriod] = useState("month");
  const [selected, setSelected] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [notice, setNotice] = useState(true);

  return (
    <>
      <Button onClick={() => setSheetOpen(true)}>Add expense</Button>
      <IconButton icon="edit" label="Edit expense" variant="secondary" onClick={() => setSheetOpen(true)} />
      <Input label="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
      <AmountInput label="Amount in INR" value={amount} onChange={(event) => setAmount(event.target.value)} />
      <Card><ListRow title="Coffee" subtitle="Food" leading={<CategoryIcon icon="food" />} trailing="₹120" onClick={() => setSheetOpen(true)} /></Card>
      <Chip selected={selected} onClick={() => setSelected(!selected)}>Food</Chip>
      <SegmentedControl label="Period" value={period} onChange={setPeriod} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]} />
      <BottomSheet open={sheetOpen} title="Expense" onClose={() => setSheetOpen(false)}><p>Review expense details.</p></BottomSheet>
      {notice && <Toast message="Expense saved." onDismiss={() => setNotice(false)} />}
      <Skeleton label="Loading transactions" />
      <EmptyState title="No expenses yet" description="Add an expense to get started." action={<Button onClick={() => setSheetOpen(true)}>Add expense</Button>} />
      <TabBar tabs={[{ to: "/app/dashboard", label: "Home", icon: "home" }, { to: "/app/expenses", label: "Transactions", icon: "transactions" }, { to: "/app/expenses/new", label: "Add", icon: "plus", primary: true }, { to: "/app/reports", label: "Insights", icon: "reports" }, { to: "/app/profile", label: "Settings", icon: "profile" }]} />
    </>
  );
}
