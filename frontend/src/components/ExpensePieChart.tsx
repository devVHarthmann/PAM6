import type { SpendingCategory } from '../types/dashboard';
import '../css/ExpensePieChart.css';

interface ExpensePieChartProps {
  spendingByCategory: SpendingCategory[];
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function ExpensePieChart({
  spendingByCategory,
}: ExpensePieChartProps) {
  const total = spendingByCategory.reduce(
    (sum, category) => sum + category.amount,
    0,
  );
  let accumulatedPercent = 0;
  const gradient = spendingByCategory
    .map((category) => {
      const start = accumulatedPercent;
      accumulatedPercent += (category.amount / total) * 100;
      return `${category.color} ${start}% ${accumulatedPercent}%`;
    })
    .join(', ');

  return (
    <section className="pie-panel" aria-labelledby="pie-title">
      <div className="pie-panel__heading">
        <div>
          <h3 id="pie-title">Gastos por categoria</h3>
          <p>Distribuição deste mês</p>
        </div>
        <span className="pie-panel__period">Novembro</span>
      </div>

      <div className="pie-panel__chart-row">
        <div
          className="pie-chart"
          role="img"
          aria-label={`Gráfico de gastos por categoria, total ${currency.format(total)}`}
          style={{ background: `conic-gradient(${gradient})` }}
        >
          <div className="pie-chart__center">
            <span>Total do mês</span>
            <strong>{currency.format(total)}</strong>
          </div>
        </div>
      </div>

      <ul className="pie-legend">
        {spendingByCategory.map((category) => (
          <li key={category.category}>
            <span
              className="pie-legend__swatch"
              style={{ backgroundColor: category.color }}
              aria-hidden="true"
            />
            <span className="pie-legend__name">{category.category}</span>
            <strong>{currency.format(category.amount)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
