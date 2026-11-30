const API_BASE_URL = "http://127.0.0.1:8000/api";

const api = async (endpoint, options = {}) => {
  const token = localStorage.getItem("yapzone_token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Token ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "API request failed");
  }

  return response.json();
};

export const getConversations = () => api("/chat/conversations/");

export const getMessages = (conversationId) =>
  api(`/chat/conversations/${conversationId}/messages/`);

export const sendMessage = (conversationId, content) =>
  api(`/chat/conversations/${conversationId}/messages/send/`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });

export default api;
