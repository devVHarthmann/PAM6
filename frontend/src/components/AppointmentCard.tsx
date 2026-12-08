import { useEffect, useState } from 'react';
import type { Appointment } from '../types/dashboard';

interface AppointmentCardProps {
  appointment: Appointment;
}

function getAppointmentDate(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);

  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  })
    .format(date)
    .replace(/\./g, '');
}

export function AppointmentCard({ appointment }: AppointmentCardProps) {
  const [appointmentDate, setAppointmentDate] = useState('');

  useEffect(() => {
    setAppointmentDate(getAppointmentDate(appointment.daysFromNow));
  }, [appointment.daysFromNow]);

  return (
    <article
      className="appointment-card"
      data-category={appointment.category}
    >
      <div className="appointment-card__topline">
        <span className="appointment-card__date" aria-hidden={!appointmentDate}>
          {appointmentDate || '\u00a0'}
        </span>
        <span className="appointment-card__time">{appointment.time}</span>
      </div>
      <h3>{appointment.title}</h3>
      <p>{appointment.description}</p>
      <span className="appointment-card__category">{appointment.category}</span>
    </article>
  );
}
