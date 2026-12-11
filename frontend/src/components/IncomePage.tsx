import { useMemo, useState } from 'react';
import type { Income } from '../types/dashboard';
import { ExpenseCard } from './ExpenseCard';
import { IncomeForm } from './IncomeForm';
import {
  SortControls,
  type SortDirection,
  type SortOption,
} from './SortControls';

type IncomeDraft = Omit<Income, 'id'>;
type PeriodFilter = 'all' | 'month' | 'date';
type IncomeSortField = 'title' | 'category' | 'date' | 'amount';
type IncomeDialog =
  | { mode: 'create' }
  | { mode: 'edit'; income: Income }
  | null;

interface IncomePageProps {
  incomes: Income[];
  onSave: (income: IncomeDraft, id?: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const incomeSortOptions: readonly SortOption<IncomeSortField>[] = [
  { value: 'title', label: 'Descrição alfabética' },
  { value: 'category', label: 'Categoria' },
  { value: 'date', label: 'Data' },
  { value: 'amount', label: 'Valor' },
];

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function IncomePage({ incomes, onSave, onRemove }: IncomePageProps) {
  const [dialog, setDialog] = useState<IncomeDialog>(null);
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [sortField, setSortField] = useState<IncomeSortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const month = getCurrentMonth();

  const monthlyTotal = incomes
    .filter((income) => income.date.startsWith(month))
    .reduce((total, income) => total + income.amount, 0);

  const filteredIncomes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
    const filtered = incomes
      .filter((income) => {
        const matchesQuery =
          !normalizedQuery ||
          `${income.title} ${income.category}`
            .toLocaleLowerCase('pt-BR')
            .includes(normalizedQuery);
        const matchesPeriod =
          period === 'month'
            ? income.date.startsWith(month)
            : period === 'date'
              ? selectedDate !== '' && income.date === selectedDate
              : true;
        return matchesQuery && matchesPeriod;
      });

    return filtered.sort((first, second) => {
      const comparison =
        sortField === 'amount'
          ? first.amount - second.amount
          : first[sortField].localeCompare(second[sortField], 'pt-BR', {
              sensitivity: 'base',
              numeric: true,
            });
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [incomes, month, period, query, selectedDate, sortDirection, sortField]);

  const filteredTotal = filteredIncomes.reduce(
    (total, income) => total + income.amount,
    0,
  );

  async function saveIncome(income: IncomeDraft) {
    await onSave(
      income,
      dialog?.mode === 'edit' ? dialog.income.id : undefined,
    );
    setDialog(null);
  }

  async function removeIncome(income: Income) {
    if (window.confirm(`Remover a receita "${income.title}"?`)) {
      await onRemove(income.id);
    }
  }

  function selectPeriod(nextPeriod: PeriodFilter) {
    setPeriod(nextPeriod);
    if (nextPeriod !== 'date') setSelectedDate('');
  }

  return (
    <main className="management-page income-page">
      <header className="management-page__heading">
        <div>
          <p>Entradas financeiras</p>
          <h1>Receitas</h1>
        </div>
        <div className="income-page__header-actions">
          <div className="income-page__monthly-total">
            <span>Receitas deste mês</span>
            <strong>{currency.format(monthlyTotal)}</strong>
          </div>
          <button
            className="management-add-button"
            type="button"
            onClick={() => setDialog({ mode: 'create' })}
          >
            <span aria-hidden="true">+</span>
            Adicionar receita
          </button>
        </div>
      </header>

      <section className="expenses-list" aria-labelledby="income-list-title">
        <div className="expenses-list__toolbar">
          <label className="search-field">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="search-field__icon"
            >
              <circle cx="8.7" cy="8.7" r="5.7" />
              <path d="m13 13 4 4" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar receita..."
              aria-label="Buscar receitas por descrição ou categoria"
            />
          </label>

          <div className="period-filters" aria-label="Filtrar receitas">
            <button
              type="button"
              aria-pressed={period === 'all'}
              className={period === 'all' ? 'is-selected' : ''}
              onClick={() => selectPeriod('all')}
            >
              Todas
            </button>
            <button
              type="button"
              aria-pressed={period === 'month'}
              className={period === 'month' ? 'is-selected' : ''}
              onClick={() => selectPeriod('month')}
            >
              Este mês
            </button>
            <button
              type="button"
              aria-pressed={period === 'date'}
              className={period === 'date' ? 'is-selected' : ''}
              onClick={() => selectPeriod('date')}
            >
              Por data
            </button>
          </div>

          {period === 'date' && (
            <label className="date-filter">
              <span>Escolha uma data</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
              />
            </label>
          )}

          <SortControls
            field={sortField}
            direction={sortDirection}
            options={incomeSortOptions}
            onFieldChange={setSortField}
            onDirectionChange={setSortDirection}
          />
        </div>

        <div className="income-page__list-heading">
          <h2 id="income-list-title">Lançamentos</h2>
          <span>
            {currency.format(filteredTotal)} no período ·{' '}
            {filteredIncomes.length}{' '}
            {filteredIncomes.length === 1 ? 'receita' : 'receitas'}
          </span>
        </div>

        <div className="expenses-list__items" aria-live="polite">
          {filteredIncomes.length > 0 ? (
            filteredIncomes.map((income) => (
              <ExpenseCard
                key={income.id}
                expense={income}
                transactionLabel="Receita"
                onEdit={() => setDialog({ mode: 'edit', income })}
                onRemove={() => void removeIncome(income)}
              />
            ))
          ) : (
            <p className="management-empty">
              {period === 'date' && !selectedDate
                ? 'Selecione uma data para consultar as receitas.'
                : 'Nenhuma receita encontrada para este filtro.'}
            </p>
          )}
        </div>
      </section>

      {dialog && (
        <IncomeForm
          income={dialog.mode === 'edit' ? dialog.income : undefined}
          onClose={() => setDialog(null)}
          onSave={saveIncome}
        />
      )}
    </main>
  );
}
