import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";

import Sidebar from "./components/Sidebar";
import ConversationList from "./components/ConversationList";
import ChatHeader from "./components/ChatHeader";
import MessageList from "./components/MessageList";
import MessageInput from "./components/MessageInput";
import Login from "./components/Login";
import Register from "./components/Register";
import NewChatModal from "./components/NewChatModal";
import GroupDetailsModal from "./components/GroupDetailsModal";

import {
  getConversations,
  getMessages,
  loginUser,
  registerUser,
  searchUsers,
  createConversation,
  createGroupConversation,
  deleteAttachment,
  createMessage,
} from "./services/api";

import { createChatSocket } from "./services/websocket";

// Format backend conversation data for frontend
const formatConversation = (conversation, currentUser, fallbackUser = null) => {
  const currentUserId = Number(currentUser?.id);

  const otherUser =
    Number(conversation.participant_1) === currentUserId
      ? {
          id: conversation.participant_2,
          username: conversation.participant_2_username,
        }
      : {
          id: conversation.participant_1,
          username: conversation.participant_1_username,
        };

  const members = conversation.members || [];

  const name = conversation.is_group
    ? conversation.name || "Group Conversation"
    : otherUser.username || fallbackUser?.username || "Unknown User";

  return {
    id: conversation.id,
    name,
    avatar: name.charAt(0).toUpperCase(),
    message: "",
    time: new Date(conversation.created_at).toLocaleDateString(),
    online: false,
    unread: 0,
    is_group: conversation.is_group,
    members,
    otherUser,
  };
};

