import type { Expense } from '../types/dashboard';
import { RecordActions } from './RecordActions';

interface ExpenseCardProps {
  expense: Expense;
  transactionLabel?: string;
  onEdit?: () => void;
  onRemove?: () => void;
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(/\./g, '');
}

export function ExpenseCard({
  expense,
  transactionLabel = 'Despesa',
  onEdit,
  onRemove,
}: ExpenseCardProps) {
  return (
    <article
      className={`expense-card ${
        onEdit && onRemove ? 'expense-card--manageable' : ''
      }`}
    >
      <div className="expense-card__icon" aria-hidden="true">
        {expense.category.slice(0, 1)}
      </div>
      <div className="expense-card__details">
        <h4>{expense.title}</h4>
        <p>
          {expense.category} <span aria-hidden="true">·</span>{' '}
          {formatDate(expense.date)}
        </p>
      </div>
      <div className="expense-card__amount">
        <strong>{currency.format(expense.amount)}</strong>
        <span>{transactionLabel}</span>
      </div>
      {onEdit && onRemove && (
        <RecordActions
          label={expense.title}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      )}
    </article>
  );
}
