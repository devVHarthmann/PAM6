import { useState } from 'react';
import type { Income } from '../types/dashboard';

type IncomeDraft = Omit<Income, 'id'>;

interface IncomeFormProps {
  income?: Income;
  onClose: () => void;
  onSave: (income: IncomeDraft) => Promise<void>;
}

const categories = [
  'Salário',
  'Freelance',
  'Investimentos',
  'Vendas',
  'Outros',
];

function getToday(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

export function IncomeForm({ income, onClose, onSave }: IncomeFormProps) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<IncomeDraft>(() =>
    income
      ? {
          title: income.title,
          category: income.category,
          date: income.date,
          amount: income.amount,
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
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="expense-form-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="income-form-title"
      >
        <div className="expense-form-dialog__heading">
          <div>
            <p>Controle financeiro</p>
            <h2 id="income-form-title">
              {income ? 'Editar receita' : 'Adicionar receita'}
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
              maxLength={120}
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="Ex.: Salário mensal"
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
                {income && !categories.includes(income.category) && (
                  <option value={income.category}>{income.category}</option>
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
            Valor recebido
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
              {saving ? 'Salvando...' : 'Salvar receita'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
