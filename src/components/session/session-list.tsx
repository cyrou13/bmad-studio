import { SessionCard } from "./session-card";
import type { Session } from "@/types/session";

interface SessionListProps {
  sessions: Session[];
  onResume: (sessionId: string) => void;
}

export function SessionList({ sessions, onResume }: SessionListProps) {
  if (sessions.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
        <p>No sessions yet</p>
        <p className="text-sm mt-1">Launch an agent to start a new session</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sessions.map((session) => (
        <SessionCard key={session.id} session={session} onResume={onResume} />
      ))}
    </div>
  );
}
