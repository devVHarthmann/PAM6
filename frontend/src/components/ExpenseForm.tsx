import { useState } from 'react';
import type { Expense } from '../types/dashboard';

type ExpenseDraft = Omit<Expense, 'id'>;

interface ExpenseFormProps {
  expense?: Expense;
  onClose: () => void;
  onSave: (expense: ExpenseDraft) => Promise<void>;
}

const categories = [
  'Moradia',
  'Alimentação',
  'Transporte',
  'Saúde',
  'Assinaturas',
  'Outros',
];

function getToday(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

export function ExpenseForm({ expense, onClose, onSave }: ExpenseFormProps) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ExpenseDraft>(() =>
    expense
      ? {
          title: expense.title,
          category: expense.category,
          date: expense.date,
          amount: expense.amount,
        }
      : {
          title: '',
          category: categories[0],
          date: getToday(),
          amount: 0,
        },
  );

  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave(form);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Não foi possível salvar.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="expense-form-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="expense-form-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-form-title"
      >
        <div className="expense-form-dialog__heading">
          <div>
            <p>Controle financeiro</p>
            <h2 id="expense-form-title">
              {expense ? 'Editar gasto' : 'Adicionar gasto'}
            </h2>
          </div>
          <button
            className="expense-form-dialog__close"
            type="button"
            aria-label="Fechar formulário"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form className="expense-form" onSubmit={submitForm}>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <label>
            Descrição
            <input
              autoFocus
              required
              maxLength={80}
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="Ex.: Conta de internet"
            />
          </label>

          <div className="expense-form__row">
            <label>
              Categoria
              <select
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
                {expense && !categories.includes(expense.category) && (
                  <option value={expense.category}>{expense.category}</option>
                )}
              </select>
            </label>
            <label>
              Data
              <input
                required
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    date: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <label>
            Valor
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount || ''}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  amount: Number(event.target.value),
                }))
              }
              placeholder="0,00"
            />
          </label>

          <div className="expense-form__actions">
            <button type="button" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button
              className="expense-form__submit"
              type="submit"
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar gasto'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
