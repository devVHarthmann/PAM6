'use client';

import { useEffect, useState } from 'react';
import dashboardData from './data/dashboardData.json';
import { AppointmentsPage } from './components/AppointmentsPage';
import { ExpensesDashboard } from './components/ExpensesDashboard';
import { ExpensesPage } from './components/ExpensesPage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import type { NavigationView } from './types/navigation';
import { UpcomingAppointments } from './components/UpcomingAppointments';
import type { Appointment, Expense } from './types/dashboard';
import { ProfilePage } from './components/ProfilePage';

type Theme = 'light' | 'dark';

interface AppProps {
  activeView: NavigationView;
}

function App({ activeView }: AppProps) {
  const { user, spendingByCategory } = dashboardData;
  const [appointments, setAppointments] = useState<Appointment[]>(
    dashboardData.appointments,
  );
  const [expenses, setExpenses] = useState<Expense[]>(dashboardData.expenses);
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('bill-manager-theme');
    const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';
    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  function saveAppointment(
    appointment: Omit<Appointment, 'id'>,
    id?: string,
  ) {
    setAppointments((current) =>
      id
        ? current.map((item) => (item.id === id ? { ...appointment, id } : item))
        : [{ ...appointment, id: crypto.randomUUID() }, ...current],
    );
  }

  function saveExpense(expense: Omit<Expense, 'id'>, id?: string) {
    setExpenses((current) =>
      id
        ? current.map((item) => (item.id === id ? { ...expense, id } : item))
        : [{ ...expense, id: crypto.randomUUID() }, ...current],
    );
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <Sidebar activeView={activeView} />
      <div className="app-content">
        <Header
          user={user}
          theme={theme}
          onToggleTheme={() => {
            const nextTheme = theme === 'dark' ? 'light' : 'dark';
            setTheme(nextTheme);
            document.documentElement.dataset.theme = nextTheme;
            window.localStorage.setItem('bill-manager-theme', nextTheme);
          }}
        />
        {activeView === 'dashboard' && (
          <main className="dashboard">
            <UpcomingAppointments appointments={appointments} />
            <ExpensesDashboard
              expenses={expenses}
              spendingByCategory={spendingByCategory}
            />
          </main>
        )}
        {activeView === 'expenses' && (
          <ExpensesPage
            expenses={expenses}
            spendingByCategory={spendingByCategory}
            onSave={saveExpense}
            onRemove={(id) =>
              setExpenses((current) =>
                current.filter((expense) => expense.id !== id),
              )
            }
          />
        )}
        {activeView === 'agenda' && (
          <AppointmentsPage
            appointments={appointments}
            onSave={saveAppointment}
            onRemove={(id) =>
              setAppointments((current) =>
                current.filter((appointment) => appointment.id !== id),
              )
            }
          />
        )}
        {activeView === 'settings' && <ProfilePage user={dashboardData.user} />}
        {activeView === 'charts' && (
          <main
            className="empty-page"
            aria-label="Gráficos"
          />
        )}
      </div>
    </div>
  );
}

export default App;
