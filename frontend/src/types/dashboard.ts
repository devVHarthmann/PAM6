export interface User {
  firstName: string;
  fullName: string;
  email: string;
}

export interface Appointment {
  id: string;
  title: string;
  description: string;
  daysFromNow: number;
  time: string;
  category: string;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  status: string;
}

export interface SpendingCategory {
  category: string;
  amount: number;
  color: string;
}
