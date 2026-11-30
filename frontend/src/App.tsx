import { useEffect, useState } from 'react';
import { getHealth } from './api/api';

type ApiStatus = 'checking' | 'online' | 'offline';

function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    let active = true;

    getHealth()
      .then(() => {
        if (active) setApiStatus('online');
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });

    return () => {
      active = false;
    };
  }, []);

  const statusText = {
    checking: 'Verificando conexão com a API…',
    online: 'API conectada',
    offline: 'API indisponível',
  }[apiStatus];

  return (
    <main className="page">
      <section className="card" aria-labelledby="page-title">
        <span className="eyebrow">Agenda</span>
        <h1 id="page-title">Organize seus compromissos</h1>
        <p>
          A base React está pronta. Os fluxos de compromissos serão adicionados
          após a definição dos requisitos e do modelo de dados.
        </p>
        <div className={`api-status api-status--${apiStatus}`} role="status">
          <span className="status-dot" aria-hidden="true" />
          {statusText}
        </div>
      </section>
    </main>
  );
}

export default App;
