import type { Appointment } from '../types/dashboard';
import { AppointmentCard } from './AppointmentCard';

interface UpcomingAppointmentsProps {
  appointments: Appointment[];
}

export function UpcomingAppointments({
  appointments,
}: UpcomingAppointmentsProps) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const nextAppointments = [...appointments]
    .filter((appointment) => appointment.date >= today)
    .sort((first, second) => first.date.localeCompare(second.date))
    .slice(0, 3);

  return (
    <section
      id="agenda-section"
      className="appointments-section"
      aria-labelledby="appointments-title"
    >
      <div className="section-heading">
        <h2 id="appointments-title">Próximos compromissos</h2>
        <span className="section-heading__count">
          {nextAppointments.length} próximos
        </span>
      </div>
      <div className="appointments-grid">
        {nextAppointments.map((appointment) => (
          <AppointmentCard key={appointment.id} appointment={appointment} />
        ))}
      </div>
    </section>
  );
}
