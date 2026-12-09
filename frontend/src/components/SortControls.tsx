export type SortDirection = 'asc' | 'desc';

export interface SortOption<Value extends string> {
  value: Value;
  label: string;
}

interface SortControlsProps<Value extends string> {
  field: Value;
  direction: SortDirection;
  options: readonly SortOption<Value>[];
  onFieldChange: (field: Value) => void;
  onDirectionChange: (direction: SortDirection) => void;
}

export function SortControls<Value extends string>({
  field,
  direction,
  options,
  onFieldChange,
  onDirectionChange,
}: SortControlsProps<Value>) {
  return (
    <div className="sort-controls">
      <label>
        Ordenar por
        <select
          value={field}
          onChange={(event) => {
            const option = options.find(
              (candidate) => candidate.value === event.target.value,
            );
            if (option) onFieldChange(option.value);
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Ordem
        <select
          value={direction}
          onChange={(event) => {
            if (event.target.value === 'asc' || event.target.value === 'desc') {
              onDirectionChange(event.target.value);
            }
          }}
        >
          <option value="asc">Crescente</option>
          <option value="desc">Decrescente</option>
        </select>
      </label>
    </div>
  );
}
