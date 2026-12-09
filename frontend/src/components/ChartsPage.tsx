'use client';

import { useEffect, useState } from 'react';
import { dashboardApi, type DashboardSummary } from '../api/api';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const monthFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'short',
  timeZone: 'UTC',
});

function getMonthLabel(reference: string): string {
  return monthFormatter
    .format(new Date(`${reference}-01T12:00:00Z`))
    .replace(/\./g, '');
}

export function ChartsPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [yearInput, setYearInput] = useState(String(new Date().getFullYear()));
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    dashboardApi
      .summary(year, new Date().getMonth() + 1)
      .then((result) => {
        if (!active) return;
        setSummary(result);
        setError('');
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : 'Não foi possível carregar os gráficos.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [year]);

  const annualExpenses =
    summary?.serieMensal.reduce((total, item) => total + item.despesas, 0) ?? 0;
  const annualIncome =
    summary?.serieMensal.reduce((total, item) => total + item.receitas, 0) ?? 0;
  const maximum = Math.max(
    1,
    ...(summary?.serieMensal.flatMap((item) => [
      item.despesas,
      item.receitas,
    ]) ?? []),
  );

  return (
    <main className="management-page charts-page">
      <header className="management-page__heading">
        <div>
          <p>Visão anual</p>
          <h1>Gráficos</h1>
        </div>
        <label className="charts-year">
          Ano
          <input
            type="number"
            min={2000}
            max={9999}
            value={yearInput}
            onChange={(event) => {
              const value = event.target.value;
              setYearInput(value);
              if (/^\d{4}$/.test(value)) {
                const nextYear = Number(value);
                if (nextYear >= 2000 && nextYear <= 9999) {
                  setYear(nextYear);
                }
              }
            }}
            onBlur={() => {
              if (!/^\d{4}$/.test(yearInput) || Number(yearInput) < 2000) {
                setYearInput(String(year));
              }
            }}
          />
        </label>
      </header>

      {error && (
        <p className="management-error management-error--banner" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="management-empty">Carregando dados do ano...</p>
      ) : summary ? (
        <>
          <section className="chart-summary" aria-label="Totais do ano">
            <article>
              <span>Despesas no ano</span>
              <strong>{currency.format(annualExpenses)}</strong>
            </article>
            <article>
              <span>Receitas no ano</span>
              <strong>{currency.format(annualIncome)}</strong>
            </article>
            <article>
              <span>Saldo anual</span>
              <strong>{currency.format(annualIncome - annualExpenses)}</strong>
            </article>
          </section>

          <section className="chart-panel" aria-labelledby="annual-chart-title">
            <header className="chart-panel__heading">
              <div>
                <h2 id="annual-chart-title">Receitas e despesas</h2>
                <p>Comparativo mensal de {year}</p>
              </div>
              <div className="chart-legend">
                <span>
                  <i className="chart-legend__expense" />
                  Despesas
                </span>
                <span>
                  <i className="chart-legend__income" />
                  Receitas
                </span>
              </div>
            </header>
            <div
              className="monthly-chart"
              role="img"
              aria-label={`Gráfico de receitas e despesas por mês em ${year}`}
            >
              {summary.serieMensal.map((item) => {
                const expenseHeight = (item.despesas / maximum) * 100;
                const incomeHeight = (item.receitas / maximum) * 100;
                return (
                  <div className="monthly-chart__month" key={item.mes}>
                    <div className="monthly-chart__bars">
                      <span
                        className="monthly-chart__bar monthly-chart__bar--expense"
                        style={{ height: `${expenseHeight}%` }}
                        title={`Despesas: ${currency.format(item.despesas)}`}
                      />
                      <span
                        className="monthly-chart__bar monthly-chart__bar--income"
                        style={{ height: `${incomeHeight}%` }}
                        title={`Receitas: ${currency.format(item.receitas)}`}
                      />
                    </div>
                    <span>{getMonthLabel(item.mes)}</span>
                  </div>
                );
              })}
            </div>
          </section>
          <p className="chart-note">
            Os valores são calculados a partir dos lançamentos registrados para
            este usuário.
          </p>
        </>
      ) : (
        <p className="management-empty">Não há dados para exibir.</p>
      )}
    </main>
  );
}
