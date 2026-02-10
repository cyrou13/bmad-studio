import { ChatMessage } from "./chat-message";
import { Bot } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface ChatPanelProps {
  messages: Message[];
  messagesEndRef?: React.RefObject<HTMLDivElement>;
}

export function ChatPanel({ messages, messagesEndRef }: ChatPanelProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <Bot className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Ready to start</h3>
        <p className="text-base text-muted-foreground max-w-sm">
          Send a message to begin your conversation with the agent.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto" data-testid="chat-panel">
      {messages.map((message, index) => (
        <ChatMessage
          key={`${message.timestamp}-${index}`}
          role={message.role}
          content={message.content}
          timestamp={message.timestamp}
        />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}
