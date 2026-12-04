const WS_BASE_URL = "ws://127.0.0.1:8000";

export const createChatSocket = (conversationId, onMessage, onOpen) => {
  const token = localStorage.getItem("yapzone_token");

  if (!token) {
    throw new Error("Authentication token not found.");
  }

  const socket = new WebSocket(
    `${WS_BASE_URL}/ws/chat/${conversationId}/?token=${encodeURIComponent(token)}`,
  );

  socket.onopen = () => {
    console.log(`WebSocket connected: conversation ${conversationId}`);
    onOpen?.(socket);
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (error) {
      console.error("Invalid WebSocket message:", error);
    }
  };

  socket.onerror = (error) => {
    console.error("WebSocket error:", error);
  };

  socket.onclose = (event) => {
    console.log("WebSocket disconnected:", event.code);
  };

  return socket;
};
