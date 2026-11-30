import { useState } from 'react';
import type { Appointment } from '../types/dashboard';
import '../css/AppointmentForm.css';

type AppointmentDraft = Omit<Appointment, 'id'>;
type AppointmentFormValues = Omit<AppointmentDraft, 'daysFromNow'> & {
  date: string;
};

interface AppointmentFormProps {
  appointment?: Appointment;
  onClose: () => void;
  onSave: (appointment: AppointmentDraft) => void;
}

const categories = ['Saúde', 'Trabalho', 'Pessoal', 'Outro'];

function getDateFromOffset(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function getDaysFromNow(dateValue: string): number {
  const [year, month, day] = dateValue.split('-').map(Number);
  const selectedDate = new Date(year, month - 1, day, 12);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Math.round((selectedDate.getTime() - today.getTime()) / 86_400_000);
}

export function AppointmentForm({
  appointment,
  onClose,
  onSave,
}: AppointmentFormProps) {
  const [form, setForm] = useState<AppointmentFormValues>(() => ({
    title: appointment?.title ?? '',
    description: appointment?.description ?? '',
    date: getDateFromOffset(appointment?.daysFromNow ?? 0),
    time: appointment?.time ?? '09:00',
    category: appointment?.category ?? categories[0],
  }));

  function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      title: form.title.trim(),
      description: form.description.trim(),
      daysFromNow: getDaysFromNow(form.date),
      time: form.time,
      category: form.category,
    });
  }

  return (
    <div
      className="appointment-form-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="appointment-form-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-form-title"
      >
        <div className="appointment-form-dialog__heading">
          <div>
            <p>Agenda</p>
            <h2 id="appointment-form-title">
              {appointment ? 'Editar compromisso' : 'Adicionar compromisso'}
            </h2>
          </div>
          <button
            className="appointment-form-dialog__close"
            type="button"
            aria-label="Fechar formulário"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form className="appointment-form" onSubmit={submitForm}>
          <label>
            Título
            <input
              autoFocus
              required
              maxLength={80}
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
              placeholder="Ex.: Consulta médica"
            />
          </label>

          <label>
            Descrição
            <input
              maxLength={120}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="Local ou observação"
            />
          </label>

          <div className="appointment-form__row">
            <label>
              Data
              <input
                required
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm((current) => ({ ...current, date: event.target.value }))
                }
              />
            </label>
            <label>
              Horário
              <input
                required
                type="time"
                value={form.time}
                onChange={(event) =>
                  setForm((current) => ({ ...current, time: event.target.value }))
                }
              />
            </label>
          </div>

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
              {appointment && !categories.includes(appointment.category) && (
                <option value={appointment.category}>
                  {appointment.category}
                </option>
              )}
            </select>
          </label>

          <div className="appointment-form__actions">
            <button type="button" onClick={onClose}>
              Cancelar
            </button>
            <button className="appointment-form__submit" type="submit">
              Salvar compromisso
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
