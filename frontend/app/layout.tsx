import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/css/estilo.css';
import '@/css/App.css';
import '@/css/AuthPage.css';
import '@/css/FinancePages.css';
import '@/css/AppointmentCard.css';
import '@/css/AppointmentForm.css';
import '@/css/AppointmentsPage.css';
import '@/css/ExpenseCard.css';
import '@/css/ExpenseForm.css';
import '@/css/ExpensePieChart.css';
import '@/css/ExpensesDashboard.css';
import '@/css/Header.css';
import '@/css/IncomePage.css';
import '@/css/RecordActions.css';
import '@/css/Sidebar.css';
import '@/css/UpcomingAppointments.css';
import '@/css/ProfilePage.css';

export const metadata: Metadata = {
  title: 'Bill Manager',
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
