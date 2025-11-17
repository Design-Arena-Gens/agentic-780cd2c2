'use client';

import { useState } from 'react';

interface Email {
  id: string;
  from: string;
  subject: string;
  body: string;
  timestamp: string;
  isMarketing: boolean;
  isFormal: boolean;
}

export default function Home() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [processing, setProcessing] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const parseEmails = (input: string): Email[] => {
    const emailPattern = /FROM:\s*(.+?)\s*SUBJECT:\s*(.+?)\s*BODY:\s*(.+?)(?=FROM:|$)/gs;
    const matches = [...input.matchAll(emailPattern)];

    return matches.map((match, index) => ({
      id: `email-${Date.now()}-${index}`,
      from: match[1].trim(),
      subject: match[2].trim(),
      body: match[3].trim(),
      timestamp: new Date().toISOString(),
      isMarketing: false,
      isFormal: false,
    }));
  };

  const classifyEmail = async (email: Email) => {
    try {
      const response = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: email.from,
          subject: email.subject,
          body: email.body,
        }),
      });

      const data = await response.json();
      return {
        ...email,
        isMarketing: data.isMarketing,
        isFormal: data.isFormal,
      };
    } catch (error) {
      addLog(`Error classifying email: ${error}`);
      return email;
    }
  };

  const generateReply = async (email: Email) => {
    try {
      const response = await fetch('/api/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: email.from,
          subject: email.subject,
          body: email.body,
        }),
      });

      const data = await response.json();
      return data.reply;
    } catch (error) {
      addLog(`Error generating reply: ${error}`);
      return null;
    }
  };

  const extractUnsubscribeLink = (emailBody: string): string | null => {
    const patterns = [
      /unsubscribe[^<]*<([^>]+)>/i,
      /href=["']([^"']*unsubscribe[^"']*)["']/i,
      /(https?:\/\/[^\s<>"]+unsubscribe[^\s<>"]*)/i,
    ];

    for (const pattern of patterns) {
      const match = emailBody.match(pattern);
      if (match) {
        return match[1];
      }
    }
    return null;
  };

  const processEmails = async () => {
    if (!emailInput.trim()) {
      addLog('Please enter email content to process');
      return;
    }

    setProcessing(true);
    setLogs([]);
    addLog('Starting email processing...');

    const parsedEmails = parseEmails(emailInput);
    addLog(`Parsed ${parsedEmails.length} email(s)`);

    const classifiedEmails: Email[] = [];

    for (const email of parsedEmails) {
      addLog(`Processing: ${email.subject}`);
      const classified = await classifyEmail(email);
      classifiedEmails.push(classified);

      if (classified.isMarketing) {
        addLog(`📧 Marketing email detected: ${classified.subject}`);
        const unsubLink = extractUnsubscribeLink(classified.body);

        if (unsubLink) {
          addLog(`✅ Unsubscribe link found: ${unsubLink}`);
          addLog(`🔄 Simulating unsubscribe action...`);
          await new Promise(resolve => setTimeout(resolve, 500));
          addLog(`✓ Unsubscribed from: ${classified.from}`);
        } else {
          addLog(`⚠️ No unsubscribe link found`);
        }
      } else if (classified.isFormal) {
        addLog(`💼 Formal email detected: ${classified.subject}`);
        addLog(`✍️ Generating automated reply...`);

        const reply = await generateReply(classified);
        if (reply) {
          addLog(`✓ Reply generated for: ${classified.subject}`);
          addLog(`📝 Reply preview: ${reply.substring(0, 100)}...`);
        }
      } else {
        addLog(`📨 Regular email: ${classified.subject} (no action taken)`);
      }
    }

    setEmails(classifiedEmails);
    addLog('✅ Email processing completed');
    setProcessing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            🤖 Email Automation Agent
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Automatically reply to formal emails & unsubscribe from marketing emails
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              📥 Email Input
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Paste your emails using this format:
            </p>
            <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded mb-4 text-xs">
              <code className="text-gray-800 dark:text-gray-200">
                FROM: sender@example.com<br />
                SUBJECT: Meeting Request<br />
                BODY: Email content here...<br />
                <br />
                FROM: marketing@store.com<br />
                SUBJECT: 50% Off Sale!<br />
                BODY: Click here to unsubscribe: https://store.com/unsubscribe
              </code>
            </div>

            <textarea
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Paste your emails here..."
              className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <button
              onClick={processEmails}
              disabled={processing}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
            >
              {processing ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </>
              ) : (
                '🚀 Process Emails'
              )}
            </button>
          </div>

          {/* Logs Section */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              📊 Processing Logs
            </h2>
            <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
              {logs.length === 0 ? (
                <p className="text-gray-500">Waiting for emails to process...</p>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="text-green-400 mb-1">
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Results Section */}
        {emails.length > 0 && (
          <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              📬 Processed Emails
            </h2>
            <div className="space-y-4">
              {emails.map((email) => (
                <div
                  key={email.id}
                  className={`p-4 rounded-lg border-2 ${
                    email.isMarketing
                      ? 'border-red-300 bg-red-50 dark:bg-red-900/20'
                      : email.isFormal
                      ? 'border-blue-300 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 bg-gray-50 dark:bg-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {email.isMarketing && (
                          <span className="px-2 py-1 bg-red-500 text-white text-xs rounded">
                            📧 Marketing
                          </span>
                        )}
                        {email.isFormal && (
                          <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded">
                            💼 Formal
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-800 dark:text-white">
                        {email.subject}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        From: {email.from}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                        {email.body.substring(0, 150)}...
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
            <div className="text-4xl mb-2">🤖</div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
              AI Classification
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Automatically identifies marketing vs formal emails
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
            <div className="text-4xl mb-2">✍️</div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
              Auto-Reply
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Generates professional responses to important emails
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
            <div className="text-4xl mb-2">🚫</div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
              Auto-Unsubscribe
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Detects and processes unsubscribe links automatically
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
