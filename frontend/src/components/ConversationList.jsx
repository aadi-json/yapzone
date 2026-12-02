import { Search, Plus, MoreVertical } from "lucide-react";

function ConversationList({
  conversations = [],
  activeChat,
  onSelectChat = () => {},
  search = "",
  onSearchChange = () => {},
  onNewChat = () => {},
  currentUser = null,
}) {
  const filteredConversations = conversations.filter((chat) =>
    chat.name.toLowerCase().includes(search.toLowerCase()),
  );

  const username = currentUser?.username || "User";
  const avatar = username.charAt(0).toUpperCase();

  return (
    <aside
      style={{ backgroundColor: "#11111c" }}
      className="flex h-full w-[340px] shrink-0 flex-col border-r border-white/10"
    >
      {/* HEADER */}
      <div
        style={{ padding: "26px 20px 16px 20px" }}
        className="flex items-start justify-between gap-3"
      >
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Messages<span className="text-purple-500">.</span>
          </h1>

          <p style={{ marginTop: "6px" }} className="text-sm text-gray-400">
            Stay connected
          </p>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          title="New conversation"
          aria-label="New conversation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md shadow-purple-600/20 transition hover:bg-purple-500 active:scale-95"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* SEARCH */}
      <div
        style={{ padding: "0 20px", marginBottom: "20px" }}
        className="mb-5 px-5"
      >
        <div
          style={{ padding: "10px 14px" }}
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#1b1b29] transition focus-within:border-purple-500/50"
        >
          <Search size={17} className="shrink-0 text-gray-400" />

          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* CONVERSATION LIST */}
      <div
        style={{ padding: "4px 14px 16px 14px" }}
        className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-4"
      >
        <p
          style={{
            marginTop: "6px",
            marginBottom: "14px",
            paddingLeft: "8px",
            backgroundColor: "transparent",
          }}
          className="mt-1.5 mb-3.5 bg-transparent px-2 text-xs font-semibold uppercase tracking-widest text-gray-400"
        >
          Recent conversations
        </p>

        <div style={{ gap: "10px" }} className="flex flex-col gap-2.5">
          {filteredConversations.map((chat) => {
            const isSelected = activeChat?.id === chat.id;

            return (
              <button
                key={chat.id}
                type="button"
                onClick={() => onSelectChat(chat)}
                style={{ padding: "12px" }}
                className={`flex w-full items-center gap-3 rounded-xl border text-left transition ${
                  isSelected
                    ? "border-purple-500/30 bg-purple-600/15"
                    : "border-transparent hover:bg-white/5"
                }`}
              >
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-lg font-semibold text-white">
                  {chat.avatar}

                  {chat.online && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#11111c] bg-green-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold text-white">
                      {chat.name}
                    </h3>

                    <span className="shrink-0 text-[11px] text-gray-400">
                      {chat.time}
                    </span>
                  </div>

                  <p
                    style={{ marginTop: "4px" }}
                    className="mt-1 truncate text-xs text-gray-400"
                  >
                    {chat.message}
                  </p>
                </div>

                {chat.unread > 0 && (
                  <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-purple-600 px-1.5 text-[10px] font-bold text-white">
                    {chat.unread}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {filteredConversations.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-gray-400">
            No conversations found.
          </p>
        )}
      </div>

      {/* USER PROFILE */}
      <div
        style={{ padding: "14px 16px" }}
        className="border-t border-white/10 p-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 font-semibold text-white">
            {avatar}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {username}
            </p>

            <p className="mt-1 text-xs text-green-400">Available</p>
          </div>

          <button
            type="button"
            title="Profile options"
            aria-label="Profile options"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-white/5 hover:text-white"
          >
            <MoreVertical size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default ConversationList;
