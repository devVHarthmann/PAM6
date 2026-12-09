'use client';

import { useEffect, useState } from 'react';
import {
  dashboardApi,
  goalsApi,
  type ApiGoal,
  type DashboardSummary,
  type GoalInput,
} from '../api/api';
import {
  SortControls,
  type SortDirection,
  type SortOption,
} from './SortControls';

type GoalSortField = 'title' | 'type' | 'target' | 'progress';

const goalSortOptions: readonly SortOption<GoalSortField>[] = [
  { value: 'title', label: 'Título alfabético' },
  { value: 'type', label: 'Tipo de meta' },
  { value: 'target', label: 'Valor-alvo' },
  { value: 'progress', label: 'Progresso' },
];

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function currentPeriod(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

interface GoalFormProps {
  goal?: ApiGoal;
  period: string;
  onClose: () => void;
  onSave: (input: GoalInput) => Promise<void>;
}

function GoalForm({ goal, period, onClose, onSave }: GoalFormProps) {
  const [title, setTitle] = useState(goal?.titulo ?? '');
  const [target, setTarget] = useState(goal ? Number(goal.valorAlvo) : 0);
  const [type, setType] = useState<GoalInput['tipo']>(
    goal?.tipo ?? 'limite_gastos',
  );
  const [yearText, monthText] = (
    goal ? `${goal.ano}-${String(goal.mes).padStart(2, '0')}` : period
  ).split('-');
  const [selectedPeriod, setSelectedPeriod] = useState(
    `${yearText}-${monthText}`,
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const [year, month] = selectedPeriod.split('-').map(Number);
    setSaving(true);
    setError('');
    try {
      await onSave({
        titulo: title.trim(),
        valorAlvo: target,
        ano: year,
        mes: month,
        tipo: type,
      });
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Não foi possível salvar a meta.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="management-backdrop" role="presentation">
      <section
        className="management-dialog management-dialog--narrow"
        role="dialog"
        aria-modal="true"
        aria-labelledby="goal-form-title"
      >
        <header className="management-dialog__heading">
          <div>
            <p>Planejamento mensal</p>
            <h2 id="goal-form-title">{goal ? 'Editar meta' : 'Nova meta'}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>
        <form className="management-form" onSubmit={submit}>
          {error && (
            <p className="management-error" role="alert">
              {error}
            </p>
          )}
          <label>
            Título
            <input
              autoFocus
              required
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <div className="management-form__row">
            <label>
              Valor-alvo
              <input
                type="number"
                required
                min="0.01"
                max="9999999999.99"
                step="0.01"
                value={target || ''}
                onChange={(event) => setTarget(Number(event.target.value))}
              />
            </label>
            <label>
              Mês
              <input
                type="month"
                required
                value={selectedPeriod}
                onChange={(event) => setSelectedPeriod(event.target.value)}
              />
            </label>
          </div>
          <label>
            Tipo de meta
            <select
              value={type}
              onChange={(event) =>
                setType(event.target.value as GoalInput['tipo'])
              }
            >
              <option value="limite_gastos">Limite de gastos</option>
              <option value="economia">Economia</option>
            </select>
          </label>
          <footer className="management-form__actions">
            <button type="button" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button
              type="submit"
              className="management-primary"
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar meta'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export function GoalsPage() {
  const [period, setPeriod] = useState(currentPeriod);
  const [goals, setGoals] = useState<ApiGoal[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [sortField, setSortField] = useState<GoalSortField>('title');
  const [sortDirection, setSortDirection] =
    useState<SortDirection>('asc');
  const [dialog, setDialog] = useState<
    { mode: 'create' } | { mode: 'edit'; goal: ApiGoal } | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [year, month] = period.split('-').map(Number);

  async function reload() {
    const [goalItems, dashboard] = await Promise.all([
      goalsApi.list(),
      dashboardApi.summary(year, month),
    ]);
    setGoals(goalItems);
    setSummary(dashboard);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([goalsApi.list(), dashboardApi.summary(year, month)])
      .then(([goalItems, dashboard]) => {
        if (!active) return;
        setGoals(goalItems);
        setSummary(dashboard);
        setError('');
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : 'Não foi possível carregar as metas.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period, year, month]);

  async function saveGoal(input: GoalInput) {
    if (dialog?.mode === 'edit') {
      await goalsApi.update(dialog.goal.id, input);
    } else {
      await goalsApi.create(input);
    }
    await reload();
    setDialog(null);
  }

  async function removeGoal(goal: ApiGoal) {
    if (!window.confirm(`Remover a meta "${goal.titulo}"?`)) return;
    setError('');
    try {
      await goalsApi.remove(goal.id);
      await reload();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Não foi possível remover a meta.',
      );
    }
  }

  const visibleGoals = goals.filter(
    (goal) => goal.ano === year && goal.mes === month,
  );
  const progressById = new Map(
    summary?.metas.map((goal) => [goal.id, goal]) ?? [],
  );
  const sortedVisibleGoals = [...visibleGoals].sort((first, second) => {
    let comparison: number;
    if (sortField === 'target') {
      comparison = Number(first.valorAlvo) - Number(second.valorAlvo);
    } else if (sortField === 'progress') {
      comparison =
        (progressById.get(first.id)?.progresso ?? 0) -
        (progressById.get(second.id)?.progresso ?? 0);
    } else {
      const getValue = (goal: ApiGoal) =>
        sortField === 'title'
          ? goal.titulo
          : goal.tipo === 'economia'
            ? 'Economia'
            : 'Limite de gastos';
      comparison = getValue(first).localeCompare(getValue(second), 'pt-BR', {
        sensitivity: 'base',
        numeric: true,
      });
    }
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  return (
    <main className="management-page">
      <header className="management-page__heading">
        <div>
          <p>Planejamento financeiro</p>
          <h1>Metas mensais</h1>
        </div>
        <button
          className="management-add-button"
          type="button"
          onClick={() => setDialog({ mode: 'create' })}
        >
          <span aria-hidden="true">+</span>Adicionar meta
        </button>
      </header>

      <div className="management-toolbar">
        <label>
          Período
          <input
            type="month"
            value={period}
            onChange={(event) => {
              const nextPeriod = event.target.value;
              if (/^\d{4}-(0[1-9]|1[0-2])$/.test(nextPeriod)) {
                setPeriod(nextPeriod);
              }
            }}
          />
        </label>
        <SortControls
          field={sortField}
          direction={sortDirection}
          options={goalSortOptions}
          onFieldChange={setSortField}
          onDirectionChange={setSortDirection}
        />
        <span>{visibleGoals.length} metas</span>
      </div>

      {error && (
        <p className="management-error management-error--banner" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="management-empty">Carregando metas...</p>
      ) : sortedVisibleGoals.length ? (
        <div className="goal-grid">
          {sortedVisibleGoals.map((goal) => {
            const progress = progressById.get(goal.id);
            const percentage = progress?.percentual ?? 0;
            const progressWidth = Math.min(Math.max(percentage, 0), 100);
            return (
              <article className="goal-card" key={goal.id}>
                <header>
                  <div>
                    <span className="goal-card__type">
                      {goal.tipo === 'economia'
                        ? 'Economia'
                        : 'Limite de gastos'}
                    </span>
                    <h2>{goal.titulo}</h2>
                  </div>
                  <div className="goal-card__actions">
                    <button
                      type="button"
                      aria-label={`Editar ${goal.titulo}`}
                      onClick={() => setDialog({ mode: 'edit', goal })}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      aria-label={`Remover ${goal.titulo}`}
                      onClick={() => void removeGoal(goal)}
                    >
                      Remover
                    </button>
                  </div>
                </header>
                <div className="goal-card__values">
                  <span>
                    Progresso{' '}
                    <strong>{currency.format(progress?.progresso ?? 0)}</strong>
                  </span>
                  <span>
                    Alvo{' '}
                    <strong>{currency.format(Number(goal.valorAlvo))}</strong>
                  </span>
                </div>
                <div
                  className="goal-progress"
                  role="progressbar"
                  aria-label={`Progresso da meta ${goal.titulo}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progressWidth)}
                >
                  <span style={{ width: `${progressWidth}%` }} />
                </div>
                <p className="goal-card__footer">
                  {percentage.toFixed(0)}% · Restante{' '}
                  {currency.format(
                    progress?.restante ?? Number(goal.valorAlvo),
                  )}
                </p>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="management-empty">
          Nenhuma meta cadastrada neste período. Adicione uma meta para começar.
        </p>
      )}

      {dialog && (
        <GoalForm
          key={dialog.mode === 'edit' ? dialog.goal.id : 'create'}
          goal={dialog.mode === 'edit' ? dialog.goal : undefined}
          period={period}
          onClose={() => setDialog(null)}
          onSave={saveGoal}
        />
      )}
    </main>
  );
}
