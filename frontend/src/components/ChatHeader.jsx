import { Phone, Video, MoreVertical, Search } from "lucide-react";

function ChatHeader({
  activeChat,
  typingUser = null,
  onSearchClick = () => {},
  onVoiceCall = () => {},
  onVideoCall = () => {},
  onMoreOptions = () => {},
}) {
  if (!activeChat) return null;

  const isTyping = Boolean(typingUser);

  return (
    <header
      style={{ backgroundColor: "#10101a", padding: "0 28px" }}
      className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-7 select-none"
    >
      {/* USER INFORMATION */}
      <div className="flex min-w-0 items-center gap-4">
        {/* AVATAR */}
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-lg font-semibold text-white">
          {activeChat.avatar}

          {activeChat.online && (
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#10101a] bg-emerald-400" />
          )}
        </div>

        {/* NAME AND STATUS */}
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-white">
            {activeChat.name}
          </h2>

          <div
            style={{ marginTop: "4px" }}
            className="mt-1 flex items-center gap-1.5"
          >
            {isTyping ? (
              <>
                <span className="h-2 w-2 animate-pulse rounded-full bg-purple-400" />

                <span className="text-xs font-medium text-purple-400">
                  {typingUser} is typing...
                </span>
              </>
            ) : (
              <>
                <span
                  className={`h-2 w-2 rounded-full ${
                    activeChat.online ? "bg-emerald-400" : "bg-gray-500"
                  }`}
                />

                <span
                  className={`text-xs font-medium ${
                    activeChat.online ? "text-emerald-400" : "text-gray-400"
                  }`}
                >
                  {activeChat.online ? "Online" : "Offline"}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div style={{ gap: "8px" }} className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onSearchClick}
          title="Search messages"
          aria-label="Search messages"
          style={{ padding: "10px" }}
          className="hidden h-10 w-10 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95 sm:flex"
        >
          <Search size={19} />
        </button>

        <button
          type="button"
          onClick={onVoiceCall}
          title="Voice call"
          aria-label="Voice call"
          style={{ padding: "10px" }}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95"
        >
          <Phone size={19} />
        </button>

        <button
          type="button"
          onClick={onVideoCall}
          title="Video call"
          aria-label="Video call"
          style={{ padding: "10px" }}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95"
        >
          <Video size={20} />
        </button>

        <button
          type="button"
          onClick={onMoreOptions}
          title="More options"
          aria-label="More options"
          style={{ padding: "10px" }}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95"
        >
          <MoreVertical size={20} />
        </button>
      </div>
    </header>
  );
}

export default ChatHeader;
