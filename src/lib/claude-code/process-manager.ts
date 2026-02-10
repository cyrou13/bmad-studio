import { spawn, type ChildProcess } from "child_process";
import { parseStreamLine, createStreamState } from "./stream-parser";
import type { StreamEvent } from "@/types/stream-events";

export interface SessionProcess {
  sessionId: string;
  agentSlug: string;
  projectPath: string;
  process: ChildProcess | null;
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
   * NOTE: initialOnly parameter - if true, onEnd is NOT called when process exits normally (code 0)
   * This is because Claude CLI exits after initial greeting, but session should stay active
   */
  async spawnSession(
    sessionId: string,
    agentSlug: string,
    projectPath: string,
    onEvent: (event: StreamEvent) => void,
    onError: (error: Error) => void,
    onEnd: () => void,
    initialOnly = true
  ): Promise<SessionProcess> {
    // Check for stale sessions (process not running but marked active)
    if (this.activeSession?.isActive) {
      // If process is dead/null, clear it
      if (!this.activeSession.process || this.activeSession.process.killed) {
        console.log("[ProcessManager] Clearing stale session:", this.activeSession.sessionId);
        this.activeSession = null;
      } else {
        throw new Error("Another session is already active. Stop it before starting a new one.");
      }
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
      // All agents discovered are from bmad-agent-{slug} files
      // So we need to prepend /bmad-agent- to the slug
      // Examples:
      //   bmm-dev -> /bmad-agent-bmm-dev
      //   dr-regis -> /bmad-agent-dr-regis
      //   bmad-master -> /bmad-agent-bmad-master
      const prompt = `/bmad-agent-${agentSlug}`;

      // For new sessions, don't use --session-id, let Claude create one
      // We'll track it using our own sessionId in the database
      // Use child_process.spawn directly - execa buffers when using all:true
      const proc = spawn(
        "claude",
        [
          "--output-format",
          "stream-json",
          "--verbose", // Required for stream-json with print mode
          prompt, // Pass prompt as positional argument
        ],
        {
          cwd: projectPath,
          stdio: ["ignore", "pipe", "pipe"], // stdin ignored, stdout/stderr piped
        }
      );

      session.process = proc;

      console.log(`[ProcessManager] spawnSession - proc.stdout exists:`, !!proc.stdout);
      console.log(`[ProcessManager] spawnSession - proc.stderr exists:`, !!proc.stderr);
      console.log(`[ProcessManager] spawnSession - Starting to listen for data`);

      // Parse stdout (stream-json writes to stdout)
      if (proc.stdout) {
        proc.stdout.on("data", (chunk: Buffer) => {
          const text = chunk.toString();
          console.log(`[ProcessManager] spawnSession - Received ${text.length} bytes`);
          const lines = text.split("\n");
          for (const line of lines) {
            if (line.trim()) {
              console.log(`[ProcessManager] spawnSession - Parsing:`, line.substring(0, 100));
            }
            const event = parseStreamLine(line, session.state);
            if (event) {
              console.log(`[ProcessManager] spawnSession - Emitting:`, event.channel);
              onEvent(event);
            }
          }
        });
      } else {
        console.error(`[ProcessManager] spawnSession - ERROR: proc.stdout is null!`);
      }

      // Log stderr for debugging
      if (proc.stderr) {
        proc.stderr.on("data", (chunk: Buffer) => {
          console.error(`[ProcessManager] spawnSession stderr:`, chunk.toString());
        });
      }

      // Handle process end
      proc.on("exit", (code) => {
        console.log(`[ProcessManager] Process exited with code ${code}, initialOnly=${initialOnly}`);

        // Always mark process as inactive and clear reference
        session.isActive = false;
        if (this.activeSession?.sessionId === sessionId) {
          this.activeSession = null;
        }

        // Call onError for non-zero exit codes
        if (code !== 0 && code !== null) {
          onError(new Error(`Claude Code exited with code ${code}`));
          onEnd(); // Always call onEnd on error
        } else if (!initialOnly) {
          // For sendMessage (initialOnly=false), call onEnd when process completes
          onEnd();
        } else {
          // For initialOnly=true with code=0, do NOT call onEnd
          // Session should stay active in DB even though process terminated
          console.log(`[ProcessManager] Initial spawn completed successfully, session stays active`);
        }
      });

      proc.on("error", (error) => {
        session.isActive = false;
        // Clear active session reference
        if (this.activeSession?.sessionId === sessionId) {
          this.activeSession = null;
        }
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
    let resultReceived = false;

    try {
      console.log(`[ProcessManager] sendMessage called for session ${sessionId} with message:`, message);

      // Use --continue to resume the most recent session in this directory
      // No need for --session-id here
      // Use child_process.spawn directly - execa buffers when using all:true
      const proc = spawn(
        "claude",
        [
          "--continue",
          "--output-format",
          "stream-json",
          "--verbose", // Required for stream-json with print mode
          message, // Pass message as positional argument
        ],
        {
          cwd: projectPath,
          stdio: ["ignore", "pipe", "pipe"], // stdin ignored, stdout/stderr piped
        }
      );

      console.log(`[ProcessManager] sendMessage - proc.stdout exists:`, !!proc.stdout);
      console.log(`[ProcessManager] sendMessage - proc.stderr exists:`, !!proc.stderr);

      if (proc.stdout) {
        console.log(`[ProcessManager] sendMessage - Attaching data handler on stdout`);
        proc.stdout.on("data", (chunk: Buffer) => {
          const text = chunk.toString();
          console.log(`[ProcessManager] Received ${text.length} bytes from process`);
          const lines = text.split("\n");
          for (const line of lines) {
            if (line.trim()) {
              console.log(`[ProcessManager] Parsing line:`, line.substring(0, 100));

              // Check if this is a result event (indicates completion)
              try {
                const parsed = JSON.parse(line);
                if (parsed.type === "result") {
                  resultReceived = true;
                  console.log(`[ProcessManager] Result received, will terminate process`);
                }
              } catch {
                // Not JSON, continue
              }
            }
            const event = parseStreamLine(line, state);
            if (event) {
              console.log(`[ProcessManager] Emitting event:`, event.channel, event);
              onEvent(event);
            }
          }
        });
      } else {
        console.error(`[ProcessManager] ERROR: proc.stdout is null/undefined!`);
      }

      // Log stderr
      if (proc.stderr) {
        proc.stderr.on("data", (chunk: Buffer) => {
          console.error(`[ProcessManager] sendMessage stderr:`, chunk.toString());
        });
      }

      // Wait for result or timeout
      await new Promise<void>((resolve) => {
        const checkInterval = setInterval(() => {
          if (resultReceived) {
            clearInterval(checkInterval);
            console.log(`[ProcessManager] Killing process after result received`);
            proc.kill("SIGTERM");
            // Give it a moment to close gracefully
            setTimeout(() => {
              if (proc.exitCode === null) {
                proc.kill("SIGKILL");
              }
              resolve();
            }, 500);
          }
        }, 100);

        // Timeout after 5 minutes
        setTimeout(() => {
          clearInterval(checkInterval);
          console.log(`[ProcessManager] Timeout - killing process`);
          proc.kill("SIGKILL");
          resolve();
        }, 300000);

        // Also resolve on process close (in case it closes naturally)
        proc.on("close", () => {
          clearInterval(checkInterval);
          resolve();
        });
      });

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
          new Promise((resolve) => session.process?.on("close", resolve)),
          new Promise((resolve) => setTimeout(resolve, 5000)),
        ]);

        // Force kill if still running
        if (session.process.exitCode === null && session.process.signalCode === null) {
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
