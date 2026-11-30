import type { Appointment } from '../types/dashboard';
import { AppointmentCard } from './AppointmentCard';
import '../css/UpcomingAppointments.css';

interface UpcomingAppointmentsProps {
  appointments: Appointment[];
}

export function UpcomingAppointments({
  appointments,
}: UpcomingAppointmentsProps) {
  const nextAppointments = [...appointments]
    .filter((appointment) => appointment.daysFromNow >= 0)
    .sort((first, second) => first.daysFromNow - second.daysFromNow)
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
