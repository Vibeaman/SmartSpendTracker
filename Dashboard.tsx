import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Expense, CategoryData } from '../types';
import { COLORS, CURRENCY_SYMBOLS, parseLocalDate } from '../constants';
import { DollarSign, Calendar, TrendingUp } from 'lucide-react';

interface DashboardProps {
  expenses: Expense[];
}

export const Dashboard: React.FC<DashboardProps> = ({ expenses }) => {
  // Calculate totals per currency
  const totalMonthlyByCurrency = useMemo(() => {
    const totals: Record<string, number> = {};
    expenses.forEach(curr => {
      const amount = curr.frequency === 'yearly' ? curr.amount / 12 : curr.amount;
      const currency = curr.currency || 'USD'; // Default fallback
      totals[currency] = (totals[currency] || 0) + amount;
    });
    return totals;
  }, [expenses]);

  const totalMonthlyDisplay = Object.entries(totalMonthlyByCurrency).map(([currency, total]) => {
     return `${CURRENCY_SYMBOLS[currency] || currency}${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }).join(' + ');

  const categoryData: CategoryData[] = useMemo(() => {
    const dataMap: Record<string, number> = {};
    // Note: For the pie chart, we are blindly summing different currencies 
    // to show relative distribution by category count/magnitude. 
    // In a real app, we'd need exchange rates. 
    // Here we will just sum raw numbers for visual distribution.
    expenses.forEach(e => {
      const amount = e.frequency === 'yearly' ? e.amount / 12 : e.amount;
      dataMap[e.category] = (dataMap[e.category] || 0) + amount;
    });
    return Object.entries(dataMap).map(([name, value], index) => ({
      name,
      value: parseFloat(value.toFixed(2)),
      color: COLORS[index % COLORS.length]
    }));
  }, [expenses]);

  const upcomingExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => {
        const dateA = parseLocalDate(a.dueDate);
        const dateB = parseLocalDate(b.dueDate);
        return dateA.getTime() - dateB.getTime();
      })
      .slice(0, 3);
  }, [expenses]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 rounded-full text-blue-600">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Est. Monthly Spend</p>
            <h3 className="text-xl font-bold text-gray-900 truncate" title={totalMonthlyDisplay}>
              {totalMonthlyDisplay || "$0.00"}
            </h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-green-100 rounded-full text-green-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Active Subscriptions</p>
            <h3 className="text-2xl font-bold text-gray-900">{expenses.length}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-purple-100 rounded-full text-purple-600">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Next Due Date</p>
            <h3 className="text-lg font-bold text-gray-900">
              {upcomingExpenses[0] ? parseLocalDate(upcomingExpenses[0].dueDate).toLocaleDateString() : 'N/A'}
            </h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Spending by Category (Mixed Currencies)</h3>
          {categoryData.length > 0 ? (
             <ResponsiveContainer width="100%" height={300}>
             <PieChart>
               <Pie
                 data={categoryData}
                 cx="50%"
                 cy="50%"
                 innerRadius={60}
                 outerRadius={100}
                 fill="#8884d8"
                 paddingAngle={5}
                 dataKey="value"
               >
                 {categoryData.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={entry.color} />
                 ))}
               </Pie>
               <Tooltip formatter={(value: number) => value.toLocaleString(undefined, {minimumFractionDigits: 2})} />
               <Legend />
             </PieChart>
           </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              No data to display
            </div>
          )}
        </div>

        {/* Upcoming List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Payments</h3>
          <div className="space-y-4">
            {upcomingExpenses.length > 0 ? (
              upcomingExpenses.map(expense => (
                <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                      {expense.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{expense.name}</h4>
                      <p className="text-xs text-gray-500">{expense.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      {CURRENCY_SYMBOLS[expense.currency] || expense.currency}
                      {expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-orange-600 font-medium">
                      Due: {parseLocalDate(expense.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No upcoming expenses found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};