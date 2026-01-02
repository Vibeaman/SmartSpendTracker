import React from 'react';
import { Expense } from '../types';
import { Trash2, AlertCircle } from 'lucide-react';
import { CURRENCY_SYMBOLS, parseLocalDate } from '../constants';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete }) => {
  if (expenses.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl shadow-sm">
        <p className="text-gray-500 text-lg">No expenses tracked yet.</p>
        <p className="text-gray-400 text-sm">Add one to get started!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
            <tr>
              <th className="p-4 font-semibold">Expense</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Frequency</th>
              <th className="p-4 font-semibold">Due Date</th>
              <th className="p-4 font-semibold">Amount</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {expenses.map((expense) => {
               // Fix: Use start of day for accurate day difference comparison
               const dueDate = parseLocalDate(expense.dueDate);
               const today = new Date();
               today.setHours(0, 0, 0, 0);
               
               const diffTime = dueDate.getTime() - today.getTime();
               const daysUntil = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
               const isUrgent = daysUntil <= 3 && daysUntil >= 0;

               const symbol = CURRENCY_SYMBOLS[expense.currency] || expense.currency || '$';

               return (
                <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="font-medium text-gray-900">{expense.name}</div>
                    <div className="text-xs text-gray-400">{expense.emailReceiver}</div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      {expense.category}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600 capitalize">{expense.frequency}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700">{dueDate.toLocaleDateString()}</span>
                      {isUrgent && (
                        <span className="text-orange-500" title="Due soon!">
                          <AlertCircle size={16} />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-gray-900">
                    {symbol}{expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => onDelete(expense.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
               );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};