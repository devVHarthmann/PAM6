import type { User } from '../types/dashboard';

interface ProfilePageProps {
  user: User;
}

function ProfileIcon({ name }: { name: 'phone' | 'email' | 'location' }) {
  if (name === 'phone') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8.2 3.5H5.8A2.3 2.3 0 0 0 3.5 5.8c0 8.1 6.6 14.7 14.7 14.7a2.3 2.3 0 0 0 2.3-2.3v-2.4l-4.2-1-1.1 2.2a10.6 10.6 0 0 1-6.5-6.5l2.2-1.1-1-4.2Z" />
      </svg>
    );
  }

  if (name === 'email') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    );
  }

  if (name === 'location') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
    </svg>
  );
}

export function ProfilePage({ user }: ProfilePageProps) {
  const initials = user.fullName
    .split(' ')
    .map((name) => name[0])
    .slice(0, 2)
    .join('');

  return (
    <main className="dashboard profile-page">
      <header className="profile-page__heading">
        <div>
          <p>Informações pessoais</p>
          <h1>Meu perfil</h1>
        </div>
      </header>

      <section className="profile-hero" aria-label="Resumo do perfil">
        <div className="profile-hero__banner" aria-hidden="true" />
        <div className="profile-hero__content">
          <div
            className="profile-avatar"
            aria-label={`Avatar de ${user.fullName}`}
          >
            {initials}
          </div>
          <div className="profile-identity">
            <h2>{user.fullName}</h2>
            <p>@{user.username}</p>
            <span>{user.timezone}</span>
          </div>
          <span className="profile-status">
            <span aria-hidden="true" />
            {user.active ? 'Perfil ativo' : 'Perfil inativo'}
          </span>
        </div>
      </section>

      <div className="profile-layout">
        <section className="profile-card profile-card--about">
          <div className="profile-card__heading">
            <h2>Conta</h2>
          </div>
          <p className="profile-bio">
            {user.emailVerified
              ? 'Seu e-mail está verificado.'
              : 'Seu e-mail ainda não foi verificado.'}
          </p>
        </section>

        <section className="profile-card">
          <div className="profile-card__heading">
            <h2>Contato</h2>
          </div>
          <div className="profile-contact-list">
            {user.phone && (
              <a href={`tel:${user.phone.replace(/[^\d+]/g, '')}`}>
                <span className="profile-contact__icon">
                  <ProfileIcon name="phone" />
                </span>
                <span>
                  <small>Telefone</small>
                  <strong>{user.phone}</strong>
                </span>
              </a>
            )}
            <a href={`mailto:${user.email}`}>
              <span className="profile-contact__icon">
                <ProfileIcon name="email" />
              </span>
              <span>
                <small>E-mail</small>
                <strong>{user.email}</strong>
              </span>
            </a>
            <div>
              <span className="profile-contact__icon">
                <ProfileIcon name="location" />
              </span>
              <span>
                <small>Fuso horário</small>
                <strong>{user.timezone}</strong>
              </span>
            </div>
          </div>
        </section>

        <section className="profile-card profile-card--details">
          <div className="profile-card__heading">
            <h2>Detalhes</h2>
          </div>
          <dl className="profile-details">
            <div>
              <dt>Usuário</dt>
              <dd>{user.username}</dd>
            </div>
            <div>
              <dt>Membro desde</dt>
              <dd>{user.memberSince}</dd>
            </div>
            <div>
              <dt>Fuso horário</dt>
              <dd>{user.timezone}</dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
