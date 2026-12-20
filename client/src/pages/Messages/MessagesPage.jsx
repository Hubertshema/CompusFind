import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format, isSameDay } from 'date-fns';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { MessageSkeleton } from '../../components/skeletons';
import { useAuth } from '../../context/AuthContext';
import { messageService } from '../../services/messageService';
import { connectSocket } from '../../services/socketService';
import { getApiErrorMessage, getInitials } from '../../utils/formatters';

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [activeConvId, setActiveConvId] = useState(null);
  // On mobile (< sm), toggle cleanly between list view and chat view
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);
  const socketConnectedRef = useRef(false);
  const [messageInputFocused, setMessageInputFocused] = useState(false);
  const [keyboardPanelHeight, setKeyboardPanelHeight] = useState(null);

  const targetUserId = searchParams.get('userId');
  const targetItemId = searchParams.get('itemId');

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!messageInputFocused || !viewport || !window.matchMedia('(max-width: 767px)').matches) {
      setKeyboardPanelHeight(null);
      return undefined;
    }

    const updateViewport = () => {
      const keyboardInset =
        document.documentElement.clientHeight - viewport.height - viewport.offsetTop;
      if (keyboardInset < 120) {
        setKeyboardPanelHeight(null);
        return;
      }

      setKeyboardPanelHeight(Math.max(160, Math.floor(viewport.height - 128)));
      requestAnimationFrame(() => {
        messageInputRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    };

    updateViewport();
    viewport.addEventListener('resize', updateViewport);
    window.addEventListener('resize', updateViewport);

    return () => {
      viewport.removeEventListener('resize', updateViewport);
      window.removeEventListener('resize', updateViewport);
    };
  }, [messageInputFocused]);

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

  const setConversationUnreadCount = useCallback(
    (conversationId, unreadCount) => {
      queryClient.setQueryData(['conversations'], (currentConversations) => {
        if (!Array.isArray(currentConversations)) return currentConversations;
        return currentConversations.map((conversation) =>
          conversation.id === conversationId ? { ...conversation, unreadCount } : conversation
        );
      });
    },
    [queryClient]
  );

  const applyMessageToCache = useCallback(
    async (incoming) => {
      const conversationId = incoming?.conversationId;
      if (!conversationId) return;

      const messageQueryKey = ['messages', conversationId];
      await queryClient.cancelQueries({ queryKey: messageQueryKey });

      const currentMessages = queryClient.getQueryData(messageQueryKey);
      const alreadyHasMessage = currentMessages?.messages?.some(
        (message) => message.id === incoming.id
      );

      if (currentMessages && !alreadyHasMessage) {
        queryClient.setQueryData(messageQueryKey, (current) => {
          if (!current || current.messages.some((message) => message.id === incoming.id)) {
            return current;
          }

          const nextMessages = [...current.messages, incoming].sort(
            (left, right) => new Date(left.createdAt) - new Date(right.createdAt)
          );
          return {
            ...current,
            messages: nextMessages,
            pagination: current.pagination
              ? { ...current.pagination, total: current.pagination.total + 1 }
              : current.pagination,
          };
        });
      } else if (!currentMessages && conversationId === activeConvId) {
        queryClient.invalidateQueries({ queryKey: messageQueryKey });
      }

      const currentConversations = queryClient.getQueryData(['conversations']);
      const currentConversation = currentConversations?.find(
        (conversation) => conversation.id === conversationId
      );
      const duplicateMessage = alreadyHasMessage || currentConversation?.lastMessage?.id === incoming.id;

      if (Array.isArray(currentConversations)) {
        queryClient.setQueryData(
          ['conversations'],
          currentConversations.map((conversation) => {
            if (conversation.id !== conversationId || conversation.lastMessage?.id === incoming.id) {
              return conversation;
            }

            const incomingTime = Date.parse(incoming.createdAt);
            const previousTime = Date.parse(
              conversation.lastMessageAt || conversation.lastMessage?.createdAt || ''
            );
            const isNewer = !Number.isFinite(previousTime) || incomingTime >= previousTime;

            return {
              ...conversation,
              lastMessage: isNewer ? incoming : conversation.lastMessage,
              lastMessageAt: isNewer ? incoming.createdAt : conversation.lastMessageAt,
              unreadCount:
                conversationId === activeConvId || incoming.senderId === user?.id
                  ? 0
                  : Number(conversation.unreadCount || 0) + (duplicateMessage ? 0 : 1),
            };
          })
        );
      } else {
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      }

      if (
        !duplicateMessage &&
        conversationId === activeConvId &&
        incoming.senderId !== user?.id
      ) {
        try {
          await messageService.markRead(conversationId);
          setConversationUnreadCount(conversationId, 0);
        } catch (error) {
          toast.error(getApiErrorMessage(error));
        }
      }
    },
    [activeConvId, queryClient, setConversationUnreadCount, user?.id]
  );

  useEffect(() => {
    if (activeConvId && messagesData) {
      setConversationUnreadCount(activeConvId, 0);
    }
  }, [activeConvId, messagesData, setConversationUnreadCount]);

  // Socket.IO real-time updates
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    const joinConversation = () => {
      if (activeConvId) socket.emit('conversation:join', activeConvId);
    };
    const handleConnect = () => {
      joinConversation();
      if (socketConnectedRef.current) {
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
        if (activeConvId) {
          queryClient.invalidateQueries({ queryKey: ['messages', activeConvId] });
        }
      }
      socketConnectedRef.current = true;
    };
    const handleNewMessage = (incoming) => {
      void applyMessageToCache(incoming);
    };

    socket.on('connect', handleConnect);
    socket.on('message:new', handleNewMessage);
    if (socket.connected) {
      joinConversation();
      socketConnectedRef.current = true;
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('message:new', handleNewMessage);
      if (activeConvId) {
        socket.emit('conversation:leave', activeConvId);
      }
    };
  }, [activeConvId, applyMessageToCache]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, mobileShowChat]);

  const sendMutation = useMutation({
    mutationFn: (content) => messageService.sendMessage(activeConvId, content),
    onSuccess: (message) => {
      setDraft('');
      void applyMessageToCache(message);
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
    <div
      style={
        keyboardPanelHeight
          ? { maxHeight: `min(calc(100dvh - 9rem), ${keyboardPanelHeight}px)` }
          : undefined
      }
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 w-full min-w-0 h-[calc(100dvh-9rem)] max-h-[calc(100dvh-9rem)] flex flex-col"
    >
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
                title="Back to conversations"
                className="md:hidden inline-flex items-center gap-1.5 px-2 min-h-9 rounded-lg hover:bg-[#F0F2F5] text-[#1877F2] text-xs font-semibold shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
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
                messages.map((msg, index) => {
                  const isMine = msg.senderId === user?.id;
                  const previousMessage = messages[index - 1];
                  const messageDate = new Date(msg.createdAt);
                  const startsNewDay =
                    !previousMessage ||
                    !isSameDay(new Date(previousMessage.createdAt), messageDate);
                  const startsNewSenderGroup =
                    !previousMessage || previousMessage.senderId !== msg.senderId || startsNewDay;
                  const senderName = msg.sender?.fullName || 'Student';

                  return (
                    <Fragment key={msg.id}>
                      {startsNewDay && (
                        <div className="flex justify-center py-2">
                          <time
                            dateTime={messageDate.toISOString()}
                            className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#65676B] shadow-sm"
                          >
                            {format(messageDate, 'MMM d, yyyy')}
                          </time>
                        </div>
                      )}
                      <div
                        className={`flex items-end gap-2 ${
                          isMine ? 'justify-end' : 'justify-start'
                        } ${startsNewSenderGroup ? 'mt-3' : 'mt-1'}`}
                      >
                        {!isMine && (
                          <div className="w-8 h-8 shrink-0">
                            {startsNewSenderGroup ? (
                              msg.sender?.avatarUrl ? (
                                <img
                                  src={msg.sender.avatarUrl}
                                  alt={senderName}
                                  loading="lazy"
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-[#1877F2]/15 text-[#1877F2] text-[10px] font-bold flex items-center justify-center">
                                  {getInitials(senderName)}
                                </div>
                              )
                            ) : null}
                          </div>
                        )}
                        <div
                          className={`max-w-[85%] sm:max-w-[75%] px-3.5 py-2 rounded-2xl text-sm break-words whitespace-pre-wrap ${
                            isMine
                              ? 'bg-[#1877F2] text-white rounded-br-md'
                              : 'bg-[#F0F2F5] text-[#1C1E21] rounded-bl-md'
                          }`}
                        >
                          <span>{msg.content}</span>
                          <time
                            dateTime={messageDate.toISOString()}
                            className={`ml-2 inline-block text-[10px] align-baseline ${
                              isMine ? 'text-white/75' : 'text-[#65676B]'
                            }`}
                          >
                            {format(messageDate, 'HH:mm')}
                          </time>
                        </div>
                      </div>
                    </Fragment>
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
                ref={messageInputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onFocus={() => setMessageInputFocused(true)}
                onBlur={() => setMessageInputFocused(false)}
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
