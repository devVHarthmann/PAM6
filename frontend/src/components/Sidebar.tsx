import '../css/Sidebar.css';

export type NavigationView =
  | 'dashboard'
  | 'agenda'
  | 'expenses'
  | 'settings'
  | 'charts';

interface SidebarProps {
  activeView: NavigationView;
  onNavigate: (view: NavigationView) => void;
}

const navigationItems: Array<{
  id: NavigationView;
  label: string;
  icon: NavigationView;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'expenses', label: 'Gastos', icon: 'expenses' },
  { id: 'agenda', label: 'Agenda', icon: 'agenda' },
  { id: 'settings', label: 'Configurações', icon: 'settings' },
  { id: 'charts', label: 'Gráficos', icon: 'charts' },
];

function NavigationIcon({ name }: { name: NavigationView }) {
  if (name === 'dashboard') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (name === 'agenda') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
        <path d="M7.5 3v4M16.5 3v4M4 9.5h16M8 13h2M14 13h2M8 17h2" />
      </svg>
    );
  }

  if (name === 'expenses') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 6.5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5Z" />
        <path d="M4 6.5 17 4v2.5M15 13h5M16 13v.01" />
      </svg>
    );
  }

  if (name === 'settings') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m9.7 3.8.5-1.3h3.6l.5 1.3 1.3.8 1.3-.2 1.8 3.1-.8 1.1v1.6l.8 1.1-1.8 3.1-1.3-.2-1.3.8-.5 1.3h-3.6l-.5-1.3-1.3-.8-1.3.2-1.8-3.1.8-1.1V8.6l-.8-1.1 1.8-3.1 1.3.2 1.3-.8Z" />
        <circle cx="12" cy="9.4" r="2.6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 20V4M4 20h17" />
      <rect x="7" y="12" width="3" height="5" rx="1" />
      <rect x="13" y="8" width="3" height="9" rx="1" />
      <rect x="19" y="5" width="2" height="12" rx="1" />
    </svg>
  );
}

export function Sidebar({ activeView, onNavigate }: SidebarProps) {
  return (
    <div className="sidebar-dock">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="sidebar__brand-mark" aria-hidden="true">
            B
          </span>
          <span className="sidebar__brand-label">Bill Manager</span>
        </div>
        <nav
          className="sidebar__navigation"
          aria-label="Navegação principal"
        >
          {navigationItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar__link ${
                activeView === item.id ? 'sidebar__link--active' : ''
              }`}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-current={activeView === item.id ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              <NavigationIcon name={item.icon} />
              <span className="sidebar__link-label">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>
    </div>
  );
}
