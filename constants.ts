import { Expense } from './types';

export const CATEGORIES = [
  'Housing',
  'Food',
  'Transportation',
  'Utilities',
  'Insurance',
  'Healthcare',
  'Saving & Investing',
  'Personal Spending',
  'Entertainment',
  'Miscellaneous'
];

export const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#8dd1e1', '#a4de6c', '#d0ed57'];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  NGN: '₦'
};

export const MOCK_EXPENSES_IF_EMPTY: Expense[] = [
  {
    id: '1',
    name: 'Netflix Premium',
    amount: 19.99,
    currency: 'USD',
    category: 'Entertainment',
    dueDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString().split('T')[0], // Due in 2 days
    frequency: 'monthly',
    emailReceiver: 'user@example.com',
    createdAt: Date.now()
  },
  {
    id: '2',
    name: 'Internet Subscription',
    amount: 25000,
    currency: 'NGN',
    category: 'Utilities',
    dueDate: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString().split('T')[0],
    frequency: 'monthly',
    emailReceiver: 'user@example.com',
    createdAt: Date.now()
  }
];

// Helper to prevent timezone issues with dates
export const parseLocalDate = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};