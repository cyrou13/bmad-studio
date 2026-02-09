import { execa, type ExecaChildProcess } from "execa";
import { parseStreamLine, createStreamState } from "./stream-parser";
import type { StreamEvent } from "@/types/stream-events";

export interface SessionProcess {
  sessionId: string;
  agentSlug: string;
  projectPath: string;
  process: ExecaChildProcess | null;
  state: ReturnType<typeof createStreamState>;
  isActive: boolean;
}

/**
 * Singleton process manager - enforces single active session
 */
class ProcessManager {
  private activeSession: SessionProcess | null = null;
  private lastSpawnTime = 0;
  private readonly RATE_LIMIT_MS = 2000; // 2 seconds between spawns

  /**
   * Spawn a new Claude Code session
   */
  async spawnSession(
    sessionId: string,
    agentSlug: string,
    projectPath: string,
    onEvent: (event: StreamEvent) => void,
    onError: (error: Error) => void,
    onEnd: () => void
  ): Promise<SessionProcess> {
    // Enforce single active session
    if (this.activeSession?.isActive) {
      throw new Error("Another session is already active. Stop it before starting a new one.");
    }

    // Rate limiting
    const now = Date.now();
    if (now - this.lastSpawnTime < this.RATE_LIMIT_MS) {
      const waitTime = this.RATE_LIMIT_MS - (now - this.lastSpawnTime);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
    this.lastSpawnTime = Date.now();

    // Create session object
    const session: SessionProcess = {
      sessionId,
      agentSlug,
      projectPath,
      process: null,
      state: createStreamState(),
      isActive: true,
    };

    try {
      // Spawn Claude Code CLI
      const proc = execa(
        "claude",
        [
          "--session-id",
          sessionId,
          "-p",
          `/${agentSlug}`,
          "--output-format",
          "stream-json",
          "--cwd",
          projectPath,
        ],
        {
          reject: false,
          all: true,
          buffer: false,
        }
      );

      session.process = proc;

      // Parse stdout line by line
      if (proc.stdout) {
        proc.stdout.on("data", (chunk: Buffer) => {
          const lines = chunk.toString().split("\n");
          for (const line of lines) {
            const event = parseStreamLine(line, session.state);
            if (event) {
              onEvent(event);
            }
          }
        });
      }

      // Handle stderr
      if (proc.stderr) {
        proc.stderr.on("data", (chunk: Buffer) => {
          const message = chunk.toString();
          onEvent({
            channel: "logs",
            type: "system",
            content: message,
            timestamp: Date.now(),
          });
        });
      }

      // Handle process end
      proc.on("exit", (code) => {
        session.isActive = false;
        if (code !== 0 && code !== null) {
          onError(new Error(`Claude Code exited with code ${code}`));
        }
        onEnd();
      });

      proc.on("error", (error) => {
        session.isActive = false;
        onError(error);
        onEnd();
      });

      this.activeSession = session;
      return session;
    } catch (error) {
      session.isActive = false;
      throw error;
    }
  }

  /**
   * Send a message to an existing session using --resume
   */
  async sendMessage(
    sessionId: string,
    message: string,
    projectPath: string,
    onEvent: (event: StreamEvent) => void,
    onError: (error: Error) => void,
    onEnd: () => void
  ): Promise<void> {
    // Rate limiting
    const now = Date.now();
    if (now - this.lastSpawnTime < this.RATE_LIMIT_MS) {
      const waitTime = this.RATE_LIMIT_MS - (now - this.lastSpawnTime);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
    this.lastSpawnTime = Date.now();

    // Create new state for this resume
    const state = createStreamState();

    try {
      const proc = execa(
        "claude",
        [
          "--session-id",
          sessionId,
          "--resume",
          "-p",
          message,
          "--output-format",
          "stream-json",
          "--cwd",
          projectPath,
        ],
        {
          reject: false,
          all: true,
          buffer: false,
        }
      );

      // Parse stdout
      if (proc.stdout) {
        proc.stdout.on("data", (chunk: Buffer) => {
          const lines = chunk.toString().split("\n");
          for (const line of lines) {
            const event = parseStreamLine(line, state);
            if (event) {
              onEvent(event);
            }
          }
        });
      }

      // Handle stderr
      if (proc.stderr) {
        proc.stderr.on("data", (chunk: Buffer) => {
          const message = chunk.toString();
          onEvent({
            channel: "logs",
            type: "system",
            content: message,
            timestamp: Date.now(),
          });
        });
      }

      // Wait for completion
      await proc;
      onEnd();
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
      onEnd();
    }
  }

  /**
   * Kill the active session
   */
  async killSession(sessionId: string): Promise<void> {
    if (!this.activeSession || this.activeSession.sessionId !== sessionId) {
      return;
    }

    const session = this.activeSession;
    session.isActive = false;

    if (session.process) {
      try {
        // Try graceful shutdown first (SIGTERM)
        session.process.kill("SIGTERM");

        // Wait up to 5 seconds
        await Promise.race([
          session.process,
          new Promise((resolve) => setTimeout(resolve, 5000)),
        ]);

        // Force kill if still running
        if (!session.process.killed) {
          session.process.kill("SIGKILL");
        }
      } catch {
        // Process may already be dead
      }
    }

    this.activeSession = null;
  }

  /**
   * Get the currently active session
   */
  getActiveSession(): SessionProcess | null {
    return this.activeSession;
  }

  /**
   * Check if a session is active
   */
  isSessionActive(sessionId: string): boolean {
    return this.activeSession?.sessionId === sessionId && this.activeSession.isActive;
  }
}

// Export singleton instance
export const processManager = new ProcessManager();
