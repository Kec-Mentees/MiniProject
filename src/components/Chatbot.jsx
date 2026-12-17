import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FiMessageSquare, FiX, FiHelpCircle } from 'react-icons/fi';

const FAQ_ITEMS = [
  {
    q: 'How do I report a problem?',
    a: 'Sign up or log in as a Citizen, click "Submit Problem" in the top menu, enter a clear title, category, 50+ word description, upload a photo, pin the location inside India on the map, and submit. An admin verifies your problem before it becomes public.',
  },
  {
    q: 'How do I show interest?',
    a: 'Log in as a Student, open "Browse Problems" (problems matching your department appear first), select an approved problem, and click "Interested". After confirming, you can collaborate with relevant industries and start working!',
  },
  {
    q: 'How do I update status?',
    a: 'Go to "My Work" in your Student menu. Your active tasks start as "In Progress". To mark a problem as "Completed", upload your solution project under "Upload Project" first—once the project upload succeeds, the status updates to Completed.',
  },
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! Need help using CivicSolve? Click a question below.',
    },
  ]);
  const location = useLocation();
  const isChatRoute = location.pathname.includes('/chats');

  const handleAsk = (item) => {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: item.q },
      { id: `b-${Date.now() + 1}`, sender: 'bot', text: item.a },
    ]);
  };

  // Shift position on mobile when on chat routes so it never covers the chat Send button
  const positionClass = isChatRoute
    ? 'bottom-24 left-4 sm:bottom-5 sm:left-auto sm:right-5'
    : 'bottom-4 right-4 sm:bottom-5 sm:right-5';

  return (
    <div className={`fixed z-[8000] ${positionClass}`}>
      {open ? (
        <div className="w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
          {/* Header */}
          <div className="px-4 py-3 bg-[#2563EB] text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiHelpCircle className="w-5 h-5" />
              <div>
                <h4 className="text-sm font-bold leading-tight">CivicSolve Assistant</h4>
                <p className="text-[11px] text-blue-100">Quick answers</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close help assistant"
              className="p-1.5 rounded-lg hover:bg-blue-700 text-white"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>

          {/* Conversation */}
          <div className="p-3 space-y-2.5 overflow-y-auto max-h-64 bg-slate-50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#2563EB] text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-700 rounded-bl-xs'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* Clickable question buttons */}
          <div className="p-3 border-t border-slate-200 bg-white space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Ask a question
            </p>
            <div className="flex flex-col gap-1.5">
              {FAQ_ITEMS.map((item) => (
                <button
                  key={item.q}
                  type="button"
                  onClick={() => handleAsk(item)}
                  className="text-left text-xs font-medium px-3 py-2 rounded-lg border border-blue-200 bg-blue-50/70 text-[#2563EB] hover:bg-blue-100 transition-colors"
                >
                  {item.q}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open CivicSolve help assistant"
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#2563EB] text-white text-sm font-semibold shadow-lg hover:bg-blue-700 transition-transform hover:scale-105"
        >
          <FiMessageSquare className="w-5 h-5" />
          <span className="hidden sm:inline">Need Help?</span>
        </button>
      )}
    </div>
  );
}
