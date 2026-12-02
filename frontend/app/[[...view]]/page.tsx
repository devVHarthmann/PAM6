import { notFound } from 'next/navigation';
import App from '../../src/App';
import { isNavigationView } from '../../src/types/navigation';

interface PageProps {
  params: Promise<{ view?: string[] }>;
}

export default async function Page({ params }: PageProps) {
  const { view = [] } = await params;

  if (view.length > 1) {
    notFound();
  }

  const activeView = view[0] ?? 'dashboard';

  if (!isNavigationView(activeView)) {
    notFound();
  }

  return <App activeView={activeView} />;
}
