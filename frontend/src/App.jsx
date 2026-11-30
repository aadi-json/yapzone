import { useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import ConversationList from "./components/ConversationList";
import ChatHeader from "./components/ChatHeader";
import MessageList from "./components/MessageList";
import MessageInput from "./components/MessageInput";

import { getConversations, getMessages } from "./services/api";
import { createChatSocket } from "./services/websocket";

function App() {
  const socketRef = useRef(null);
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState({});
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH REAL CONVERSATIONS FROM DJANGO
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getConversations();

        const formattedConversations = data.map((conversation) => {
          const otherParticipant = conversation.participants.find(
            (participant) => participant.username !== "aditya",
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
  }, []);

  //FETCH MESSAGES
  useEffect(() => {
    if (!activeChat) return;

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
          sent: msg.sender_username === "aditya",
          read: false,
        }));

        setMessages((previous) => ({
          ...previous,
          [activeChat.id]: formattedMessages,
        }));
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      }
    };

    fetchMessages();
  }, [activeChat?.id]);

  //CREATING WEBSOCKET CONNECTION
  useEffect(() => {
    if (!activeChat) return;

    const socket = createChatSocket(activeChat.id, (data) => {
      console.log("WebSocket event received:", data);

      if (data.type === "message") {
        const newMessage = {
          id: data.message_id,
          text: data.message,
          time: new Date(data.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          sent: data.sender === "aditya",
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
    });

    socketRef.current = socket;

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [activeChat?.id]);

  // SELECT CONVERSATION
  const handleSelectChat = (chat) => {
    setActiveChat(chat);
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === chat.id
          ? { ...conversation, unread: 0 }
          : conversation,
      ),
    );
  };

  // SEND MESSAGE (LOCAL FOR NOW)
  const handleSendMessage = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || !activeChat) return;

    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      alert("WebSocket is not connected. Please try again.");
      return;
    }

    socket.send(
      JSON.stringify({
        type: "message",
        message: trimmedMessage,
      }),
    );

    setMessage("");
  };

  return (
    <div className="flex h-dvh w-full min-w-0 overflow-hidden bg-[#0b0b12] text-white">
      {/* NAVIGATION SIDEBAR */}
      <aside className="h-full shrink-0">
        <Sidebar />
      </aside>

      {/* CONVERSATION PANEL */}
      <section className="h-full w-[340px] shrink-0 overflow-hidden border-r border-white/10 max-md:w-[290px]">
        <ConversationList
          conversations={conversations}
          activeChat={activeChat}
          onSelectChat={handleSelectChat}
          search={search}
          onSearchChange={setSearch}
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
            <ChatHeader activeChat={activeChat} />

            <MessageList messages={messages[activeChat.id] || []} />

            <MessageInput
              message={message}
              onMessageChange={setMessage}
              onSend={handleSendMessage}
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
