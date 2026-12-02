import { useEffect, useRef, useState } from "react";

import Sidebar from "./components/Sidebar";
import ConversationList from "./components/ConversationList";
import ChatHeader from "./components/ChatHeader";
import MessageList from "./components/MessageList";
import MessageInput from "./components/MessageInput";
import Login from "./components/Login";
import Register from "./components/Register";

import {
  getConversations,
  getMessages,
  loginUser,
  registerUser,
} from "./services/api";

import { createChatSocket } from "./services/websocket";

function App() {
  const socketRef = useRef(null);

  const [token, setToken] = useState(() =>
    localStorage.getItem("yapzone_token"),
  );

  const [currentUser, setCurrentUser] = useState(() =>
    JSON.parse(localStorage.getItem("yapzone_user") || "null"),
  );

  const [authMode, setAuthMode] = useState("login");

  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState({});
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("messages");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [typingUser, setTypingUser] = useState("");

  // LOGIN
  const handleLogin = async (username, password) => {
    const data = await loginUser(username, password);

    localStorage.setItem("yapzone_token", data.token);
    localStorage.setItem("yapzone_user", JSON.stringify(data.user));

    setToken(data.token);
    setCurrentUser(data.user);
  };

  // REGISTER
  const handleRegister = async (userData) => {
    await registerUser(userData);
    setAuthMode("login");
  };

  // FETCH CONVERSATIONS
  useEffect(() => {
    if (!token) return;

    const fetchConversations = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getConversations();

        const formattedConversations = data.map((conversation) => {
          const otherParticipant = conversation.participants.find(
            (participant) => participant.username !== currentUser?.username,
          );

          const name = conversation.is_group
            ? conversation.name || "Group Conversation"
            : otherParticipant?.username || "Unknown User";

          return {
            id: conversation.id,
            name,
            message: "",
            time: "",
            online: false,
            unread: 0,
            avatar: name.charAt(0).toUpperCase(),
            group: conversation.is_group,
          };
        });

        setConversations(formattedConversations);

        if (formattedConversations.length > 0) {
          setActiveChat(formattedConversations[0]);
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

  // FETCH MESSAGES
  useEffect(() => {
    if (!activeChat || !token) return;

    const fetchMessages = async () => {
      try {
        const data = await getMessages(activeChat.id);

        const formattedMessages = data.results.reverse().map((msg) => ({
          id: msg.id,
          text: msg.content,
          time: new Date(msg.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          sent: msg.sender_username === currentUser?.username,
          read: false,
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
  }, [activeChat?.id, token, currentUser]);

  // WEBSOCKET CONNECTION
  useEffect(() => {
    if (!activeChat || !token) return;

    setTypingUser("");

    const socket = createChatSocket(activeChat.id, (data) => {
      console.log("WebSocket event received:", data);

      // RECEIVE MESSAGE
      if (data.type === "message") {
        const newMessage = {
          id: data.message_id,
          text: data.message,
          time: new Date(data.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          sent: data.sender === currentUser?.username,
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

        // Update conversation list
        setConversations((previous) =>
          previous.map((conversation) =>
            conversation.id === activeChat.id &&
            conversation.name === data.username
              ? { ...conversation, online: isOnline }
              : conversation,
          ),
        );

        // Update active chat header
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
    });

    socketRef.current = socket;

    return () => {
      socket.close();
      socketRef.current = null;
      setTypingUser("");
    };
  }, [activeChat?.id, token, currentUser]);

  // SELECT CHAT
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

  // SEND TYPING STATUS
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

  // SEND MESSAGE
  const handleSendMessage = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || !activeChat) return;

    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      alert("WebSocket is not connected. Please try again.");
      return;
    }

    // Stop typing indicator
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

  // LOGOUT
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
    setTypingUser("");
  };

  // SHOW LOGIN / REGISTER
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

  // CHAT DASHBOARD
  return (
    <div className="flex h-dvh w-full min-w-0 overflow-hidden bg-[#0b0b12] text-white">
      <aside className="h-full shrink-0">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLogout={handleLogout}
          currentUser={currentUser}
        />
      </aside>

      <section className="h-full w-[340px] shrink-0 overflow-hidden border-r border-white/10 max-md:w-[290px]">
        <ConversationList
          conversations={conversations}
          activeChat={activeChat}
          onSelectChat={handleSelectChat}
          search={search}
          onSearchChange={setSearch}
          currentUser={currentUser}
        />
      </section>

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
            <ChatHeader activeChat={activeChat} typingUser={typingUser} />

            <MessageList messages={messages[activeChat.id] || []} />

            <MessageInput
              message={message}
              onMessageChange={setMessage}
              onSend={handleSendMessage}
              onTypingChange={handleTypingChange}
            />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-gray-400">
            No conversations available.
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
