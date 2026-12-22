import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiBriefcase, FiMessageCircle } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import { formatTime } from '../../utils/validators';
import ChatWindow from '../../components/ChatWindow';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../components/Toast';

export default function IndustryChats() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlChatId = searchParams.get('chatId');

  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChatId, setSelectedChatId] = useState(urlChatId || null);
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(urlChatId));

  const loadData = useCallback(async () => {
    try {
      const myChats = (await api.listMyChats()) || [];
      setChats(myChats);
      if (urlChatId && myChats.some((c) => c.id === urlChatId)) {
        setSelectedChatId(urlChatId);
        setMobileShowChat(true);
      } else if (!selectedChatId && myChats.length > 0) {
        setSelectedChatId(myChats[0].id);
      }
    } catch (err) {
      showToast(err.message || 'Could not load chats', 'error');
    } finally {
      setLoading(false);
    }
  }, [urlChatId, selectedChatId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId) || null,
    [chats, selectedChatId]
  );

  const handleSelectChat = (chatId) => {
    setSelectedChatId(chatId);
    setMobileShowChat(true);
    setSearchParams({ chatId }, { replace: true });
  };

  const handleSendMessage = async (chatId, text) => {
    try {
      const msg = await api.sendMessage(chatId, text);
      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, messages: [...(c.messages || []), msg] } : c))
      );
    } catch (err) {
      showToast(err.message || 'Could not send message', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <FiBriefcase className="w-5 h-5 text-[#2563EB]" />
            <span>{user?.companyName || user?.name} — Student Chats</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Chats are initiated when students accept your organization for collaboration on a
            problem.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(user?.industryFields || []).map((field) => (
            <span
              key={field}
              className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200"
            >
              {field}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-sm text-slate-500">Loading student chats...</div>
      ) : chats.length === 0 ? (
        <EmptyState
          icon={FiMessageCircle}
          title="No active collaborations yet"
          description="When a student working on a problem in your field clicks Accept on your organization, the chat will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[70vh] min-h-[480px]">
          <div
            className={`bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col shadow-sm ${
              mobileShowChat ? 'hidden md:flex' : 'flex'
            }`}
          >
            <div className="p-3.5 border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
              Student Conversations ({chats.length})
            </div>
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
              {chats.map((c) => {
                const lastMsg = (c.messages || [])[(c.messages || []).length - 1];
                const isActive = c.id === selectedChatId;

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectChat(c.id)}
                    className={`w-full text-left p-4 transition-colors ${
                      isActive ? 'bg-blue-50 border-l-4 border-[#2563EB]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {c.studentRemoved ? 'Removed user' : c.studentName}
                        {!c.studentRemoved && c.studentDepartment
                          ? ` (${c.studentDepartment})`
                          : ''}
                      </span>
                      {lastMsg && (
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {formatTime(lastMsg.sentAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#2563EB] truncate mt-0.5">
                      {c.problemTitle || 'Problem'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-1">
                      {lastMsg ? lastMsg.text : 'No messages yet'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`md:col-span-2 h-full ${mobileShowChat ? 'block' : 'hidden md:block'}`}>
            <ChatWindow
              chat={selectedChat}
              currentUser={user}
              onSendMessage={handleSendMessage}
              onBack={() => setMobileShowChat(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
