import React, { useState, useEffect, useCallback } from 'react';
import { ViewState, Expense, EmailLog } from './types';
import { getExpenses, saveExpense, deleteExpense, getEmailLogs, saveEmailLog } from './services/storageService';
import { generateReminderEmail } from './services/geminiService';
import { sendEmailNotification } from './services/emailService';
import { Dashboard } from './components/Dashboard';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { EmailNotification } from './components/EmailNotification';
import { LayoutDashboard, PlusCircle, List, Mail, Bell, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import { parseLocalDate } from './constants';

function App() {
  const [view, setView] = useState<ViewState>('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Load initial data
  const loadData = useCallback(() => {
    setExpenses(getExpenses());
    setEmailLogs(getEmailLogs());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Check for due dates and generate emails
  const checkDueDates = useCallback(async () => {
    setIsLoading(true);
    // Use local time for 'today' to avoid timezone mismatch
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let newEmailsCount = 0;
    let failedCount = 0;

    for (const expense of expenses) {
      // parseLocalDate ensures YYYY-MM-DD is treated as local midnight
      const dueDate = parseLocalDate(expense.dueDate);
      const diffTime = dueDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Condition: Due within 3 days and not in the past (unless today)
      if (diffDays <= 3 && diffDays >= 0) {
        // Check if we already sent an email today for this expense.
        // We use local date string for comparison.
        const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
        const alreadySentToday = emailLogs.some(log => {
           // log.sentDate is ISO string, need to convert to local date string to compare days
           const logDateStr = new Date(log.sentDate).toLocaleDateString('en-CA');
           return log.expenseId === expense.id && logDateStr === todayStr;
        });

        if (!alreadySentToday) {
          try {
            // 1. Generate content with AI
            const { subject, body } = await generateReminderEmail(expense);
            
            // 2. Send real email via EmailJS
            const sent = await sendEmailNotification(expense, subject, body);

            if (sent) {
              const newLog: EmailLog = {
                id: Date.now().toString() + Math.random(),
                expenseId: expense.id,
                expenseName: expense.name,
                sentDate: new Date().toISOString(),
                recipient: expense.emailReceiver,
                subject,
                body
              };

              saveEmailLog(newLog);
              newEmailsCount++;
            } else {
              failedCount++;
            }
          } catch (error) {
            console.error("Failed to process email for", expense.name, error);
            failedCount++;
          }
        }
      }
    }

    if (newEmailsCount > 0) {
      setEmailLogs(getEmailLogs()); // Reload logs
      setNotification(`Sent ${newEmailsCount} reminder emails!`);
      setTimeout(() => setNotification(null), 4000);
    } else if (failedCount > 0) {
      setNotification(`Failed to send ${failedCount} emails. Check console.`);
      setTimeout(() => setNotification(null), 4000);
    } else if (isLoading) {
       // If manual trigger but no emails needed
       setNotification("No new emails due.");
       setTimeout(() => setNotification(null), 2000);
    }
    
    setIsLoading(false);
  }, [expenses, emailLogs]);

  // Auto-check on mount after expenses load (debounce slightly)
  useEffect(() => {
    if (expenses.length > 0) {
      const timer = setTimeout(() => {
        checkDueDates();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [expenses, checkDueDates]);

  const handleSaveExpense = (expense: Expense) => {
    saveExpense(expense);
    loadData();
    setView('list');
    setNotification("Expense saved successfully!");
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDeleteExpense = (id: string) => {
    if (confirm('Are you sure you want to delete this expense?')) {
      deleteExpense(id);
      loadData();
    }
  };

  const NavItem = ({ id, icon: Icon, label }: { id: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => setView(id)}
      className={clsx(
        "flex items-center space-x-2 px-4 py-2 rounded-lg transition-all text-sm font-medium",
        view === id 
          ? "bg-indigo-600 text-white shadow-md" 
          : "text-gray-600 hover:bg-gray-100"
      )}
    >
      <Icon size={18} />
      <span className="hidden md:inline">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Bell className="text-white h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              SmartSpend
            </h1>
          </div>
          
          <nav className="flex items-center gap-1 sm:gap-2">
            <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
            <NavItem id="list" icon={List} label="Expenses" />
            <NavItem id="add" icon={PlusCircle} label="Add New" />
            <NavItem id="emails" icon={Mail} label="Email Logs" />
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Manual Trigger for Demo Purposes */}
        <div className="flex justify-end mb-6">
           <button 
             onClick={checkDueDates}
             disabled={isLoading}
             className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
           >
             <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
             {isLoading ? "Sending Reminders..." : "Check Deadlines & Send Emails"}
           </button>
        </div>

        {notification && (
          <div className={clsx(
            "fixed top-20 right-4 z-50 px-6 py-3 rounded-lg shadow-lg animate-bounce text-white",
            notification.includes("Failed") ? "bg-red-600" : "bg-green-600"
          )}>
            {notification}
          </div>
        )}

        {view === 'dashboard' && <Dashboard expenses={expenses} />}
        {view === 'add' && <ExpenseForm onSave={handleSaveExpense} onCancel={() => setView('dashboard')} />}
        {view === 'list' && <ExpenseList expenses={expenses} onDelete={handleDeleteExpense} />}
        {view === 'emails' && <EmailNotification logs={emailLogs} />}
      </main>

      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} SmartSpend Tracker. Made by Vibeaman</p>
        </div>
      </footer>
    </div>
  );
}

export default App;