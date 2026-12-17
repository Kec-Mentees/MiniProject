import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiBriefcase, FiMessageCircle } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import {
  DATA_UPDATED_EVENT,
  generateId,
  getChats,
  getDisplayUserName,
  getProblems,
  getUsers,
  saveChats,
} from '../../utils/storage';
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
  const [usersMap, setUsersMap] = useState({});
  const [problemsMap, setProblemsMap] = useState({});
  const [selectedChatId, setSelectedChatId] = useState(urlChatId || null);
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(urlChatId));

  const loadData = () => {
    if (!user) return;
    const myChats = getChats().filter((c) => c.industryId === user.id);
    setChats(myChats);
    const uMap = {};
    for (const u of getUsers()) uMap[u.id] = u;
    setUsersMap(uMap);
    const pMap = {};
    for (const p of getProblems()) pMap[p.id] = p;
    setProblemsMap(pMap);

    if (urlChatId && myChats.some((c) => c.id === urlChatId)) {
      setSelectedChatId(urlChatId);
      setMobileShowChat(true);
    } else if (!selectedChatId && myChats.length > 0) {
      setSelectedChatId(myChats[0].id);
    }
  };

  useEffect(() => {
    loadData();
    const sync = () => loadData();
    window.addEventListener('storage', sync);
    window.addEventListener(DATA_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(DATA_UPDATED_EVENT, sync);
    };
  }, [user?.id, urlChatId]);

  const selectedChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId) || null,
    [chats, selectedChatId]
  );

  const handleSelectChat = (chatId) => {
    setSelectedChatId(chatId);
    setMobileShowChat(true);
    setSearchParams({ chatId }, { replace: true });
  };

  const handleSendMessage = (chatId, text) => {
    try {
      const allChats = getChats();
      const updated = allChats.map((c) => {
        if (c.id !== chatId) return c;
        return {
          ...c,
          messages: [
            ...c.messages,
            {
              id: generateId('msg'),
              senderId: user.id,
              text,
              sentAt: new Date().toISOString(),
            },
          ],
        };
      });
      saveChats(updated);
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

      {chats.length === 0 ? (
        <EmptyState
          icon={FiMessageCircle}
          title="No active collaborations yet"
          description="When a student working on a problem in your field clicks Accept on your organization, the chat will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[70vh] min-h-[480px]">
          {/* Chat List */}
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
                const student = usersMap[c.studentId];
                const problem = problemsMap[c.problemId];
                const lastMsg = c.messages[c.messages.length - 1];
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
                        {getDisplayUserName(student, 'Student')}
                        {!student?.removed && student?.department ? ` (${student.department})` : ''}
                      </span>
                      {lastMsg && (
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {formatTime(lastMsg.sentAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#2563EB] truncate mt-0.5">
                      {problem?.title || 'Problem'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-1">
                      {lastMsg ? lastMsg.text : 'No messages yet'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chat */}
          <div className={`md:col-span-2 h-full ${mobileShowChat ? 'block' : 'hidden md:block'}`}>
            <ChatWindow
              chat={selectedChat}
              problem={selectedChat ? problemsMap[selectedChat.problemId] : null}
              student={selectedChat ? usersMap[selectedChat.studentId] : null}
              industry={user}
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
