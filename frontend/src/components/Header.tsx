import type { User } from '../types/dashboard';
import Link from 'next/link';

interface HeaderProps {
  user: User;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSignOut: () => void;
}

export function Header({ user, theme, onToggleTheme, onSignOut }: HeaderProps) {
  return (
    <header className="app-header">
      <a className="brand" href="/" aria-label="Bill Manager, início">
        <span className="brand__mark" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
        <span>Bill Manager</span>
      </a>
      <div className="header-actions">
        <button
          className="theme-toggle"
          type="button"
          aria-label={
            theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'
          }
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          onClick={onToggleTheme}
        >
          {theme === 'dark' ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
            </svg>
          )}
        </button>
        <Link
          className="user-profile"
          href="/settings"
          aria-label={`Abrir perfil de ${user.fullName}`}
        >
          <span className="user-profile__avatar" aria-hidden="true">
            {user.firstName.slice(0, 1)}
          </span>
          <span className="user-profile__name">{user.fullName}</span>
        </Link>
        <button className="sign-out-button" type="button" onClick={onSignOut}>
          Sair
        </button>
      </div>
    </header>
  );
}
