import { notFound } from 'next/navigation';
import App from '../../src/App';
import {
  isNavigationView,
  navigationViews,
} from '../../src/types/navigation';

interface PageProps {
  params: Promise<{ view?: string[] }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    { view: [] },
    ...navigationViews.map((view) => ({ view: [view] })),
  ];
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
