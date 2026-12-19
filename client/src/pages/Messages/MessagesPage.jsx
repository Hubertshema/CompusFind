import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { MessageSkeleton } from '../../components/skeletons';
import { useAuth } from '../../context/AuthContext';
import { messageService } from '../../services/messageService';
import { connectSocket } from '../../services/socketService';
import { formatRelativeTime, getApiErrorMessage, getInitials } from '../../utils/formatters';

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [activeConvId, setActiveConvId] = useState(null);
  // On mobile (< sm), toggle cleanly between list view and chat view
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef(null);

  const targetUserId = searchParams.get('userId');
  const targetItemId = searchParams.get('itemId');

  const { data: conversations = [], isLoading: loadingConvs } = useQuery({
    queryKey: ['conversations'],
    queryFn: messageService.listConversations,
  });

  // Auto-open or create conversation when navigated from an item card
  useEffect(() => {
    if (!targetUserId || !user || targetUserId === user.id) return;

    let cancelled = false;
    messageService
      .startConversation({ recipientId: targetUserId, itemId: targetItemId || null })
      .then((conv) => {
        if (cancelled) return;
        setActiveConvId(conv.id);
        setMobileShowChat(true);
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
        setSearchParams({}, { replace: true });
      })
      .catch((err) => {
        if (!cancelled) toast.error(getApiErrorMessage(err));
      });

    return () => {
      cancelled = true;
    };
  }, [targetUserId, targetItemId, user, queryClient, setSearchParams]);

  // Select first conversation on larger screens automatically
  useEffect(() => {
    if (!activeConvId && conversations.length > 0 && !targetUserId) {
      setActiveConvId(conversations[0].id);
    }
  }, [activeConvId, conversations, targetUserId]);

  const { data: messagesData, isLoading: loadingMessages } = useQuery({
    queryKey: ['messages', activeConvId],
    queryFn: () => messageService.getMessages(activeConvId),
    enabled: Boolean(activeConvId),
  });

  const messages = messagesData?.messages || [];

  // Socket.IO real-time updates
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    if (activeConvId) {
      socket.emit('conversation:join', activeConvId);
    }

    const handleNewMessage = (incoming) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      if (incoming.conversationId === activeConvId) {
        queryClient.invalidateQueries({ queryKey: ['messages', activeConvId] });
      }
    };

    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
      if (activeConvId) {
        socket.emit('conversation:leave', activeConvId);
      }
    };
  }, [activeConvId, queryClient]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, mobileShowChat]);

  const sendMutation = useMutation({
    mutationFn: (content) => messageService.sendMessage(activeConvId, content),
    onSuccess: () => {
      setDraft('');
      queryClient.invalidateQueries({ queryKey: ['messages', activeConvId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeConvId) return;
    sendMutation.mutate(draft.trim());
  };

  const activeConversation = conversations.find((c) => c.id === activeConvId);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 w-full min-w-0 max-h-[calc(100dvh-14rem)] flex flex-col">
      {/* Conversation List */}
      <div
        className={`${
          mobileShowChat ? 'hidden md:flex' : 'flex'
        } md:col-span-5 lg:col-span-4 border-b md:border-b-0 md:border-r border-gray-200 flex-col min-h-0`}
      >
        <div className="p-3 sm:p-4 border-b border-gray-200 shrink-0 flex items-center justify-between">
          <h1 className="font-bold text-base text-[#1C1E21]">Messages</h1>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {loadingConvs ? (
            <MessageSkeleton count={4} />
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#65676B]">
              No conversations yet. Message a student from any item report.
            </div>
          ) : (
            conversations.map((conv) => {
              const name = conv.otherParticipant?.fullName || 'Student';
              const isSelected = conv.id === activeConvId;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setActiveConvId(conv.id);
                    setMobileShowChat(true);
                  }}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition min-h-[64px] ${
                    isSelected ? 'bg-[#1877F2]/10' : 'hover:bg-[#F0F2F5]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#1877F2]/15 text-[#1877F2] font-bold text-xs flex items-center justify-center shrink-0">
                    {getInitials(name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm text-[#1C1E21] truncate">{name}</p>
                      {conv.unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#1877F2] text-white text-[11px] font-bold shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    {conv.item?.title && (
                      <p className="text-[11px] font-medium text-[#1877F2] truncate">
                        Re: {conv.item.title}
                      </p>
                    )}
                    <p className="text-xs text-[#65676B] truncate">
                      {conv.lastMessage?.content || 'Start the conversation'}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Thread */}
      <div
        className={`${
          mobileShowChat ? 'flex' : 'hidden md:flex'
        } md:col-span-7 lg:col-span-8 flex-col min-h-0 min-w-0`}
      >
        {!activeConvId ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#65676B] space-y-2">
            <MessageCircle className="w-10 h-10 text-[#1877F2]" />
            <p className="text-sm font-medium">Select a conversation to view messages</p>
          </div>
        ) : (
          <>
            <div className="p-3 sm:p-3.5 border-b border-gray-200 flex items-center gap-2.5 shrink-0 bg-white">
              <button
                type="button"
                onClick={() => setMobileShowChat(false)}
                aria-label="Back to conversations"
                className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[#F0F2F5] text-[#1C1E21] shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#1C1E21] truncate">
                  {activeConversation?.otherParticipant?.fullName || 'Conversation'}
                </p>
                {activeConversation?.item?.title && (
                  <p className="text-xs text-[#65676B] truncate">
                    Item: {activeConversation.item.title}
                  </p>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-[#F0F2F5]/40 min-h-0">
              {loadingMessages ? (
                <MessageSkeleton count={4} />
              ) : messages.length === 0 ? (
                <p className="text-center text-xs text-[#65676B] pt-8">
                  No messages yet. Say hello!
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderId === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] px-3.5 py-2 rounded-2xl text-sm break-words whitespace-pre-wrap ${
                          isMine
                            ? 'bg-[#1877F2] text-white rounded-br-xs'
                            : 'bg-white border border-gray-200 text-[#1C1E21] rounded-bl-xs'
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-[#65676B] mt-1 px-1">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="p-2.5 sm:p-3 border-t border-gray-200 flex items-center gap-2 bg-white shrink-0"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 min-w-0 min-h-[42px] px-4 py-2 rounded-full bg-[#F0F2F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
              />
              <button
                type="submit"
                disabled={sendMutation.isPending || !draft.trim()}
                aria-label="Send message"
                className="w-11 h-11 rounded-full bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white inline-flex items-center justify-center shrink-0 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
