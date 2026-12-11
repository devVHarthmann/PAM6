import type { Appointment } from '../types/dashboard';

interface AppointmentCardProps {
  appointment: Appointment;
}

function formatAppointmentDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(/\./g, '');
}

export function AppointmentCard({ appointment }: AppointmentCardProps) {
  return (
    <article className="appointment-card" data-category={appointment.location}>
      <div className="appointment-card__topline">
        <span className="appointment-card__date">
          {formatAppointmentDate(appointment.date)}
        </span>
        <span className="appointment-card__time">{appointment.time}</span>
      </div>
      <h3>{appointment.title}</h3>
      <p>{appointment.description}</p>
      {appointment.location && (
        <span className="appointment-card__category">
          {appointment.location}
        </span>
      )}
    </article>
  );
}
