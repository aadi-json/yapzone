import { useRef } from "react";
import { Paperclip, Image, Smile, Send, X, FileText } from "lucide-react";

function MessageInput({
  message = "",
  onMessageChange = () => {},
  onSend = () => {},
  onTypingChange = () => {},
  onAttachFile = () => {},
  onAttachImage = () => {},
  onEmojiClick = () => {},
  selectedFile = null,
  onRemoveFile = () => {},
  sending = false,
}) {
  const fileInputRef = useRef(null);

  const handleInputChange = (event) => {
    const value = event.target.value;

    onMessageChange(value);
    onTypingChange(Boolean(value.trim()));
  };

  // Open file picker
  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Handle selected file
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      onAttachFile(file);
    }

    // Allow selecting the same file again
    event.target.value = "";
  };

  const handleSend = () => {
    if ((!message.trim() && !selectedFile) || sending) return;

    onTypingChange(false);
    onSend();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const canSend = Boolean(message.trim() || selectedFile);

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <footer
      style={{
        backgroundColor: "#10101a",
        padding: "18px 28px 14px 28px",
      }}
      className="shrink-0 border-t border-white/10"
    >
      <div className="mx-auto w-full max-w-4xl">
        {/* SELECTED FILE PREVIEW */}
        {selectedFile && (
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-purple-500/30 bg-[#1b1b29] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 text-purple-400">
              <FileText size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {selectedFile.name}
              </p>

              <p className="text-xs text-gray-400">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>

            <button
              type="button"
              onClick={onRemoveFile}
              disabled={sending}
              title="Remove file"
              aria-label="Remove selected file"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* HIDDEN FILE INPUT */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.csv,.zip"
          onChange={handleFileChange}
          className="hidden"
        />

        <div
          style={{ padding: "8px 10px 8px 14px", gap: "8px" }}
          className="flex items-center rounded-2xl border border-white/10 bg-[#1b1b29] transition focus-within:border-purple-500/50"
        >
          {/* ATTACH DOCUMENT */}
          <button
            type="button"
            onClick={handleFileButtonClick}
            disabled={sending}
            title="Attach document"
            aria-label="Attach document"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95 disabled:opacity-40"
          >
            <Paperclip size={19} />
          </button>

          {/* ATTACH IMAGE */}
          <button
            type="button"
            onClick={onAttachImage}
            disabled={sending}
            title="Attach image"
            aria-label="Attach image"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95 disabled:opacity-40"
          >
            <Image size={19} />
          </button>

          {/* MESSAGE INPUT */}
          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={() => onTypingChange(false)}
            disabled={sending}
            style={{ padding: "6px 8px" }}
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
          />

          {/* EMOJI */}
          <button
            type="button"
            onClick={onEmojiClick}
            title="Emoji"
            aria-label="Emoji"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/5 hover:text-purple-300 active:scale-95"
          >
            <Smile size={19} />
          </button>

          {/* SEND */}
          <button
            type="button"
            onClick={handleSend}
            disabled={!canSend || sending}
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
