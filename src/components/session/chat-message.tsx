import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export function ChatMessage({ role, content, timestamp }: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div
      data-testid="chat-message"
      className={`flex gap-5 p-5 border-b border-l-4 transition-all duration-200 animate-fadeIn ${
        isUser
          ? "bg-[var(--bg-secondary)] border-l-[var(--accent-primary)]"
          : "bg-[var(--bg-primary)] border-l-[var(--regulatory-primary)]"
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-11 h-11 rounded-lg flex items-center justify-center shadow-sm ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground"
        }`}
      >
        {isUser ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-3 mb-2">
          <span className="font-bold text-base text-foreground">
            {isUser ? "You" : "Agent"}
          </span>
          <span className="text-sm text-muted-foreground font-medium">
            {new Date(timestamp).toLocaleTimeString()}
          </span>
        </div>

        <div className="prose prose-base dark:prose-invert max-w-none text-foreground">
          {isUser ? (
            <p className="whitespace-pre-wrap m-0 text-base">{content}</p>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Style code blocks
                code({ node, inline, className, children, ...props }) {
                  return inline ? (
                    <code
                      className="px-2 py-1 rounded bg-muted text-base font-mono border"
                      {...props}
                    >
                      {children}
                    </code>
                  ) : (
                    <code
                      className="block p-4 rounded bg-muted text-base overflow-x-auto font-mono border"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                // Style links
                a({ node, children, ...props }) {
                  return (
                    <a
                      className="text-primary hover:underline font-semibold"
                      target="_blank"
                      rel="noopener noreferrer"
                      {...props}
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {content}
            </ReactMarkdown>
          )}
        </div>
      </div>
    </div>
  );
}
