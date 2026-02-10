export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-4 py-3 animate-fadeIn">
      <div className="flex gap-1">
        <div className="typing-dot w-2 h-2 rounded-full bg-[var(--text-secondary)]" />
        <div className="typing-dot w-2 h-2 rounded-full bg-[var(--text-secondary)]" />
        <div className="typing-dot w-2 h-2 rounded-full bg-[var(--text-secondary)]" />
      </div>
      <span className="text-sm text-[var(--text-tertiary)]">Agent is thinking...</span>
    </div>
  );
}
