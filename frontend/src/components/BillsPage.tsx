'use client';

import { useEffect, useState } from 'react';
import {
  accountsApi,
  type AccountInput,
  type AccountPayment,
  type ApiAccount,
  type RegisterPaymentInput,
} from '../api/api';
import {
  SortControls,
  type SortDirection,
  type SortOption,
} from './SortControls';

type AccountDialog =
  { mode: 'create' } | { mode: 'edit'; account: ApiAccount } | null;
type AccountSortField =
  | 'title'
  | 'category'
  | 'type'
  | 'status'
  | 'date'
  | 'amount'
  | 'remaining';
type PaymentSortField = 'date' | 'amount' | 'method';

const accountSortOptions: readonly SortOption<AccountSortField>[] = [
  { value: 'title', label: 'Título alfabético' },
  { value: 'category', label: 'Categoria' },
  { value: 'type', label: 'Tipo' },
  { value: 'status', label: 'Status' },
  { value: 'date', label: 'Vencimento' },
  { value: 'amount', label: 'Valor total' },
  { value: 'remaining', label: 'Saldo restante' },
];

const paymentSortOptions: readonly SortOption<PaymentSortField>[] = [
  { value: 'date', label: 'Data do pagamento' },
  { value: 'amount', label: 'Valor' },
  { value: 'method', label: 'Método' },
];

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function today(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(new Date(`${value}T12:00:00Z`))
    .replace(/\./g, '');
}

function statusLabel(status: ApiAccount['statusExibicao']): string {
  const labels = {
    pendente: 'Pendente',
    atrasada: 'Atrasada',
    paga: 'Paga',
    cancelada: 'Cancelada',
  };
  return labels[status];
}

interface AccountFormProps {
  account?: ApiAccount;
  onClose: () => void;
  onSave: (input: AccountInput) => Promise<void>;
}

