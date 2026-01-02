import React from 'react';
import { EmailLog } from '../types';
import { Mail, CheckCircle2 } from 'lucide-react';

interface EmailNotificationProps {
  logs: EmailLog[];
}

export const EmailNotification: React.FC<EmailNotificationProps> = ({ logs }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg">
        <div className="flex">
          <div className="flex-shrink-0">
            <Mail className="h-5 w-5 text-indigo-500" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-indigo-700">
              The system automatically checks for expenses due within 3 days and uses Gemini AI to draft and "send" reminder emails.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {logs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <Mail className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No emails sent yet</h3>
            <p className="mt-1 text-sm text-gray-500">Emails will appear here when due dates are close.</p>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="bg-green-100 p-1.5 rounded-full text-green-600">
                    <CheckCircle2 size={16} />
                  </div>
                  <span className="text-sm font-medium text-gray-600">
                    Sent to: <span className="text-gray-900">{log.recipient}</span>
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(log.sentDate).toLocaleString()}
                </span>
              </div>
              
              <div className="border-t border-gray-100 pt-4">
                <h4 className="font-semibold text-gray-800 mb-2">Subject: {log.subject}</h4>
                <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 whitespace-pre-wrap font-mono">
                  {log.body}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};