export interface User {
  id: string;
  username: string;
  firstName: string;
  fullName: string;
  email: string;
  phone: string | null;
  emailVerified: boolean;
  active: boolean;
  timezone: string;
  memberSince: string;
}

export interface Appointment {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  endTime: string;
  location: string;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  date: string;
  amount: number;
}

export type Income = Expense;

export interface SpendingCategory {
  category: string;
  amount: number;
  color: string;
}
