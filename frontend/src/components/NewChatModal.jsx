import { Search, X, Loader2, MessageCircle } from "lucide-react";

function NewChatModal({
  isOpen,
  onClose,
  searchQuery,
  onSearchChange,
  users,
  loading,
  error,
  startingChatId,
  onStartChat,
}) {
  if (!isOpen) return null;

  return (
    <div
      style={{ padding: "16px" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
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
              New Conversation
            </h2>

            <p style={{ marginTop: "4px" }} className="text-xs text-gray-400">
              Search for people on YapZone
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/10 hover:text-white active:scale-95"
            aria-label="Close new chat"
          >
            <X size={20} />
          </button>
        </div>

        {/* SEARCH & RESULTS */}
        <div style={{ padding: "20px" }}>
          <div
            style={{
              backgroundColor: "#20202e",
              padding: "11px 14px",
              gap: "12px",
            }}
            className="flex items-center rounded-xl border border-white/10 transition focus-within:border-purple-500/70"
          >
            <Search size={18} className="shrink-0 text-gray-400" />

            <input
              type="text"
              autoFocus
              placeholder="Search by username..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              style={{ padding: 0, margin: 0, minWidth: 0, flex: "1 1 0%" }}
              className="bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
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
            style={{ marginTop: "20px" }}
            className="max-h-[320px] min-h-[120px] overflow-y-auto"
          >
            {!searchQuery.trim() ? (
              <div
                style={{ padding: "36px 16px" }}
                className="flex flex-col items-center justify-center text-center"
              >
                <Search
                  size={30}
                  style={{ marginBottom: "12px" }}
                  className="text-gray-400"
                />

                <p className="text-sm font-medium text-gray-200">
                  Find people on YapZone
                </p>

                <p
                  style={{ marginTop: "6px" }}
                  className="text-xs text-gray-400"
                >
                  Enter a username to get started.
                </p>
              </div>
            ) : loading ? (
              <div
                style={{ padding: "40px 16px", gap: "8px" }}
                className="flex items-center justify-center text-sm text-gray-400"
              >
                <Loader2 size={18} className="animate-spin text-purple-400" />
                Searching users...
              </div>
            ) : error ? (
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
                {users.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    disabled={startingChatId !== null}
                    onClick={() => onStartChat(user)}
                    style={{ padding: "12px", gap: "12px" }}
                    className="flex w-full items-center rounded-xl border border-transparent text-left transition hover:border-purple-500/30 hover:bg-purple-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {/* AVATAR */}
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-lg font-semibold text-white">
                      {user.username.charAt(0).toUpperCase()}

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
                          user.is_online ? "text-emerald-400" : "text-gray-400"
                        }`}
                      >
                        {user.is_online ? "Online" : "Offline"}
                      </p>
                    </div>

                    {/* ACTION */}
                    {startingChatId === user.id ? (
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
                ))}
              </div>
            ) : (
              <div style={{ padding: "36px 16px" }} className="text-center">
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
            Select a user to start chatting instantly.
          </p>
        </div>
      </div>
    </div>
  );
}

export default NewChatModal;
