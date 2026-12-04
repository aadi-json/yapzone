import { useEffect, useRef } from "react";
import { Check, CheckCheck } from "lucide-react";

function MessageList({ messages = [] }) {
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
                  className={`group relative flex min-h-[52px] max-w-[78%] items-center rounded-2xl px-4.5 py-3.5 shadow-sm sm:max-w-[65%] md:max-w-[55%] ${
                    isSent
                      ? "rounded-br-[4px] bg-gradient-to-br from-purple-600 to-violet-700 text-white"
                      : "rounded-bl-[4px] border border-white/10 bg-[#181826] text-gray-100"
                  }`}
                >
                  <div className="flex w-full flex-wrap items-end justify-end gap-x-3 gap-y-1">
                    <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-[14px] leading-[1.55]">
                      {msg.text}
                    </p>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 text-[11px] leading-none select-none ${
                        isSent ? "text-purple-100/80" : "text-gray-400"
                      }`}
                    >
                      <span>{msg.time}</span>

                      {/* MESSAGE STATUS */}
                      {isSent && (
                        <>
                          {/* READ */}
                          {msg.read ? (
                            <CheckCheck
                              size={14}
                              className="text-cyan-300"
                              aria-label="Read"
                              title="Read"
                            />
                          ) : /* DELIVERED */
                          msg.delivered ? (
                            <CheckCheck
                              size={14}
                              className="text-purple-200"
                              aria-label="Delivered"
                              title="Delivered"
                            />
                          ) : (
                            /* SENT */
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
