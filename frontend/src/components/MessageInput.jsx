import { Paperclip, Image, Smile, Send } from "lucide-react";

function MessageInput({
  message = "",
  onMessageChange = () => {},
  onSend = () => {},
  onTypingChange = () => {},
  onAttachFile = () => {},
  onAttachImage = () => {},
  onEmojiClick = () => {},
}) {
  const handleInputChange = (event) => {
    const value = event.target.value;

    onMessageChange(value);
    onTypingChange(Boolean(value.trim()));
  };

  const handleSend = () => {
    if (!message.trim()) return;

    onTypingChange(false);
    onSend();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const canSend = Boolean(message.trim());

  return (
    <footer
      style={{
        backgroundColor: "#10101a",
        padding: "18px 28px 14px 28px",
      }}
      className="shrink-0 border-t border-white/10"
    >
      <div className="mx-auto w-full max-w-4xl">
        <div
          style={{ padding: "8px 10px 8px 14px", gap: "8px" }}
          className="flex items-center rounded-2xl border border-white/10 bg-[#1b1b29] transition focus-within:border-purple-500/50"
        >
          <button
            type="button"
            onClick={onAttachFile}
            title="Attach file"
            aria-label="Attach file"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95"
          >
            <Paperclip size={19} />
          </button>

          <button
            type="button"
            onClick={onAttachImage}
            title="Attach image"
            aria-label="Attach image"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95"
          >
            <Image size={19} />
          </button>

          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={() => onTypingChange(false)}
            style={{ padding: "6px 8px" }}
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
          />

          <button
            type="button"
            onClick={onEmojiClick}
            title="Emoji"
            aria-label="Emoji"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95"
          >
            <Smile size={19} />
          </button>

          <button
            type="button"
            onClick={handleSend}
            disabled={!canSend}
            title="Send message"
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-violet-700 text-white shadow-md shadow-purple-600/20 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            <Send size={18} />
          </button>
        </div>

        <p
          style={{ marginTop: "10px" }}
          className="text-center text-[11px] tracking-wide text-gray-500 select-none"
        >
          YapZone · Your conversations, your space.
        </p>
      </div>
    </footer>
  );
}

export default MessageInput;