function AccountForm({ account, onClose, onSave }: AccountFormProps) {
  const [title, setTitle] = useState(account?.titulo ?? '');
  const [description, setDescription] = useState(account?.descricao ?? '');
  const [amount, setAmount] = useState(account ? Number(account.valor) : 0);
  const [dueDate, setDueDate] = useState(account?.vencimento ?? today());
  const [category, setCategory] = useState(account?.categoria ?? '');
  const [type, setType] = useState<AccountInput['tipo']>(
    account?.tipo ?? 'conta',
  );
  const [recurring, setRecurring] = useState(false);
  const [recurrenceEnd, setRecurrenceEnd] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const input: AccountInput = {
      titulo: title.trim(),
      descricao: description.trim() || undefined,
      valor: amount,
      vencimento: dueDate,
      tipo: type,
      categoria: category.trim() || undefined,
      ...(account
        ? {}
        : {
            recorrenteMensal: recurring,
            recorrenciaTerminaEm: recurring
              ? recurrenceEnd || undefined
              : undefined,
          }),
    };
    try {
      await onSave(input);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Não foi possível salvar.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="management-backdrop" role="presentation">
      <section
        className="management-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-form-title"
      >
        <header className="management-dialog__heading">
          <div>
            <p>Contas e dívidas</p>
            <h2 id="account-form-title">
              {account ? 'Editar registro' : 'Adicionar registro'}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>
        <form className="management-form" onSubmit={submit}>
          {error && (
            <p className="management-error" role="alert">
              {error}
            </p>
          )}
          <label>
            Título
            <input
              autoFocus
              required
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label>
            Descrição
            <textarea
              maxLength={5000}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <div className="management-form__row">
            <label>
              Valor
              <input
                type="number"
                required
                min="0.01"
                max="9999999999.99"
                step="0.01"
                value={amount || ''}
                onChange={(event) => setAmount(Number(event.target.value))}
              />
            </label>
            <label>
              Vencimento
              <input
                type="date"
                required
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </label>
          </div>
          <div className="management-form__row">
            <label>
              Tipo
              <select
                value={type}
                onChange={(event) =>
                  setType(event.target.value as AccountInput['tipo'])
                }
              >
                <option value="conta">Conta</option>
                <option value="divida">Dívida</option>
              </select>
            </label>
            <label>
              Categoria
              <input
                maxLength={60}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Ex.: moradia"
              />
            </label>
          </div>
          {!account && (
            <fieldset className="management-form__recurrence">
              <label className="management-checkbox">
                <input
                  type="checkbox"
                  checked={recurring}
                  onChange={(event) => setRecurring(event.target.checked)}
                />
                Repetir mensalmente
              </label>
              {recurring && (
                <label>
                  Último vencimento (opcional)
                  <input
                    type="date"
                    min={dueDate}
                    value={recurrenceEnd}
                    onChange={(event) => setRecurrenceEnd(event.target.value)}
                  />
                </label>
              )}
            </fieldset>
          )}
          <footer className="management-form__actions">
            <button type="button" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button
              type="submit"
              className="management-primary"
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

interface PaymentFormProps {
  account: ApiAccount;
  onClose: () => void;
  onSave: (input: RegisterPaymentInput) => Promise<void>;
}

function PaymentForm({ account, onClose, onSave }: PaymentFormProps) {
  const remaining = Number(account.valor) - Number(account.valorPago);
  const [amount, setAmount] = useState(remaining);
  const [method, setMethod] = useState('pix');
  const [observacao, setObservacao] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave({
        valor: amount,
        pagoEm: new Date().toISOString(),
        metodo: method,
        observacao: observacao.trim() || undefined,
      });
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Não foi possível registrar o pagamento.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="management-backdrop" role="presentation">
      <section
        className="management-dialog management-dialog--narrow"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-form-title"
      >
        <header className="management-dialog__heading">
          <div>
            <p>{account.titulo}</p>
            <h2 id="payment-form-title">Registrar pagamento</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>
        <form className="management-form" onSubmit={submit}>
          <p className="management-help">
            Saldo restante: <strong>{currency.format(remaining)}</strong>
          </p>
          {error && (
            <p className="management-error" role="alert">
              {error}
            </p>
          )}
          <label>
            Valor pago
            <input
              type="number"
              required
              min="0.01"
              max={remaining.toFixed(2)}
              step="0.01"
              value={amount || ''}
              onChange={(event) => setAmount(Number(event.target.value))}
            />
          </label>
          <label>
            Método
            <input
              maxLength={30}
              value={method}
              onChange={(event) => setMethod(event.target.value)}
            />
          </label>
          <label>
            Observação
            <textarea
              maxLength={2000}
              rows={2}
              value={observacao}
              onChange={(event) => setObservacao(event.target.value)}
            />
          </label>
          <footer className="management-form__actions">
            <button type="button" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button
              type="submit"
              className="management-primary"
              disabled={saving}
            >
              {saving ? 'Registrando...' : 'Registrar'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

interface PaymentHistoryProps {
  account: ApiAccount;
  payments: AccountPayment[];
  onClose: () => void;
}

function PaymentHistory({ account, payments, onClose }: PaymentHistoryProps) {
  const [sortField, setSortField] = useState<PaymentSortField>('date');
  const [sortDirection, setSortDirection] =
    useState<SortDirection>('desc');
  const sortedPayments = [...payments].sort((first, second) => {
    const comparison =
      sortField === 'amount'
        ? Number(first.valor) - Number(second.valor)
        : (sortField === 'date' ? first.pagoEm : first.metodo ?? '').localeCompare(
            sortField === 'date' ? second.pagoEm : second.metodo ?? '',
            'pt-BR',
            { sensitivity: 'base', numeric: true },
          );
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  return (
    <div className="management-backdrop" role="presentation">
      <section
        className="management-dialog management-dialog--narrow"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-history-title"
      >
        <header className="management-dialog__heading">
          <div>
            <p>{account.titulo}</p>
            <h2 id="payment-history-title">Histórico de pagamentos</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>
        {sortedPayments.length ? (
          <>
            <SortControls
              field={sortField}
              direction={sortDirection}
              options={paymentSortOptions}
              onFieldChange={setSortField}
              onDirectionChange={setSortDirection}
            />
            <ul className="payment-history">
              {sortedPayments.map((payment) => (
                <li key={payment.id}>
                  <div>
                    <strong>{currency.format(Number(payment.valor))}</strong>
                    <span>{payment.metodo || 'Método não informado'}</span>
                  </div>
                  <time dateTime={payment.pagoEm}>
                    {new Intl.DateTimeFormat('pt-BR', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(payment.pagoEm))}
                  </time>
                  {payment.observacao && <p>{payment.observacao}</p>}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="management-empty">Nenhum pagamento registrado.</p>
        )}
      </section>
    </div>
  );
}

export function BillsPage() {
  const [accounts, setAccounts] = useState<ApiAccount[]>([]);
  const [dialog, setDialog] = useState<AccountDialog>(null);
  const [paymentTarget, setPaymentTarget] = useState<ApiAccount | null>(null);
  const [history, setHistory] = useState<{
    account: ApiAccount;
    payments: AccountPayment[];
  } | null>(null);
  const [filter, setFilter] = useState<'todas' | 'conta' | 'divida'>('todas');
  const [sortField, setSortField] = useState<AccountSortField>('date');
  const [sortDirection, setSortDirection] =
    useState<SortDirection>('asc');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function reload() {
    setAccounts(await accountsApi.list());
  }

  useEffect(() => {
    let active = true;
    accountsApi
      .list()
      .then((items) => {
        if (active) setAccounts(items);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : 'Não foi possível carregar as contas.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveAccount(input: AccountInput) {
    setBusy(true);
    try {
      if (dialog?.mode === 'edit') {
        await accountsApi.update(dialog.account.id, input);
      } else {
        await accountsApi.create(input);
      }
      await reload();
      setDialog(null);
      setError('');
    } finally {
      setBusy(false);
    }
  }

  async function registerPayment(input: RegisterPaymentInput) {
    if (!paymentTarget) return;
    setBusy(true);
    try {
      await accountsApi.registerPayment(paymentTarget.id, input);
      await reload();
      setPaymentTarget(null);
      setError('');
    } finally {
      setBusy(false);
    }
  }

  async function runAction(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await action();
      await reload();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Não foi possível concluir.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function showHistory(account: ApiAccount) {
    setBusy(true);
    setError('');
    try {
      const payments = await accountsApi.listPayments(account.id);
      setHistory({ account, payments });
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Não foi possível carregar os pagamentos.',
      );
    } finally {
      setBusy(false);
    }
  }

  const visibleAccounts = accounts
    .filter((account) => filter === 'todas' || account.tipo === filter)
    .sort((first, second) => {
      let comparison: number;
      if (sortField === 'amount') {
        comparison = Number(first.valor) - Number(second.valor);
      } else if (sortField === 'remaining') {
        comparison =
          Number(first.valor) -
          Number(first.valorPago) -
          (Number(second.valor) - Number(second.valorPago));
      } else {
        const getValue = (account: ApiAccount) => {
          switch (sortField) {
            case 'title':
              return account.titulo;
            case 'category':
              return account.categoria ?? '';
            case 'type':
              return account.tipo;
            case 'status':
              return statusLabel(account.statusExibicao);
            case 'date':
              return account.vencimento;
          }
        };
        comparison = getValue(first).localeCompare(getValue(second), 'pt-BR', {
          sensitivity: 'base',
          numeric: true,
        });
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  return (
    <main className="management-page">
      <header className="management-page__heading">
        <div>
          <p>Organização financeira</p>
          <h1>Contas e dívidas</h1>
        </div>
        <button
          className="management-add-button"
          type="button"
          onClick={() => setDialog({ mode: 'create' })}
        >
          <span aria-hidden="true">+</span>Adicionar registro
        </button>
      </header>

      {error && (
        <p className="management-error management-error--banner" role="alert">
          {error}
        </p>
      )}
      <div className="management-toolbar">
        <label>
          Exibir
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as typeof filter)}
          >
            <option value="todas">Todas</option>
            <option value="conta">Contas</option>
            <option value="divida">Dívidas</option>
          </select>
        </label>
        <SortControls
          field={sortField}
          direction={sortDirection}
          options={accountSortOptions}
          onFieldChange={setSortField}
          onDirectionChange={setSortDirection}
        />
        <span>{visibleAccounts.length} registros</span>
      </div>

      {loading ? (
        <p className="management-empty">Carregando contas...</p>
      ) : visibleAccounts.length ? (
        <div className="bill-list">
          {visibleAccounts.map((account) => {
            const remaining = Number(account.valor) - Number(account.valorPago);
            const recurring = Boolean(account.recorrencia);
            const recurrenceId = account.recorrencia?.id;
            return (
              <article className="bill-card" key={account.id}>
                <div className="bill-card__main">
                  <div className="bill-card__title">
                    <div>
                      <span className="bill-card__kind">
                        {account.tipo === 'divida' ? 'Dívida' : 'Conta'}
                        {account.categoria && ` · ${account.categoria}`}
                      </span>
                      <h2>{account.titulo}</h2>
                    </div>
                    <span
                      className={`bill-status bill-status--${account.statusExibicao}`}
                    >
                      {statusLabel(account.statusExibicao)}
                    </span>
                  </div>
                  {account.descricao && <p>{account.descricao}</p>}
                  <div className="bill-card__metrics">
                    <span>
                      Vencimento{' '}
                      <strong>{formatDate(account.vencimento)}</strong>
                    </span>
                    <span>
                      Valor{' '}
                      <strong>{currency.format(Number(account.valor))}</strong>
                    </span>
                    <span>
                      Pago{' '}
                      <strong>
                        {currency.format(Number(account.valorPago))}
                      </strong>
                    </span>
                    <span>
                      Saldo <strong>{currency.format(remaining)}</strong>
                    </span>
                  </div>
                  {recurring && (
                    <p className="bill-card__recurring">
                      Recorrência mensal ·{' '}
                      {account.recorrencia?.ativa ? 'ativa' : 'desativada'}
                    </p>
                  )}
                  <div className="bill-card__actions">
                    {remaining > 0 && account.status !== 'cancelada' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setPaymentTarget(account)}
                      >
                        Registrar pagamento
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void showHistory(account)}
                    >
                      Histórico
                    </button>
                    {account.status === 'cancelada' ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void runAction(() =>
                            accountsApi.reactivate(account.id),
                          )
                        }
                      >
                        Reativar
                      </button>
                    ) : account.status !== 'paga' ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(`Cancelar "${account.titulo}"?`)) {
                            void runAction(() =>
                              accountsApi.cancel(account.id),
                            );
                          }
                        }}
                      >
                        Cancelar conta
                      </button>
                    ) : null}
                    {!recurring && account.status !== 'cancelada' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDialog({ mode: 'edit', account })}
                      >
                        Editar
                      </button>
                    )}
                    {recurring &&
                      account.recorrencia?.ativa &&
                      recurrenceId && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            if (
                              window.confirm(
                                'Desativar as próximas ocorrências?',
                              )
                            ) {
                              void runAction(() =>
                                accountsApi.deactivateRecurrence(recurrenceId),
                              );
                            }
                          }}
                        >
                          Desativar recorrência
                        </button>
                      )}
                    {!recurring && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Remover "${account.titulo}" e seu histórico de pagamentos?`,
                            )
                          ) {
                            void runAction(() =>
                              accountsApi.remove(account.id),
                            );
                          }
                        }}
                      >
                        Remover
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="management-empty">
          Nenhuma conta ou dívida cadastrada. Adicione o primeiro registro.
        </p>
      )}

      {dialog && (
        <AccountForm
          key={dialog.mode === 'edit' ? dialog.account.id : 'create'}
          account={dialog.mode === 'edit' ? dialog.account : undefined}
          onClose={() => setDialog(null)}
          onSave={saveAccount}
        />
      )}
      {paymentTarget && (
        <PaymentForm
          key={paymentTarget.id}
          account={paymentTarget}
          onClose={() => setPaymentTarget(null)}
          onSave={registerPayment}
        />
      )}
      {history && (
        <PaymentHistory
          account={history.account}
          payments={history.payments}
          onClose={() => setHistory(null)}
        />
      )}
    </main>
  );
}
