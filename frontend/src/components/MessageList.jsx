import { useEffect, useRef } from "react";
import { Check, CheckCheck, FileText, Download, Trash2 } from "lucide-react";

const API_ORIGIN = "http://127.0.0.1:8000";

const getFileUrl = (file) => {
  if (!file) return "";

  if (file.startsWith("http")) {
    return file;
  }

  return `${API_ORIGIN}${file.startsWith("/") ? file : `/${file}`}`;
};

const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

function MessageList({ messages = [], onDeleteAttachment }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  return (
    <section
      style={{ marginLeft: "16px" }}
      className="ml-3 flex min-h-0 flex-1 flex-col overflow-y-auto scroll-smooth bg-[#0b0b12] pl-4 sm:ml-4 sm:pl-6"
    >
      <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        {/* DATE DIVIDER */}
        <div className="my-2 flex justify-center">
          <span
            style={{ padding: "6px 16px" }}
            className="rounded-full border border-white/10 bg-[#171724] px-4 py-1.5 text-[11px] font-medium tracking-wide text-gray-400"
          >
            Today
          </span>
        </div>

        {/* MESSAGES */}
        <div className="mt-auto flex flex-col gap-4 pt-4">
          {messages.map((msg) => {
            const isSent = Boolean(msg.sent);

            return (
              <div
                key={msg.id}
                className={`flex w-full ${
                  isSent ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  style={{ padding: "14px 18px", minHeight: "52px" }}
                  className={`group relative flex min-h-[52px] max-w-[78%] flex-col gap-2 rounded-2xl px-4.5 py-3.5 shadow-sm sm:max-w-[65%] md:max-w-[55%] ${
                    isSent
                      ? "rounded-br-[4px] bg-gradient-to-br from-purple-600 to-violet-700 text-white"
                      : "rounded-bl-[4px] border border-white/10 bg-[#181826] text-gray-100"
                  }`}
                >
                  {/* MESSAGE TEXT */}
                  {msg.text && (
                    <p className="min-w-0 whitespace-pre-wrap break-words text-[14px] leading-[1.55]">
                      {msg.text}
                    </p>
                  )}

                  {/* ATTACHMENTS */}
                  {msg.attachments?.length > 0 && (
                    <div className="flex w-full flex-col gap-2">
                      {msg.attachments.map((attachment) => {
                        const fileUrl = getFileUrl(attachment.file);
                        const isImage =
                          attachment.file_type?.startsWith("image/");

                        return (
                          <div
                            key={attachment.id}
                            className="overflow-hidden rounded-xl border border-white/15 bg-black/10"
                          >
                            {/* IMAGE PREVIEW */}
                            {isImage && (
                              <a
                                href={fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <img
                                  src={fileUrl}
                                  alt={attachment.file_name}
                                  className="max-h-64 w-full rounded-t-xl object-contain"
                                />
                              </a>
                            )}

                            {/* FILE INFORMATION */}
                            <div className="flex items-center gap-3 p-3">
                              <FileText size={22} className="shrink-0" />

                              <div className="min-w-0 flex-1">
                                <a
                                  href={fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block truncate text-sm font-medium underline decoration-white/40 underline-offset-2 hover:decoration-white"
                                >
                                  {attachment.file_name}
                                </a>

                                <span className="text-[11px] opacity-70">
                                  {formatFileSize(attachment.file_size)}
                                </span>
                              </div>

                              {/* DOWNLOAD */}
                              <a
                                href={fileUrl}
                                download={attachment.file_name}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Download attachment"
                                className="rounded-lg p-2 transition hover:bg-white/10"
                              >
                                <Download size={17} />
                              </a>

                              {/* DELETE - ONLY OWN MESSAGES */}
                              {isSent && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onDeleteAttachment?.(msg.id, attachment.id)
                                  }
                                  title="Delete attachment"
                                  className="rounded-lg p-2 text-red-300 transition hover:bg-red-500/20 hover:text-red-200"
                                >
                                  <Trash2 size={17} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* MESSAGE TIME AND STATUS */}
                  <div className="flex w-full items-center justify-end gap-2">
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 text-[11px] leading-none select-none ${
                        isSent ? "text-purple-100/80" : "text-gray-400"
                      }`}
                    >
                      <span>{msg.time}</span>

                      {/* MESSAGE STATUS */}
                      {isSent && (
                        <>
                          {msg.read ? (
                            <CheckCheck
                              size={14}
                              className="text-cyan-300"
                              aria-label="Read"
                              title="Read"
                            />
                          ) : msg.delivered ? (
                            <CheckCheck
                              size={14}
                              className="text-purple-200"
                              aria-label="Delivered"
                              title="Delivered"
                            />
                          ) : (
                            <Check
                              size={14}
                              className="text-purple-200/80"
                              aria-label="Sent"
                              title="Sent"
                            />
                          )}
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          <div ref={bottomRef} />
        </div>
      </div>
    </section>
  );
}

export default MessageList;
