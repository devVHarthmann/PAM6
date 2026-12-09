'use client';

import Link from 'next/link';
import { useState } from 'react';
import { apiFetch, type AuthUser } from '../api/api';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const registering = mode === 'register';
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const payload = registering
      ? {
          username: String(formData.get('username')).trim(),
          nome: String(formData.get('nome')).trim(),
          email: String(formData.get('email')).trim(),
          telefone: String(formData.get('telefone')).trim() || undefined,
          password: String(formData.get('password')),
        }
      : {
          email: String(formData.get('email')).trim(),
          password: String(formData.get('password')),
        };

    try {
      await apiFetch<AuthUser>(
        `/api/auth/${registering ? 'register' : 'login'}`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );
      window.location.replace('/');
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Não foi possível autenticar.',
      );
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/">
          Bill Manager
        </Link>
        <p className="auth-eyebrow">Gestão financeira pessoal</p>
        <h1 id="auth-title">
          {registering ? 'Crie sua conta' : 'Bem-vindo de volta'}
        </h1>
        <p className="auth-intro">
          {registering
            ? 'Cadastre-se para organizar sua agenda e suas finanças.'
            : 'Entre para acessar seus dados e compromissos.'}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {registering && (
            <>
              <label>
                Nome de usuário
                <input
                  autoComplete="username"
                  name="username"
                  minLength={3}
                  maxLength={40}
                  pattern="[a-zA-Z0-9_.-]+"
                  required
                />
              </label>
              <label>
                Nome completo
                <input
                  autoComplete="name"
                  name="nome"
                  minLength={2}
                  maxLength={120}
                  required
                />
              </label>
            </>
          )}
          <label>
            E-mail
            <input
              autoComplete="email"
              name="email"
              type="email"
              maxLength={255}
              required
            />
          </label>
          {registering && (
            <label>
              Telefone <span>(opcional)</span>
              <input
                autoComplete="tel"
                name="telefone"
                type="tel"
                maxLength={30}
              />
            </label>
          )}
          <label>
            Senha
            <input
              autoComplete={registering ? 'new-password' : 'current-password'}
              name="password"
              type="password"
              minLength={registering ? 10 : 1}
              maxLength={128}
              required
            />
            {registering && <small>Use pelo menos 10 caracteres.</small>}
          </label>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Aguarde...' : registering ? 'Criar conta' : 'Entrar'}
          </button>
        </form>

        <p className="auth-switch">
          {registering ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}{' '}
          <Link href={registering ? '/login' : '/register'}>
            {registering ? 'Entrar' : 'Cadastre-se'}
          </Link>
        </p>
      </section>
    </main>
  );
}
