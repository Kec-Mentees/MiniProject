import { useEffect, useRef, useState } from 'react';
import { FiSend, FiShield, FiArrowLeft, FiBriefcase } from 'react-icons/fi';
import { formatTime, trimText } from '../utils/validators';
import { ROLES } from '../data/constants';

export default function ChatWindow({
  chat,
  currentUser,
  onSendMessage,
  readOnly = false,
  onBack = null,
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat?.messages?.length, chat?.id]);

  if (!chat) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
        <p className="text-base font-semibold text-slate-700">Select a conversation</p>
        <p className="text-sm mt-1">Choose a chat from the list to view messages and collaborate.</p>
      </div>
    );
  }

  const getSenderLabel = (senderId) => {
    if (senderId === chat.studentId) {
      return chat.studentRemoved ? 'Removed user' : chat.studentName || 'Student';
    }
    if (senderId === chat.industryId) {
      if (chat.industryRemoved) return 'Removed user';
      return chat.industryName && chat.industryContactName
        ? `${chat.industryName} (${chat.industryContactName})`
        : chat.industryName || 'Industry Partner';
    }
    return 'Participant';
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (readOnly || sending) return;
    const trimmed = trimText(text);
    if (!trimmed) {
      setError('Message cannot be empty');
      return;
    }
    if (trimmed.length > 500) {
      setError('Message cannot exceed 500 characters');
      return;
    }
    setError('');
    setSending(true);
    try {
      await onSendMessage?.(chat.id, trimmed);
      setText('');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const showIndustryPartner = !currentUser || currentUser.role !== ROLES.INDUSTRY;
  const showStudentPartner = !currentUser || currentUser.role !== ROLES.STUDENT;

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-white flex items-start gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to chat list"
            className="md:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {showIndustryPartner && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <FiBriefcase className="w-4 h-4 text-[#2563EB]" />
                {chat.industryRemoved ? 'Removed user' : chat.industryName}
              </span>
            )}
            {showStudentPartner && (
              <span className="text-sm font-bold text-slate-900">
                {showIndustryPartner
                  ? `• ${chat.studentRemoved ? 'Removed user' : chat.studentName}`
                  : chat.studentRemoved
                  ? 'Removed user'
                  : chat.studentName}
                {!chat.studentRemoved && chat.studentDepartment
                  ? ` (${chat.studentDepartment})`
                  : ''}
              </span>
            )}
          </div>

          {chat.industryFields?.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {chat.industryFields.map((field) => (
                <span
                  key={field}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-[#2563EB] border border-blue-100"
                >
                  {field}
                </span>
              ))}
            </div>
          )}

          {chat.problemTitle && (
            <p className="mt-1.5 text-xs text-slate-500 truncate">
              Problem: <span className="font-medium text-slate-700">{chat.problemTitle}</span>
            </p>
          )}
        </div>
      </div>

      {/* Admin moderation notice */}
      <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex items-center gap-2 text-xs font-medium text-amber-800">
        <FiShield className="w-4 h-4 shrink-0 text-amber-600" />
        <span>Admin can view this chat for moderation</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
        {(chat.messages || []).length === 0 ? (
          <div className="text-center py-10 text-sm text-slate-500">
            No messages yet. Say hello to start collaborating!
          </div>
        ) : (
          chat.messages.map((msg) => {
            const isOwn = currentUser && msg.senderId === currentUser.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 mb-1 px-1">
                  <span className="text-[11px] font-semibold text-slate-600">
                    {isOwn ? 'You' : getSenderLabel(msg.senderId)}
                  </span>
                  <span className="text-[11px] text-slate-400">{formatTime(msg.sentAt)}</span>
                </div>
                <div
                  className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap break-words shadow-xs ${
                    isOwn
                      ? 'bg-[#2563EB] text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      {!readOnly && (
        <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200">
          {error && <p className="text-xs text-red-600 mb-1.5">{error}</p>}
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <textarea
                rows={2}
                value={text}
                maxLength={500}
                onChange={(e) => {
                  setText(e.target.value);
                  if (error) setError('');
                }}
                onKeyDown={handleKeyDown}
                placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
                aria-label="Chat message"
                className="w-full resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              />
              <div className="flex justify-between mt-1 px-1 text-[11px] text-slate-400">
                <span>Enter to send • Shift+Enter for new line</span>
                <span>{text.length}/500</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={!trimText(text) || trimText(text).length > 500 || sending}
              aria-label="Send message"
              className="mb-5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1.5 shrink-0"
            >
              <FiSend className="w-4 h-4" />
              <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
