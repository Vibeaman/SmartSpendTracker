export type CurrencyCode = 'USD' | 'NGN';

export interface Expense {
  id: string;
  name: string;
  amount: number;
  currency: CurrencyCode;
  category: string;
  dueDate: string; // ISO Date YYYY-MM-DD
  frequency: 'one-time' | 'monthly' | 'yearly';
  emailReceiver: string;
  notes?: string;
  createdAt: number;
}

export interface EmailLog {
  id: string;
  expenseId: string;
  expenseName: string;
  sentDate: string; // ISO Date Time
  recipient: string;
  subject: string;
  body: string;
}

export type ViewState = 'dashboard' | 'list' | 'add' | 'emails';

export interface CategoryData {
  name: string;
  value: number;
  color: string;
}