/**
 * Simple in-memory store to track session metadata
 * Complements the process manager by tracking session state at a higher level
 */

interface SessionMetadata {
  sessionId: string;
  projectId: string;
  agentSlug: string;
  status: "active" | "idle" | "completed" | "error";
  startedAt: number;
  lastActivityAt: number;
}

class SessionStore {
  private sessions: Map<string, SessionMetadata> = new Map();
  private activeSessionId: string | null = null;

  /**
   * Register a new session
   */
  register(sessionId: string, projectId: string, agentSlug: string): void {
    const metadata: SessionMetadata = {
      sessionId,
      projectId,
      agentSlug,
      status: "active",
      startedAt: Date.now(),
      lastActivityAt: Date.now(),
    };

    this.sessions.set(sessionId, metadata);
    this.activeSessionId = sessionId;
  }

  /**
   * Update session status
   */
  updateStatus(
    sessionId: string,
    status: "active" | "idle" | "completed" | "error"
  ): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = status;
      session.lastActivityAt = Date.now();

      if (status === "completed" || status === "error") {
        if (this.activeSessionId === sessionId) {
          this.activeSessionId = null;
        }
      }
    }
  }

  /**
   * Mark session as having activity
   */
  touch(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActivityAt = Date.now();
    }
  }

  /**
   * Get session metadata
   */
  get(sessionId: string): SessionMetadata | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Get active session ID
   */
  getActiveSessionId(): string | null {
    return this.activeSessionId;
  }

  /**
   * Check if there's an active session
   */
  hasActiveSession(): boolean {
    return this.activeSessionId !== null;
  }

  /**
   * Remove session from store
   */
  remove(sessionId: string): void {
    this.sessions.delete(sessionId);
    if (this.activeSessionId === sessionId) {
      this.activeSessionId = null;
    }
  }

  /**
   * Get all sessions for a project
   */
  getByProject(projectId: string): SessionMetadata[] {
    return Array.from(this.sessions.values()).filter(
      (s) => s.projectId === projectId
    );
  }

  /**
   * Clear all sessions (for testing)
   */
  clear(): void {
    this.sessions.clear();
    this.activeSessionId = null;
  }
}

// Export singleton instance
export const sessionStore = new SessionStore();
