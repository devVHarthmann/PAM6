import { useMemo, useState } from 'react';
import type { Expense, SpendingCategory } from '../types/dashboard';
import { ExpenseCard } from './ExpenseCard';
import { ExpensePieChart } from './ExpensePieChart';
import {
  SortControls,
  type SortDirection,
  type SortOption,
} from './SortControls';

type PeriodFilter = 'all' | 'month' | 'date';
type ExpenseSortField = 'title' | 'category' | 'date' | 'amount';

interface ExpensesDashboardProps {
  expenses: Expense[];
  spendingByCategory: SpendingCategory[];
  onAdd?: () => void;
  onEdit?: (expense: Expense) => void;
  onRemove?: (expense: Expense) => void;
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const expenseSortOptions: readonly SortOption<ExpenseSortField>[] = [
  { value: 'title', label: 'Descrição alfabética' },
  { value: 'category', label: 'Categoria' },
  { value: 'date', label: 'Data' },
  { value: 'amount', label: 'Valor' },
];

function getCurrentMonth(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${month}`;
}

export function ExpensesDashboard({
  expenses,
  spendingByCategory,
  onAdd,
  onEdit,
  onRemove,
}: ExpensesDashboardProps) {
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [sortField, setSortField] = useState<ExpenseSortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const filteredExpenses = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');

    const filtered = expenses
      .filter((expense) => {
        const matchesQuery =
          !normalizedQuery ||
          `${expense.title} ${expense.category}`
            .toLocaleLowerCase('pt-BR')
            .includes(normalizedQuery);
        const matchesPeriod =
          period === 'month'
            ? expense.date.startsWith(getCurrentMonth())
            : period === 'date'
              ? selectedDate !== '' && expense.date === selectedDate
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
  }, [
    expenses,
    period,
    query,
    selectedDate,
    sortDirection,
    sortField,
  ]);

  const filteredTotal = filteredExpenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );
  const itemCountLabel =
    filteredExpenses.length === 1 ? '1 item' : `${filteredExpenses.length} itens`;

  function selectPeriod(nextPeriod: PeriodFilter) {
    setPeriod(nextPeriod);
    if (nextPeriod !== 'date') setSelectedDate('');
  }

  return (
    <section
      id="expenses-section"
      className="expenses-dashboard"
      aria-labelledby="expenses-title"
    >
      <div className="expenses-dashboard__heading">
        <div>
          <h2 id="expenses-title">Gastos</h2>
        </div>
        <div className="expenses-dashboard__summary">
          <span className="expenses-dashboard__total">
            {currency.format(filteredTotal)}
            <small> no período</small>
          </span>
          {onAdd && (
            <button
              className="management-add-button"
              type="button"
              onClick={onAdd}
            >
              <span aria-hidden="true">+</span>
              Adicionar gasto
            </button>
          )}
        </div>
      </div>

      <div className="expenses-dashboard__layout">
        <ExpensePieChart spendingByCategory={spendingByCategory} />

        <div className="expenses-list">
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
                placeholder="Buscar gasto..."
                aria-label="Buscar gastos por nome ou categoria"
              />
            </label>

            <div className="period-filters" aria-label="Filtrar gastos">
              <button
                type="button"
                aria-pressed={period === 'all'}
                className={period === 'all' ? 'is-selected' : ''}
                onClick={() => selectPeriod('all')}
              >
                Todos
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
              options={expenseSortOptions}
              onFieldChange={setSortField}
              onDirectionChange={setSortDirection}
            />
          </div>

          <div className="expenses-list__heading">
            <h3>Lançamentos</h3>
            <span>{itemCountLabel}</span>
          </div>

          <div className="expenses-list__items" aria-live="polite">
            {filteredExpenses.length > 0 ? (
              filteredExpenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  onEdit={onEdit ? () => onEdit(expense) : undefined}
                  onRemove={onRemove ? () => onRemove(expense) : undefined}
                />
              ))
            ) : (
              <p className="expenses-list__empty">
                {period === 'date' && !selectedDate
                  ? 'Selecione uma data para consultar os gastos.'
                  : 'Nenhum gasto encontrado para este filtro.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
