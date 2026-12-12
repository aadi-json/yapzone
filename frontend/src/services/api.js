const API_BASE_URL = "http://127.0.0.1:8000/api";

const api = async (endpoint, options = {}) => {
  const token = localStorage.getItem("yapzone_token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Token ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage =
      data.error ||
      data.detail ||
      Object.values(data).flat().join(" ") ||
      "API request failed";

    throw new Error(errorMessage);
  }

  return data;
};

// Authentication APIs
export const loginUser = (username, password) =>
  api("/users/login/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

export const registerUser = (userData) =>
  api("/users/register/", {
    method: "POST",
    body: JSON.stringify(userData),
  });

// Chat APIs
export const getConversations = () => api("/chat/conversations/");

export const getMessages = (conversationId) =>
  api(`/chat/conversations/${conversationId}/messages/`);

// User Discovery API
export const searchUsers = (query) =>
  api(`/chat/users/search/?q=${encodeURIComponent(query)}`);

// Create or retrieve direct conversation
export const createConversation = (participantId) =>
  api("/chat/conversations/create/", {
    method: "POST",
    body: JSON.stringify({
      participant_id: participantId,
    }),
  });

// Create group conversation
export const createGroupConversation = (name, participantIds) =>
  api("/chat/groups/", {
    method: "POST",
    body: JSON.stringify({
      name,
      participant_ids: participantIds,
    }),
  });

// Add a member to a group
export const addGroupMember = (conversationId, userId) =>
  api(`/chat/groups/${conversationId}/members/`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  });

// Remove a member from a group
export const removeGroupMember = (conversationId, userId) =>
  api(`/chat/groups/${conversationId}/members/${userId}/`, {
    method: "DELETE",
  });

// Promote a member to moderator
export const promoteGroupMember = (conversationId, userId) =>
  api(`/chat/groups/${conversationId}/members/${userId}/promote/`, {
    method: "POST",
  });

// Demote a moderator to member
export const demoteGroupMember = (conversationId, userId) =>
  api(`/chat/groups/${conversationId}/members/${userId}/demote/`, {
    method: "POST",
  });

// Delete message attachment
export const deleteAttachment = (conversationId, messageId, attachmentId) =>
  api(
    `/chat/conversations/${conversationId}/messages/${messageId}/attachments/${attachmentId}/`,
    {
      method: "DELETE",
    },
  );

// Create message with optional attachment
export const createMessage = (conversationId, content, file = null) => {
  const formData = new FormData();

  formData.append("content", content);

  if (file) {
    formData.append("file", file);
  }

  return api(`/chat/conversations/${conversationId}/messages/send/`, {
    method: "POST",
    body: formData,
  });
};

export default api;
