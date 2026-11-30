import { useEffect, useState } from 'react';
import dashboardData from './data/dashboardData.json';
import './css/App.css';
import { AppointmentsPage } from './components/AppointmentsPage';
import { ExpensesDashboard } from './components/ExpensesDashboard';
import { ExpensesPage } from './components/ExpensesPage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import type { NavigationView } from './components/Sidebar';
import { UpcomingAppointments } from './components/UpcomingAppointments';
import type { Appointment, Expense } from './types/dashboard';

type Theme = 'light' | 'dark';

function App() {
  const { user, spendingByCategory } = dashboardData;
  const [appointments, setAppointments] = useState<Appointment[]>(
    dashboardData.appointments,
  );
  const [expenses, setExpenses] = useState<Expense[]>(dashboardData.expenses);
  const [activeView, setActiveView] =
    useState<NavigationView>('dashboard');
  const [theme, setTheme] = useState<Theme>(() =>
    window.localStorage.getItem('bill-manager-theme') === 'dark'
      ? 'dark'
      : 'light',
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('bill-manager-theme', theme);
  }, [theme]);

  function navigateTo(view: NavigationView) {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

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
      <Sidebar
        activeView={activeView}
        onNavigate={navigateTo}
      />
      <div className="app-content">
        <Header
          user={user}
          theme={theme}
          onToggleTheme={() =>
            setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
          }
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
        {(activeView === 'settings' || activeView === 'charts') && (
          <main
            className="empty-page"
            aria-label={
              activeView === 'settings' ? 'Configurações' : 'Gráficos'
            }
          />
        )}
      </div>
    </div>
  );
}

export default App;
