import '../css/RecordActions.css';

interface RecordActionsProps {
  label: string;
  onEdit: () => void;
  onRemove: () => void;
}

export function RecordActions({
  label,
  onEdit,
  onRemove,
}: RecordActionsProps) {
  return (
    <div className="record-actions">
      <button
        className="record-actions__button"
        type="button"
        aria-label={`Editar ${label}`}
        title={`Editar ${label}`}
        onClick={onEdit}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z" />
        </svg>
      </button>
      <button
        className="record-actions__button record-actions__button--remove"
        type="button"
        aria-label={`Remover ${label}`}
        title={`Remover ${label}`}
        onClick={onRemove}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 4v5m4-5v5" />
        </svg>
      </button>
    </div>
  );
}
