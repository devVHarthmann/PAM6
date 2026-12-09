export const navigationViews = [
  'dashboard',
  'agenda',
  'expenses',
  'income',
  'bills',
  'goals',
  'settings',
  'charts',
] as const;

export type NavigationView = (typeof navigationViews)[number];

export function isNavigationView(view: string): view is NavigationView {
  return navigationViews.some((navigationView) => navigationView === view);
}
