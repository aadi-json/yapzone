import { Search, X, Loader2, MessageCircle, Users, Check } from "lucide-react";

function NewChatModal({
  isOpen,
  onClose,
  searchQuery = "",
  onSearchChange = () => {},
  users = [],
  loading = false,
  error = "",
  startingChatId = null,
  onStartChat = () => {},

  // Group props from App.jsx
  mode = "chat",
  onModeChange = () => {},
  groupName = "",
  onGroupNameChange = () => {},
  selectedUserIds = [],
  onToggleUser = () => {},
  onCreateGroup = () => {},
  creatingGroup = false,
}) {
  if (!isOpen) return null;

  const isGroupMode = mode === "group";

  const isSelected = (userId) =>
    selectedUserIds.some((id) => Number(id) === Number(userId));

  return (
    <div
      style={{ padding: "16px" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        style={{ backgroundColor: "#151521" }}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div
          style={{ padding: "16px 20px" }}
          className="flex items-center justify-between gap-3 border-b border-white/10"
        >
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-white">
              {isGroupMode ? "New Group" : "New Conversation"}
            </h2>

            <p style={{ marginTop: "4px" }} className="text-xs text-gray-400">
              {isGroupMode
                ? "Create a group chat with members"
                : "Search for people on YapZone"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/10 hover:text-white active:scale-95"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* NEW CHAT / NEW GROUP TOGGLE */}
        <div
          style={{
            padding: "12px 20px 0 20px",
            gap: "8px",
            display: "flex",
          }}
        >
          <button
            type="button"
            onClick={() => onModeChange("chat")}
            style={{ padding: "9px 12px", gap: "6px", flex: "1 1 0%" }}
            className={`flex items-center justify-center rounded-xl text-xs font-semibold transition ${
              !isGroupMode
                ? "border border-purple-500/40 bg-purple-600/20 text-purple-300"
                : "border border-white/10 bg-[#1b1b29] text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <MessageCircle size={15} />
            New Chat
          </button>

          <button
            type="button"
            onClick={() => onModeChange("group")}
            style={{ padding: "9px 12px", gap: "6px", flex: "1 1 0%" }}
            className={`flex items-center justify-center rounded-xl text-xs font-semibold transition ${
              isGroupMode
                ? "border border-purple-500/40 bg-purple-600/20 text-purple-300"
                : "border border-white/10 bg-[#1b1b29] text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Users size={15} />
            New Group
          </button>
        </div>

        {/* BODY */}
        <div style={{ padding: "18px 20px 20px 20px" }}>
          {isGroupMode && (
            <div style={{ marginBottom: "14px" }}>
              <label
                htmlFor="yapzone-group-name"
                style={{ display: "block", marginBottom: "6px" }}
                className="text-xs font-medium text-gray-300"
              >
                Group Name
              </label>

              <input
                id="yapzone-group-name"
                type="text"
                value={groupName}
                onChange={(e) => onGroupNameChange(e.target.value)}
                placeholder="Enter group name..."
                style={{
                  backgroundColor: "#20202e",
                  padding: "10px 14px",
                }}
                className="w-full rounded-xl border border-white/10 text-sm text-white outline-none transition focus:border-purple-500/70 placeholder:text-gray-500"
              />

              {selectedUserIds.length > 0 && (
                <div
                  style={{
                    marginTop: "10px",
                    gap: "6px",
                    display: "flex",
                    flexWrap: "wrap",
                  }}
                >
                  {users
                    .filter((user) => isSelected(user.id))
                    .map((member) => (
                      <span
                        key={member.id}
                        style={{
                          padding: "4px 10px",
                          gap: "6px",
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                        className="rounded-full border border-purple-500/30 bg-purple-600/15 text-xs text-purple-200"
                      >
                        {member.username}

                        <button
                          type="button"
                          onClick={() => onToggleUser(member.id)}
                          aria-label={`Remove ${member.username}`}
                          className="text-purple-300 hover:text-white"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                </div>
              )}

              {error && (
                <p
                  style={{ marginTop: "8px", padding: "8px 12px" }}
                  className="rounded-lg border border-red-500/20 bg-red-500/10 text-xs text-red-400"
                >
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={onCreateGroup}
                disabled={
                  creatingGroup ||
                  !groupName.trim() ||
                  selectedUserIds.length === 0
                }
                style={{ marginTop: "12px", padding: "10px 14px" }}
                className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-xs font-semibold text-white shadow-md shadow-purple-600/20 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creatingGroup
                  ? "Creating Group..."
                  : `Create Group (${selectedUserIds.length} selected)`}
              </button>
            </div>
          )}

          {/* USER SEARCH */}
          <div
            style={{
              backgroundColor: "#20202e",
              padding: "11px 14px",
              gap: "12px",
              display: "flex",
              alignItems: "center",
            }}
            className="rounded-xl border border-white/10 transition focus-within:border-purple-500/70"
          >
            <Search size={18} className="shrink-0 text-gray-400" />

            <input
              type="text"
              autoFocus
              placeholder={
                isGroupMode
                  ? "Search members to add..."
                  : "Search by username..."
              }
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              style={{
                backgroundColor: "transparent",
                padding: 0,
                margin: 0,
                minWidth: 0,
                flex: "1 1 0%",
              }}
              className="text-sm text-white outline-none placeholder:text-gray-500"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-gray-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* RESULTS */}
          <div
            style={{ marginTop: "16px" }}
            className="max-h-[250px] min-h-[110px] overflow-y-auto"
          >
            {!searchQuery.trim() ? (
              <div
                style={{ padding: "32px 16px" }}
                className="flex flex-col items-center justify-center text-center"
              >
                {isGroupMode ? (
                  <Users
                    size={28}
                    style={{ marginBottom: "12px" }}
                    className="text-gray-400"
                  />
                ) : (
                  <Search
                    size={28}
                    style={{ marginBottom: "12px" }}
                    className="text-gray-400"
                  />
                )}

                <p className="text-sm font-medium text-gray-200">
                  {isGroupMode
                    ? "Select members for your group"
                    : "Find people on YapZone"}
                </p>

                <p
                  style={{ marginTop: "6px" }}
                  className="text-xs text-gray-400"
                >
                  Enter a username to search.
                </p>
              </div>
            ) : loading ? (
              <div
                style={{ padding: "36px 16px", gap: "8px", display: "flex" }}
                className="items-center justify-center text-sm text-gray-400"
              >
                <Loader2 size={18} className="animate-spin text-purple-400" />
                Searching users...
              </div>
            ) : error && !isGroupMode ? (
              <p
                style={{ padding: "32px 16px" }}
                className="text-center text-sm text-red-400"
              >
                {error}
              </p>
            ) : users.length > 0 ? (
              <div
                style={{ display: "flex", flexDirection: "column", gap: "8px" }}
              >
                {users.map((user) => {
                  const selected = isSelected(user.id);

                  return (
                    <button
                      key={user.id}
                      type="button"
                      disabled={!isGroupMode && startingChatId !== null}
                      onClick={() =>
                        isGroupMode ? onToggleUser(user.id) : onStartChat(user)
                      }
                      style={{
                        padding: "12px",
                        gap: "12px",
                        display: "flex",
                        alignItems: "center",
                      }}
                      className={`w-full rounded-xl border text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        isGroupMode && selected
                          ? "border-purple-500/40 bg-purple-600/15"
                          : "border-transparent hover:border-purple-500/30 hover:bg-purple-600/10"
                      }`}
                    >
                      {/* AVATAR */}
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-lg font-semibold text-white">
                        {user.username?.charAt(0).toUpperCase() || "U"}

                        {user.is_online && (
                          <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#151521] bg-emerald-400" />
                        )}
                      </div>

                      {/* USER DETAILS */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {user.username}
                        </p>

                        <p
                          style={{ marginTop: "4px" }}
                          className={`text-xs ${
                            user.is_online
                              ? "text-emerald-400"
                              : "text-gray-400"
                          }`}
                        >
                          {user.is_online ? "Online" : "Offline"}
                        </p>
                      </div>

                      {/* ACTION / SELECTION */}
                      {isGroupMode ? (
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                            selected
                              ? "border-purple-500 bg-purple-600 text-white"
                              : "border-white/15 bg-[#1b1b29] text-transparent"
                          }`}
                        >
                          <Check size={14} />
                        </span>
                      ) : startingChatId === user.id ? (
                        <Loader2
                          size={18}
                          className="shrink-0 animate-spin text-purple-400"
                        />
                      ) : (
                        <MessageCircle
                          size={18}
                          className="shrink-0 text-gray-400"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: "32px 16px" }} className="text-center">
                <p className="text-sm font-medium text-gray-200">
                  No users found.
                </p>

                <p
                  style={{ marginTop: "6px" }}
                  className="text-xs text-gray-400"
                >
                  Try searching with another username.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div
          style={{ padding: "12px 20px" }}
          className="border-t border-white/10"
        >
          <p className="text-center text-xs text-gray-400">
            {isGroupMode
              ? `${selectedUserIds.length} member${selectedUserIds.length === 1 ? "" : "s"} selected`
              : "Select a user to start chatting instantly."}
          </p>
        </div>
      </div>
    </div>
  );
}

export default NewChatModal;
