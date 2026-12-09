import { useState } from 'react';
import type { Expense, SpendingCategory } from '../types/dashboard';
import { ExpenseForm } from './ExpenseForm';
import { ExpensesDashboard } from './ExpensesDashboard';

type ExpenseDraft = Omit<Expense, 'id'>;
type ExpenseDialog =
  { mode: 'create' } | { mode: 'edit'; expense: Expense } | null;

interface ExpensesPageProps {
  expenses: Expense[];
  spendingByCategory: SpendingCategory[];
  onSave: (expense: ExpenseDraft, id?: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}

export function ExpensesPage({
  expenses,
  spendingByCategory,
  onSave,
  onRemove,
}: ExpensesPageProps) {
  const [dialog, setDialog] = useState<ExpenseDialog>(null);

  async function saveExpense(expense: ExpenseDraft) {
    await onSave(
      expense,
      dialog?.mode === 'edit' ? dialog.expense.id : undefined,
    );
    setDialog(null);
  }

  async function removeExpense(expense: Expense) {
    if (window.confirm(`Remover o gasto "${expense.title}"?`)) {
      await onRemove(expense.id);
    }
  }

  return (
    <main className="dashboard">
      <ExpensesDashboard
        expenses={expenses}
        spendingByCategory={spendingByCategory}
        onAdd={() => setDialog({ mode: 'create' })}
        onEdit={(expense) => setDialog({ mode: 'edit', expense })}
        onRemove={removeExpense}
      />
      {dialog && (
        <ExpenseForm
          expense={dialog.mode === 'edit' ? dialog.expense : undefined}
          onClose={() => setDialog(null)}
          onSave={saveExpense}
        />
      )}
    </main>
  );
}
