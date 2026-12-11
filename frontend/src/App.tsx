'use client';

import { useEffect, useState } from 'react';
import {
  ApiError,
  apiFetch,
  apiList,
  dashboardApi,
  type AuthUser,
} from './api/api';
import { AppointmentsPage } from './components/AppointmentsPage';
import { BillsPage } from './components/BillsPage';
import { ChartsPage } from './components/ChartsPage';
import { ExpensesDashboard } from './components/ExpensesDashboard';
import { ExpensesPage } from './components/ExpensesPage';
import { IncomePage } from './components/IncomePage';
import { Header } from './components/Header';
import { GoalsPage } from './components/GoalsPage';
import { Sidebar } from './components/Sidebar';
import type { NavigationView } from './types/navigation';
import { UpcomingAppointments } from './components/UpcomingAppointments';
import type { Appointment, Expense, Income } from './types/dashboard';
import { ProfilePage } from './components/ProfilePage';

type Theme = 'light' | 'dark';

interface AppProps {
  activeView: NavigationView;
}

interface ApiAppointment {
  id: string;
  titulo: string;
  descricao: string | null;
  inicio: string;
  fim: string;
  status: string;
  localizacao: string | null;
}

interface ApiExpense {
  id: string;
  titulo: string;
  valor: string | number;
  data: string;
  categoria: string | null;
  tipo: 'despesa' | 'receita';
}

interface DashboardSummary {
  despesas: number;
  receitas: number;
  saldo: number;
  dividasPendentes: number;
  contasPendentes: number;
}

function localDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function localTime(date: Date): string {
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${hour}:${minute}`;
}

function mapAppointment(record: ApiAppointment): Appointment {
  const start = new Date(record.inicio);
  const end = new Date(record.fim);
  return {
    id: record.id,
    title: record.titulo,
    description: record.descricao ?? '',
    date: localDate(start),
    time: localTime(start),
    endTime: localTime(end),
    location: record.localizacao ?? '',
  };
}

function mapExpense(record: ApiExpense): Expense {
  return {
    id: record.id,
    title: record.titulo,
    category: record.categoria ?? 'Outros',
    date: record.data,
    amount: Number(record.valor),
  };
}

function mapIncome(record: ApiExpense): Income {
  return {
    id: record.id,
    title: record.titulo,
    category: record.categoria ?? 'Outros',
    date: record.data,
    amount: Number(record.valor),
  };
}

function mapUser(user: AuthUser) {
  const fullName = user.nome;
  return {
    id: user.id,
    username: user.username,
    firstName: fullName.split(/\s+/)[0] ?? fullName,
    fullName,
    email: user.email,
    phone: user.telefone,
    emailVerified: user.emailVerificado,
    active: user.ativo,
    timezone: user.timezone,
    memberSince: new Intl.DateTimeFormat('pt-BR', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(user.criadoEm)),
  };
}

function spendingByCategory(expenses: Expense[]) {
  const now = new Date();
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const colors = ['#247f72', '#e6a349', '#5479c8', '#d86776', '#777a80'];
  const totals = new Map<string, number>();
  for (const expense of expenses) {
    if (expense.date.startsWith(monthPrefix)) {
      totals.set(
        expense.category,
        (totals.get(expense.category) ?? 0) + expense.amount,
      );
    }
  }
  return [...totals].map(([category, amount], index) => ({
    category,
    amount,
    color: colors[index % colors.length],
  }));
}

function toIsoDateTime(date: string, time: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute).toISOString();
}

function App({ activeView }: AppProps) {
  const [user, setUser] = useState<ReturnType<typeof mapUser> | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [theme, setTheme] = useState<Theme>('light');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('bill-manager-theme');
    const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';
    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [
          currentUser,
          appointmentRecords,
          expenseRecords,
          dashboardSummary,
        ] = await Promise.all([
          apiFetch<AuthUser>('/api/auth/session'),
          apiList<ApiAppointment>('/api/backend/compromissos'),
          apiList<ApiExpense>('/api/backend/lancamentos'),
          apiFetch<DashboardSummary>('/api/backend/dashboard/resumo'),
        ]);
        if (!active) return;
        setUser(mapUser(currentUser));
        setAppointments(
          appointmentRecords
            .filter((appointment) => appointment.status !== 'cancelado')
            .map(mapAppointment),
        );
        setExpenses(
          expenseRecords
            .filter((expense) => expense.tipo === 'despesa')
            .map(mapExpense),
        );
        setIncomes(
          expenseRecords
            .filter((expense) => expense.tipo === 'receita')
            .map(mapIncome),
        );
        setSummary(dashboardSummary);
      } catch (reason) {
        if (!active) return;
        if (reason instanceof ApiError && reason.status === 401) {
          window.location.replace('/login');
          return;
        }
        setError(
          reason instanceof Error
            ? reason.message
            : 'Não foi possível carregar os dados.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadData();
    return () => {
      active = false;
    };
  }, []);

  async function refreshSummary() {
    const now = new Date();
    try {
      setSummary(
        await dashboardApi.summary(
          now.getFullYear(),
          now.getMonth() + 1,
        ),
      );
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `O lançamento foi salvo, mas o resumo não pôde ser atualizado: ${reason.message}`
          : 'O lançamento foi salvo, mas o resumo não pôde ser atualizado.',
      );
    }
  }

  async function saveAppointment(
    appointment: Omit<Appointment, 'id'>,
    id?: string,
  ): Promise<void> {
    const payload = {
      titulo: appointment.title,
      descricao: appointment.description,
      inicio: toIsoDateTime(appointment.date, appointment.time),
      fim: toIsoDateTime(appointment.date, appointment.endTime),
      localizacao: appointment.location || undefined,
    };
    const record = await apiFetch<ApiAppointment>(
      id ? `/api/backend/compromissos/${id}` : '/api/backend/compromissos',
      {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      },
    );
    const savedAppointment = mapAppointment(record);
    setAppointments((current) =>
      id
        ? current.map((item) => (item.id === id ? savedAppointment : item))
        : [savedAppointment, ...current],
    );
  }

  async function saveExpense(
    expense: Omit<Expense, 'id'>,
    id?: string,
  ): Promise<void> {
    const payload = {
      titulo: expense.title,
      valor: expense.amount,
      data: expense.date,
      tipo: 'despesa',
      categoria: expense.category,
    };
    const record = await apiFetch<ApiExpense>(
      id ? `/api/backend/lancamentos/${id}` : '/api/backend/lancamentos',
      {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      },
    );
    const savedExpense = mapExpense(record);
    setExpenses((current) =>
      id
        ? current.map((item) => (item.id === id ? savedExpense : item))
        : [savedExpense, ...current],
    );
    await refreshSummary();
  }

  async function saveIncome(
    income: Omit<Income, 'id'>,
    id?: string,
  ): Promise<void> {
    const payload = {
      titulo: income.title,
      valor: income.amount,
      data: income.date,
      tipo: 'receita',
      categoria: income.category,
    };
    const record = await apiFetch<ApiExpense>(
      id ? `/api/backend/lancamentos/${id}` : '/api/backend/lancamentos',
      {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      },
    );
    const savedIncome = mapIncome(record);
    setIncomes((current) =>
      id
        ? current.map((item) => (item.id === id ? savedIncome : item))
        : [savedIncome, ...current],
    );
    await refreshSummary();
  }

  async function removeAppointment(id: string): Promise<void> {
    try {
      await apiFetch(`/api/backend/compromissos/${id}`, { method: 'DELETE' });
      setAppointments((current) => current.filter((item) => item.id !== id));
      setError('');
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Não foi possível remover.',
      );
    }
  }

  async function removeExpense(id: string): Promise<void> {
    try {
      await apiFetch(`/api/backend/lancamentos/${id}`, { method: 'DELETE' });
      setExpenses((current) => current.filter((item) => item.id !== id));
      setError('');
      await refreshSummary();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Não foi possível remover.',
      );
    }
  }

  async function removeIncome(id: string): Promise<void> {
    try {
      await apiFetch(`/api/backend/lancamentos/${id}`, { method: 'DELETE' });
      setIncomes((current) => current.filter((item) => item.id !== id));
      setError('');
      await refreshSummary();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Não foi possível remover.',
      );
    }
  }

  async function signOut() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
      window.location.replace('/login');
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Não foi possível sair.',
      );
    }
  }

  if (loading) {
    return <main className="app-loading">Carregando sua conta...</main>;
  }

  if (!user) {
    return (
      <main className="app-loading" role="alert">
        <p>{error || 'Não foi possível carregar sua conta.'}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Tentar novamente
        </button>
      </main>
    );
  }

  const categories = spendingByCategory(expenses);

  return (
    <div className="app-shell" data-theme={theme}>
      <Sidebar activeView={activeView} />
      <div className="app-content">
        <Header
          user={user}
          theme={theme}
          onSignOut={signOut}
          onToggleTheme={() => {
            const nextTheme = theme === 'dark' ? 'light' : 'dark';
            setTheme(nextTheme);
            document.documentElement.dataset.theme = nextTheme;
            window.localStorage.setItem('bill-manager-theme', nextTheme);
          }}
        />
        {error && (
          <div className="app-error" role="alert">
            {error}
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Fechar mensagem"
            >
              ×
            </button>
          </div>
        )}
        {activeView === 'dashboard' && (
          <main className="dashboard">
            {summary && (
              <section
                className="financial-summary"
                aria-label="Resumo financeiro"
              >
                <article>
                  <span>Despesas do mês</span>
                  <strong>
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    }).format(summary.despesas)}
                  </strong>
                </article>
                <article>
                  <span>Receitas do mês</span>
                  <strong>
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    }).format(summary.receitas)}
                  </strong>
                </article>
                <article>
                  <span>Saldo do mês</span>
                  <strong>
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    }).format(summary.saldo)}
                  </strong>
                </article>
                <article>
                  <span>Contas e dívidas pendentes</span>
                  <strong>
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    }).format(
                      summary.contasPendentes + summary.dividasPendentes,
                    )}
                  </strong>
                </article>
              </section>
            )}
            <UpcomingAppointments appointments={appointments} />
            <ExpensesDashboard
              expenses={expenses}
              spendingByCategory={categories}
            />
          </main>
        )}
        {activeView === 'expenses' && (
          <ExpensesPage
            expenses={expenses}
            spendingByCategory={categories}
            onSave={saveExpense}
            onRemove={removeExpense}
          />
        )}
        {activeView === 'income' && (
          <IncomePage
            incomes={incomes}
            onSave={saveIncome}
            onRemove={removeIncome}
          />
        )}
        {activeView === 'agenda' && (
          <AppointmentsPage
            appointments={appointments}
            onSave={saveAppointment}
            onRemove={removeAppointment}
          />
        )}
        {activeView === 'bills' && <BillsPage />}
        {activeView === 'goals' && <GoalsPage />}
        {activeView === 'settings' && <ProfilePage user={user} />}
        {activeView === 'charts' && <ChartsPage />}
      </div>
    </div>
  );
}

export default App;
