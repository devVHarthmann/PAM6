import { useState } from 'react';
import type { Appointment } from '../types/dashboard';

type AppointmentDraft = Omit<Appointment, 'id'>;
type AppointmentFormValues = AppointmentDraft;

interface AppointmentFormProps {
  appointment?: Appointment;
  onClose: () => void;
  onSave: (appointment: AppointmentDraft) => Promise<void>;
}

function getToday(): string {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function AppointmentForm({
  appointment,
  onClose,
  onSave,
}: AppointmentFormProps) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<AppointmentFormValues>(() => ({
    title: appointment?.title ?? '',
    description: appointment?.description ?? '',
    date: appointment?.date ?? getToday(),
    time: appointment?.time ?? '09:00',
    endTime: appointment?.endTime ?? '10:00',
    location: appointment?.location ?? '',
  }));

  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (form.endTime <= form.time) {
      setError('O horário de término precisa ser posterior ao início.');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description.trim(),
        date: form.date,
        time: form.time,
        endTime: form.endTime,
        location: form.location.trim(),
      });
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
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form className="appointment-form" onSubmit={submitForm}>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <label>
            Título
            <input
              autoFocus
              required
              maxLength={80}
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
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
                  setForm((current) => ({
                    ...current,
                    date: event.target.value,
                  }))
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
                  setForm((current) => ({
                    ...current,
                    time: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Término
              <input
                required
                type="time"
                value={form.endTime}
                min={form.time}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    endTime: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <label>
            Localização
            <input
              maxLength={180}
              value={form.location}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  location: event.target.value,
                }))
              }
              placeholder="Ex.: Clínica ou endereço"
            />
          </label>

          <div className="appointment-form__actions">
            <button type="button" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button
              className="appointment-form__submit"
              type="submit"
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar compromisso'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