function App() {
  const socketRef = useRef(null);

  // Authentication states
  const [token, setToken] = useState(() =>
    localStorage.getItem("yapzone_token"),
  );

  const [currentUser, setCurrentUser] = useState(() =>
    JSON.parse(localStorage.getItem("yapzone_user") || "null"),
  );

  const [authMode, setAuthMode] = useState("login");

  const [showGroupDetails, setShowGroupDetails] = useState(false);

  // Chat states
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState({});
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("messages");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Typing indicator
  const [typingUser, setTypingUser] = useState("");

  // New Chat states
  const [showNewChat, setShowNewChat] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [userResults, setUserResults] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [userSearchError, setUserSearchError] = useState("");
  const [startingChatId, setStartingChatId] = useState(null);

  // Group Chat states
  const [newChatMode, setNewChatMode] = useState("chat");
  const [groupName, setGroupName] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [creatingGroup, setCreatingGroup] = useState(false);

  // =========================
  // LOGIN
  // =========================

  const handleLogin = async (username, password) => {
    const data = await loginUser(username, password);

    localStorage.setItem("yapzone_token", data.token);
    localStorage.setItem("yapzone_user", JSON.stringify(data.user));

    setToken(data.token);
    setCurrentUser(data.user);
  };

  // =========================
  // REGISTER
  // =========================

  const handleRegister = async (userData) => {
    await registerUser(userData);
    setAuthMode("login");
  };

  // =========================
  // FETCH CONVERSATIONS
  // =========================

  useEffect(() => {
    if (!token) return;

    const fetchConversations = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getConversations();

        const formattedConversations = data.map((conversation) =>
          formatConversation(conversation, currentUser),
        );

        setConversations(formattedConversations);

        if (formattedConversations.length > 0) {
          setActiveChat(formattedConversations[0]);
        } else {
          setActiveChat(null);
        }
      } catch (err) {
        console.error("Failed to fetch conversations:", err);
        setError(err.message || "Unable to load conversations.");
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [token, currentUser]);

  // =========================
  // SEARCH USERS
  // =========================

  useEffect(() => {
    if (!showNewChat) return;

    const query = userSearchQuery.trim();

    if (!query) {
      setUserResults([]);
      setUserSearchError("");
      setSearchingUsers(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setSearchingUsers(true);
        setUserSearchError("");

        const data = await searchUsers(query);

        if (cancelled) return;

        const users = Array.isArray(data) ? data : data.results || [];

        setUserResults(
          users.filter((user) => user.username !== currentUser?.username),
        );
      } catch (err) {
        if (!cancelled) {
          console.error("User search failed:", err);
          setUserSearchError(err.message || "Unable to search users.");
          setUserResults([]);
        }
      } finally {
        if (!cancelled) {
          setSearchingUsers(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [userSearchQuery, showNewChat, currentUser]);

  // =========================
  // START OR OPEN CONVERSATION
  // =========================

  const handleStartChat = async (user) => {
    try {
      setStartingChatId(user.id);
      setUserSearchError("");

      const response = await createConversation(user.id);
      const conversationData = response.conversation || response;

      if (!conversationData.id) {
        throw new Error("Invalid conversation response from server.");
      }

      const formattedChat = formatConversation(
        conversationData,
        currentUser,
        user,
      );

      setConversations((previous) => {
        const exists = previous.some(
          (conversation) => conversation.id === formattedChat.id,
        );

        if (exists) {
          return previous.map((conversation) =>
            conversation.id === formattedChat.id ? formattedChat : conversation,
          );
        }

        return [formattedChat, ...previous];
      });

      setActiveChat(formattedChat);

      setShowNewChat(false);
      setUserSearchQuery("");
      setUserResults([]);
      setUserSearchError("");
      setTypingUser("");
    } catch (err) {
      console.error("Failed to start conversation:", err);
      setUserSearchError(err.message || "Unable to start conversation.");
    } finally {
      setStartingChatId(null);
    }
  };

  // =========================
  // GROUP CHAT
  // =========================

  const handleToggleGroupUser = (userId) => {
    setSelectedUserIds((previous) =>
      previous.includes(userId)
        ? previous.filter((id) => id !== userId)
        : [...previous, userId],
    );
  };

  const handleCreateGroup = async () => {
    const trimmedName = groupName.trim();

    if (!trimmedName) {
      setUserSearchError("Please enter a group name.");
      return;
    }

    if (selectedUserIds.length === 0) {
      setUserSearchError("Please select at least one member.");
      return;
    }

    try {
      setCreatingGroup(true);
      setUserSearchError("");

      const response = await createGroupConversation(
        trimmedName,
        selectedUserIds,
      );

      const conversationData = response.conversation || response;

      if (!conversationData.id) {
        throw new Error("Invalid group conversation response.");
      }

      const formattedGroup = formatConversation(conversationData, currentUser);

      setConversations((previous) => [
        formattedGroup,
        ...previous.filter(
          (conversation) => conversation.id !== formattedGroup.id,
        ),
      ]);

      setActiveChat(formattedGroup);

      setShowNewChat(false);
      setNewChatMode("chat");
      setGroupName("");
      setSelectedUserIds([]);
      setUserSearchQuery("");
      setUserResults([]);
      setUserSearchError("");
      setTypingUser("");
    } catch (err) {
      console.error("Failed to create group:", err);
      setUserSearchError(err.message || "Unable to create group.");
    } finally {
      setCreatingGroup(false);
    }
  };

  // =========================
  // FETCH MESSAGES
  // =========================

  useEffect(() => {
    if (!activeChat || !token) return;

    let cancelled = false;

    const fetchMessages = async () => {
      try {
        const data = await getMessages(activeChat.id);

        if (cancelled) return;

        const formattedMessages = data.results.reverse().map((msg) => ({
          id: msg.id,
          text: msg.content,
          time: new Date(msg.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          sent: msg.sender_username === currentUser?.username,
          delivered: msg.is_delivered,
          read: msg.is_read,
          attachments: msg.attachments || [],
        }));

        setMessages((previous) => ({
          ...previous,
          [activeChat.id]: formattedMessages,
        }));
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };

    fetchMessages();

    return () => {
      cancelled = true;
    };
  }, [activeChat?.id, token, currentUser]);

  // =========================
  // DELETE MESSAGE ATTACHMENT
  // =========================

  const handleDeleteAttachment = async (messageId, attachmentId) => {
    if (!activeChat) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this attachment?",
    );

    if (!confirmed) return;

    try {
      await deleteAttachment(activeChat.id, messageId, attachmentId);

      setMessages((previous) => ({
        ...previous,
        [activeChat.id]: (previous[activeChat.id] || []).map((msg) =>
          msg.id === messageId
            ? {
                ...msg,
                attachments: (msg.attachments || []).filter(
                  (attachment) => attachment.id !== attachmentId,
                ),
              }
            : msg,
        ),
      }));
    } catch (err) {
      console.error("Failed to delete attachment:", err);
      alert(err.message || "Unable to delete attachment.");
    }
  };

  // =========================
  // SEND READ RECEIPTS
  // =========================

  const sendReadReceipts = (chatId, socket = socketRef.current) => {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return;
    }

    const unreadMessageIds = (messages[chatId] || [])
      .filter((msg) => !msg.sent && !msg.read)
      .map((msg) => msg.id);

    if (unreadMessageIds.length === 0) return;

    socket.send(
      JSON.stringify({
        type: "read",
        message_ids: unreadMessageIds,
      }),
    );
  };

  // =========================
  // WEBSOCKET CONNECTION
  // =========================

  useEffect(() => {
    if (!activeChat || !token) return;

    setTypingUser("");

    const socket = createChatSocket(
      activeChat.id,
      (data) => {
        console.log("WebSocket event received:", data);

        // RECEIVE MESSAGE
        if (data.type === "message") {
          const isOwnMessage = data.sender === currentUser?.username;

          const newMessage = {
            id: data.message_id,
            text: data.message,
            time: new Date(data.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            sent: isOwnMessage,
            delivered: false,
            read: false,
          };

          setMessages((previous) => {
            const existingMessages = previous[activeChat.id] || [];

            if (existingMessages.some((msg) => msg.id === newMessage.id)) {
              return previous;
            }

            return {
              ...previous,
              [activeChat.id]: [...existingMessages, newMessage],
            };
          });

          // Automatically mark incoming messages as read
          if (!isOwnMessage) {
            socketRef.current?.send(
              JSON.stringify({
                type: "read",
                message_ids: [data.message_id],
              }),
            );
          }
        }

        // RECEIVE ATTACHMENT
        if (data.type === "attachment_uploaded") {
          if (Number(data.conversation_id) !== Number(activeChat.id)) return;

          getMessages(activeChat.id)
            .then((response) => {
              const formattedMessages = response.results
                .reverse()
                .map((msg) => ({
                  id: msg.id,
                  text: msg.content,
                  time: new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  sent: msg.sender_username === currentUser?.username,
                  delivered: msg.is_delivered,
                  read: msg.is_read,
                  attachments: msg.attachments || [],
                }));

              setMessages((previous) => ({
                ...previous,
                [activeChat.id]: formattedMessages,
              }));
            })
            .catch((err) => {
              console.error("Failed to refresh attachment:", err);
            });
        }

        // RECEIVE DELIVERY RECEIPT
        if (data.type === "delivery_receipt") {
          setMessages((previous) => ({
            ...previous,
            [activeChat.id]: (previous[activeChat.id] || []).map((msg) =>
              msg.id === data.message_id ? { ...msg, delivered: true } : msg,
            ),
          }));
        }

        // RECEIVE READ RECEIPT
        if (data.type === "read_receipt") {
          const readMessageIds = new Set(data.message_ids);

          setMessages((previous) => ({
            ...previous,
            [activeChat.id]: (previous[activeChat.id] || []).map((msg) =>
              readMessageIds.has(msg.id)
                ? { ...msg, delivered: true, read: true }
                : msg,
            ),
          }));
        }

        // RECEIVE TYPING STATUS
        if (data.type === "typing") {
          if (data.username === currentUser?.username) return;

          if (data.is_typing) {
            setTypingUser(data.username);
          } else {
            setTypingUser((previous) =>
              previous === data.username ? "" : previous,
            );
          }
        }

        // RECEIVE ONLINE / OFFLINE STATUS
        if (data.type === "presence") {
          if (data.username === currentUser?.username) return;

          const isOnline = data.status === "online";

          console.log(`${data.username} is ${isOnline ? "online" : "offline"}`);

          setConversations((previous) =>
            previous.map((conversation) =>
              conversation.id === activeChat.id &&
              conversation.name === data.username
                ? { ...conversation, online: isOnline }
                : conversation,
            ),
          );

          setActiveChat((previous) => {
            if (
              !previous ||
              previous.id !== activeChat.id ||
              previous.name !== data.username
            ) {
              return previous;
            }

            return {
              ...previous,
              online: isOnline,
            };
          });
        }
      },

      // WEBSOCKET CONNECTED
      (connectedSocket) => {
        sendReadReceipts(activeChat.id, connectedSocket);
      },
    );

    socketRef.current = socket;

    return () => {
      socket.close();
      socketRef.current = null;
      setTypingUser("");
    };
  }, [activeChat?.id, token, currentUser]);

  // =========================
  // SEND READ RECEIPTS AFTER HISTORY LOADS
  // =========================

  useEffect(() => {
    if (!activeChat || !messages[activeChat.id]) return;

    sendReadReceipts(activeChat.id);
  }, [messages, activeChat?.id]);

  // =========================
  // SELECT CHAT
  // =========================

  const handleSelectChat = (chat) => {
    setTypingUser("");
    setActiveChat(chat);

    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === chat.id
          ? { ...conversation, unread: 0 }
          : conversation,
      ),
    );
  };

  // =========================
  // SEND TYPING STATUS
  // =========================

  const handleTypingChange = (isTyping) => {
    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return;
    }

    socket.send(
      JSON.stringify({
        type: "typing",
        is_typing: isTyping,
      }),
    );
  };

  // =========================
  // SELECT ATTACHMENT
  // =========================

  const handleAttachFile = (file) => {
    if (!file) return;

    setSelectedFile(file);
  };

  // =========================
  // SEND MESSAGE / ATTACHMENT
  // =========================

  const handleSendMessage = async () => {
    const trimmedMessage = message.trim();

    if (!activeChat || (!trimmedMessage && !selectedFile)) return;

    // FILE ATTACHMENT: Use REST API
    if (selectedFile) {
      try {
        setSendingMessage(true);

        const response = await createMessage(
          activeChat.id,
          trimmedMessage,
          selectedFile,
        );

        const newMessage = {
          id: response.id,
          text: response.content,
          time: new Date(response.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          sent: true,
          delivered: response.is_delivered,
          read: response.is_read,
          attachments: response.attachments || [],
        };

        setMessages((previous) => ({
          ...previous,
          [activeChat.id]: [...(previous[activeChat.id] || []), newMessage],
        }));

        setMessage("");
        setSelectedFile(null);
        handleTypingChange(false);
        setTypingUser("");
      } catch (err) {
        console.error("Attachment sending failed:", err);
        alert(err.message || "Unable to send attachment.");
      } finally {
        setSendingMessage(false);
      }

      return;
    }

    // NORMAL TEXT MESSAGE: Keep existing WebSocket flow
    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      alert("WebSocket is not connected. Please try again.");
      return;
    }

    handleTypingChange(false);

    socket.send(
      JSON.stringify({
        type: "message",
        message: trimmedMessage,
      }),
    );

    setMessage("");
    setTypingUser("");
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    socketRef.current?.close();

    localStorage.removeItem("yapzone_token");
    localStorage.removeItem("yapzone_user");

    setToken(null);
    setCurrentUser(null);
    setConversations([]);
    setActiveChat(null);
    setMessages({});
    setMessage("");
    setSelectedFile(null);
    setTypingUser("");

    setShowNewChat(false);
    setUserSearchQuery("");
    setUserResults([]);
    setUserSearchError("");
  };

  // =========================
  // LOGIN / REGISTER SCREEN
  // =========================

  if (!token) {
    return authMode === "login" ? (
      <Login
        onLogin={handleLogin}
        onSwitchToRegister={() => setAuthMode("register")}
      />
    ) : (
      <Register
        onRegister={handleRegister}
        onSwitchToLogin={() => setAuthMode("login")}
      />
    );
  }

  // =========================
  // CHAT DASHBOARD
  // =========================

  return (
    <div className="relative flex h-dvh w-full min-w-0 overflow-hidden bg-[#0b0b12] text-white">
      {/* SIDEBAR */}
      <aside className="h-full shrink-0">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLogout={handleLogout}
          currentUser={currentUser}
        />
      </aside>

      {/* CONVERSATION LIST */}
      <section className="h-full w-[340px] shrink-0 overflow-hidden border-r border-white/10 max-md:w-[290px]">
        <ConversationList
          conversations={conversations}
          activeChat={activeChat}
          onSelectChat={handleSelectChat}
          search={search}
          onSearchChange={setSearch}
          onNewChat={() => setShowNewChat(true)}
          currentUser={currentUser}
        />
      </section>

      {/* MAIN CHAT AREA */}
      <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#0b0b12]">
        {loading ? (
          <div className="flex flex-1 items-center justify-center text-gray-400">
            Loading conversations...
          </div>
        ) : error ? (
          <div className="flex flex-1 items-center justify-center text-red-400">
            {error}
          </div>
        ) : activeChat ? (
          <>
            <ChatHeader
              activeChat={activeChat}
              typingUser={typingUser}
              currentUser={currentUser}
              onGroupDetails={() => setShowGroupDetails(true)}
            />

            {/* GROUP DETAILS MODAL */}
            <GroupDetailsModal
              isOpen={showGroupDetails}
              onClose={() => setShowGroupDetails(false)}
              activeChat={activeChat}
              currentUser={currentUser}
            />

            <MessageList
              messages={messages[activeChat.id] || []}
              onDeleteAttachment={handleDeleteAttachment}
            />

            <MessageInput
              message={message}
              onMessageChange={setMessage}
              onSend={handleSendMessage}
              onTypingChange={handleTypingChange}
              onAttachFile={handleAttachFile}
              selectedFile={selectedFile}
              onRemoveFile={() => setSelectedFile(null)}
              sending={sendingMessage}
            />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-gray-400">
            <MessageCircle size={48} className="text-purple-500" />

            <h2 className="text-lg font-semibold text-white">
              Welcome to YapZone
            </h2>

            <p className="text-sm">Start a conversation with someone.</p>

            <button
              type="button"
              onClick={() => setShowNewChat(true)}
              className="mt-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500"
            >
              Start New Chat
            </button>
          </div>
        )}
      </main>

      {/* GROUP DETAILS MODAL */}
      <GroupDetailsModal
        isOpen={showGroupDetails}
        onClose={() => setShowGroupDetails(false)}
        activeChat={activeChat}
        currentUser={currentUser}
      />

      {/* NEW CHAT MODAL */}
      <NewChatModal
        isOpen={showNewChat}
        onClose={() => {
          setShowNewChat(false);
          setNewChatMode("chat");
          setGroupName("");
          setSelectedUserIds([]);
          setUserSearchQuery("");
          setUserResults([]);
          setUserSearchError("");
        }}
        searchQuery={userSearchQuery}
        onSearchChange={setUserSearchQuery}
        users={userResults}
        loading={searchingUsers}
        error={userSearchError}
        startingChatId={startingChatId}
        onStartChat={handleStartChat}
        mode={newChatMode}
        onModeChange={(mode) => {
          setNewChatMode(mode);
          setUserSearchError("");
          setUserSearchQuery("");
          setUserResults([]);
        }}
        groupName={groupName}
        onGroupNameChange={setGroupName}
        selectedUserIds={selectedUserIds}
        onToggleUser={handleToggleGroupUser}
        onCreateGroup={handleCreateGroup}
        creatingGroup={creatingGroup}
      />
    </div>
  );
}

export default App;
