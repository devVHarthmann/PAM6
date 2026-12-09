import { useState } from 'react';
import type { Appointment } from '../types/dashboard';
import { AppointmentCard } from './AppointmentCard';
import { AppointmentForm } from './AppointmentForm';
import { RecordActions } from './RecordActions';
import {
  SortControls,
  type SortDirection,
  type SortOption,
} from './SortControls';

type AppointmentDraft = Omit<Appointment, 'id'>;
type AppointmentSortField = 'title' | 'date' | 'location';
type AppointmentDialog =
  { mode: 'create' } | { mode: 'edit'; appointment: Appointment } | null;

interface AppointmentsPageProps {
  appointments: Appointment[];
  onSave: (appointment: AppointmentDraft, id?: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}

const appointmentSortOptions: readonly SortOption<AppointmentSortField>[] = [
  { value: 'title', label: 'Título alfabético' },
  { value: 'date', label: 'Data e horário' },
  { value: 'location', label: 'Local' },
];

export function AppointmentsPage({
  appointments,
  onSave,
  onRemove,
}: AppointmentsPageProps) {
  const [dialog, setDialog] = useState<AppointmentDialog>(null);
  const [sortField, setSortField] = useState<AppointmentSortField>('date');
  const [sortDirection, setSortDirection] =
    useState<SortDirection>('asc');
  const sortedAppointments = [...appointments].sort((first, second) => {
    const firstValue =
      sortField === 'date'
        ? `${first.date}T${first.time}`
        : first[sortField];
    const secondValue =
      sortField === 'date'
        ? `${second.date}T${second.time}`
        : second[sortField];
    const comparison = firstValue.localeCompare(secondValue, 'pt-BR', {
      sensitivity: 'base',
      numeric: true,
    });
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  async function saveAppointment(appointment: AppointmentDraft) {
    await onSave(
      appointment,
      dialog?.mode === 'edit' ? dialog.appointment.id : undefined,
    );
    setDialog(null);
  }

  async function removeAppointment(appointment: Appointment) {
    if (window.confirm(`Remover o compromisso "${appointment.title}"?`)) {
      await onRemove(appointment.id);
    }
  }

  return (
    <main className="dashboard">
      <section
        id="agenda-section"
        className="appointments-page"
        aria-labelledby="appointments-page-title"
      >
        <header className="appointments-page__heading">
          <div>
            <p>Organização pessoal</p>
            <h1 id="appointments-page-title">Agenda</h1>
          </div>
          <button
            className="management-add-button"
            type="button"
            onClick={() => setDialog({ mode: 'create' })}
          >
            <span aria-hidden="true">+</span>
            Adicionar compromisso
          </button>
        </header>

        <div className="management-toolbar">
          <SortControls
            field={sortField}
            direction={sortDirection}
            options={appointmentSortOptions}
            onFieldChange={setSortField}
            onDirectionChange={setSortDirection}
          />
          <span>
            {sortedAppointments.length}{' '}
            {sortedAppointments.length === 1 ? 'compromisso' : 'compromissos'}
          </span>
        </div>

        {sortedAppointments.length > 0 ? (
          <div className="appointments-page__grid">
            {sortedAppointments.map((appointment) => (
              <div className="appointment-entry" key={appointment.id}>
                <AppointmentCard appointment={appointment} />
                <RecordActions
                  label={appointment.title}
                  onEdit={() => setDialog({ mode: 'edit', appointment })}
                  onRemove={() => removeAppointment(appointment)}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="appointments-page__empty">
            Nenhum compromisso cadastrado. Adicione o primeiro à sua agenda.
          </p>
        )}
      </section>
      {dialog && (
        <AppointmentForm
          appointment={dialog.mode === 'edit' ? dialog.appointment : undefined}
          onClose={() => setDialog(null)}
          onSave={saveAppointment}
        />
      )}
    </main>
  );
}
