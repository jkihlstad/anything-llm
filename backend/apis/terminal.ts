/**
 * Terminal/REPL API
 *
 * Provides terminal session management for the IDE
 * Supports multiple concurrent sessions, command execution,
 * and AI context integration
 *
 * @see https://xtermjs.org/docs/api/terminal/classes/terminal/
 */

import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import * as os from 'os';
import * as path from 'path';

/**
 * Terminal session interface
 */
export interface TerminalSession {
  id: string;
  pid: number | null;
  shell: string;
  cwd: string;
  active: boolean;
  createdAt: Date;
  lastActivity: Date;
  title: string;
}

/**
 * Terminal options interface
 */
export interface TerminalOptions {
  shell?: string;
  cwd?: string;
  env?: Record<string, string>;
  cols?: number;
  rows?: number;
}

/**
 * Command output interface
 */
export interface CommandOutput {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timestamp: Date;
}

/**
 * Terminal session class
 */
class TerminalSessionInstance extends EventEmitter {
  public id: string;
  public pid: number | null = null;
  public shell: string;
  public cwd: string;
  public active: boolean = true;
  public createdAt: Date;
  public lastActivity: Date;
  public title: string;

  private process: ChildProcess | null = null;
  private outputBuffer: string[] = [];
  private maxBufferSize: number = 10000;
  private cols: number;
  private rows: number;

  constructor(id: string, options: TerminalOptions) {
    super();

    this.id = id;
    this.shell = options.shell || this.getDefaultShell();
    this.cwd = options.cwd || os.homedir();
    this.cols = options.cols || 80;
    this.rows = options.rows || 24;
    this.createdAt = new Date();
    this.lastActivity = new Date();
    this.title = `Terminal ${id}`;
  }

  /**
   * Get default shell based on platform
   */
  private getDefaultShell(): string {
    if (process.platform === 'win32') {
      return process.env.COMSPEC || 'cmd.exe';
    }
    return process.env.SHELL || '/bin/bash';
  }

  /**
   * Start the terminal process
   */
  async start(env?: Record<string, string>): Promise<void> {
    const shellArgs = this.getShellArgs();

    this.process = spawn(this.shell, shellArgs, {
      cwd: this.cwd,
      env: {
        ...process.env,
        ...env,
        TERM: 'xterm-256color',
        COLORTERM: 'truecolor',
      },
      shell: false,
    });

    this.pid = this.process.pid || null;
    this.active = true;

    // Handle stdout
    this.process.stdout?.on('data', (data: Buffer) => {
      const output = data.toString();
      this.addToBuffer(output);
      this.lastActivity = new Date();
      this.emit('data', output);
    });

    // Handle stderr
    this.process.stderr?.on('data', (data: Buffer) => {
      const output = data.toString();
      this.addToBuffer(output);
      this.lastActivity = new Date();
      this.emit('data', output);
    });

    // Handle process exit
    this.process.on('exit', (code: number | null) => {
      this.active = false;
      this.emit('exit', code);
    });

    // Handle errors
    this.process.on('error', (error: Error) => {
      this.emit('error', error);
    });
  }

  /**
   * Get shell arguments based on shell type
   */
  private getShellArgs(): string[] {
    const shellName = path.basename(this.shell);

    switch (shellName) {
      case 'bash':
        return ['--login'];
      case 'zsh':
        return ['--login'];
      case 'fish':
        return ['--login'];
      case 'cmd.exe':
        return [];
      case 'powershell.exe':
      case 'pwsh.exe':
      case 'pwsh':
        return ['-NoLogo'];
      default:
        return [];
    }
  }

  /**
   * Add output to buffer
   */
  private addToBuffer(data: string): void {
    this.outputBuffer.push(data);
    while (this.outputBuffer.length > this.maxBufferSize) {
      this.outputBuffer.shift();
    }
  }

  /**
   * Write data to terminal
   */
  write(data: string): void {
    if (this.process && this.active) {
      this.process.stdin?.write(data);
      this.lastActivity = new Date();
    }
  }

  /**
   * Send command to terminal
   */
  sendCommand(command: string): void {
    this.write(command + '\n');
  }

  /**
   * Resize terminal
   */
  resize(cols: number, rows: number): void {
    this.cols = cols;
    this.rows = rows;
    // Note: actual PTY resize would require node-pty
    this.emit('resize', { cols, rows });
  }

  /**
   * Get output buffer
   */
  getBuffer(): string[] {
    return [...this.outputBuffer];
  }

  /**
   * Clear output buffer
   */
  clearBuffer(): void {
    this.outputBuffer = [];
  }

  /**
   * Kill the terminal process
   */
  kill(): void {
    if (this.process) {
      this.process.kill();
      this.active = false;
    }
  }

  /**
   * Get session info
   */
  getInfo(): TerminalSession {
    return {
      id: this.id,
      pid: this.pid,
      shell: this.shell,
      cwd: this.cwd,
      active: this.active,
      createdAt: this.createdAt,
      lastActivity: this.lastActivity,
      title: this.title,
    };
  }
}

/**
 * Terminal API class
 */
export class TerminalAPI extends EventEmitter {
  private sessions: Map<string, TerminalSessionInstance> = new Map();
  private sessionCounter: number = 0;
  private maxSessions: number;
  private defaultCwd: string;

  constructor(options?: { maxSessions?: number; defaultCwd?: string }) {
    super();
    this.maxSessions = options?.maxSessions || 10;
    this.defaultCwd = options?.defaultCwd || os.homedir();
  }

  /**
   * Generate unique session ID
   */
  private generateId(): string {
    this.sessionCounter++;
    return `terminal-${Date.now()}-${this.sessionCounter}`;
  }

  /**
   * Create new terminal session
   */
  async createSession(options?: TerminalOptions): Promise<TerminalSession> {
    if (this.sessions.size >= this.maxSessions) {
      throw new Error(`Maximum sessions (${this.maxSessions}) reached`);
    }

    const id = this.generateId();
    const sessionOptions: TerminalOptions = {
      cwd: this.defaultCwd,
      ...options,
    };

    const session = new TerminalSessionInstance(id, sessionOptions);

    // Forward events
    session.on('data', (data: string) => {
      this.emit('data', { sessionId: id, data });
    });

    session.on('exit', (code: number | null) => {
      this.emit('exit', { sessionId: id, code });
    });

    session.on('error', (error: Error) => {
      this.emit('error', { sessionId: id, error });
    });

    await session.start(options?.env);
    this.sessions.set(id, session);

    return session.getInfo();
  }

  /**
   * Get session by ID
   */
  getSession(sessionId: string): TerminalSession | null {
    const session = this.sessions.get(sessionId);
    return session ? session.getInfo() : null;
  }

  /**
   * Get all sessions
   */
  getSessions(): TerminalSession[] {
    return Array.from(this.sessions.values()).map((s) => s.getInfo());
  }

  /**
   * Get active sessions
   */
  getActiveSessions(): TerminalSession[] {
    return this.getSessions().filter((s) => s.active);
  }

  /**
   * Write to session
   */
  write(sessionId: string, data: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }
    session.write(data);
  }

  /**
   * Send command to session
   */
  sendCommand(sessionId: string, command: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }
    session.sendCommand(command);
  }

  /**
   * Resize session terminal
   */
  resize(sessionId: string, cols: number, rows: number): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }
    session.resize(cols, rows);
  }

  /**
   * Get session output buffer
   */
  getBuffer(sessionId: string): string[] {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }
    return session.getBuffer();
  }

  /**
   * Clear session output buffer
   */
  clearBuffer(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }
    session.clearBuffer();
  }

  /**
   * Destroy session
   */
  destroySession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }
    session.kill();
    this.sessions.delete(sessionId);
  }

  /**
   * Destroy all sessions
   */
  destroyAllSessions(): void {
    for (const session of this.sessions.values()) {
      session.kill();
    }
    this.sessions.clear();
  }

  /**
   * Subscribe to session data
   */
  onData(sessionId: string, callback: (data: string) => void): () => void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    const handler = (data: string) => callback(data);
    session.on('data', handler);

    return () => session.off('data', handler);
  }

  /**
   * Subscribe to session exit
   */
  onExit(sessionId: string, callback: (code: number | null) => void): () => void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    const handler = (code: number | null) => callback(code);
    session.on('exit', handler);

    return () => session.off('exit', handler);
  }

  /**
   * Get context for LLM integration
   */
  getContextForLLM(sessionId: string, maxLines: number = 50): string {
    const buffer = this.getBuffer(sessionId);
    const recentOutput = buffer.slice(-maxLines).join('');
    return recentOutput;
  }
}

/**
 * Create terminal API instance
 */
export function createTerminalAPI(options?: {
  maxSessions?: number;
  defaultCwd?: string;
}): TerminalAPI {
  return new TerminalAPI(options);
}

/**
 * WebSocket integration for real-time terminal
 */
export function createTerminalWebSocket(api: TerminalAPI) {
  return {
    /**
     * Handle WebSocket connection
     */
    handleConnection(ws: any, sessionId: string) {
      // Subscribe to terminal data
      const unsubscribe = api.onData(sessionId, (data) => {
        if (ws.readyState === 1) {
          // WebSocket.OPEN
          ws.send(JSON.stringify({ type: 'data', data }));
        }
      });

      // Subscribe to terminal exit
      const unsubscribeExit = api.onExit(sessionId, (code) => {
        if (ws.readyState === 1) {
          ws.send(JSON.stringify({ type: 'exit', code }));
        }
      });

      // Handle incoming messages
      ws.on('message', (message: string) => {
        try {
          const parsed = JSON.parse(message);

          switch (parsed.type) {
            case 'data':
              api.write(sessionId, parsed.data);
              break;
            case 'resize':
              api.resize(sessionId, parsed.cols, parsed.rows);
              break;
            case 'command':
              api.sendCommand(sessionId, parsed.command);
              break;
          }
        } catch (error) {
          // Raw data - write directly
          api.write(sessionId, message);
        }
      });

      // Handle WebSocket close
      ws.on('close', () => {
        unsubscribe();
        unsubscribeExit();
      });
    },
  };
}

/**
 * Express router integration
 */
export function createTerminalRouter(api: TerminalAPI) {
  return {
    /**
     * POST /terminal/create - Create new session
     */
    async createSession(req: any, res: any) {
      try {
        const { shell, cwd, env } = req.body;
        const session = await api.createSession({ shell, cwd, env });
        res.json({ success: true, data: session });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * GET /terminal/sessions - List all sessions
     */
    async getSessions(req: any, res: any) {
      try {
        const sessions = api.getSessions();
        res.json({ success: true, data: sessions });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * GET /terminal/:id - Get session info
     */
    async getSession(req: any, res: any) {
      try {
        const { id } = req.params;
        const session = api.getSession(id);
        if (!session) {
          return res.status(404).json({ success: false, error: 'Session not found' });
        }
        res.json({ success: true, data: session });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * POST /terminal/:id/command - Send command
     */
    async sendCommand(req: any, res: any) {
      try {
        const { id } = req.params;
        const { command } = req.body;
        api.sendCommand(id, command);
        res.json({ success: true });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * POST /terminal/:id/resize - Resize terminal
     */
    async resize(req: any, res: any) {
      try {
        const { id } = req.params;
        const { cols, rows } = req.body;
        api.resize(id, cols, rows);
        res.json({ success: true });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * GET /terminal/:id/buffer - Get output buffer
     */
    async getBuffer(req: any, res: any) {
      try {
        const { id } = req.params;
        const buffer = api.getBuffer(id);
        res.json({ success: true, data: buffer });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * DELETE /terminal/:id - Destroy session
     */
    async destroySession(req: any, res: any) {
      try {
        const { id } = req.params;
        api.destroySession(id);
        res.json({ success: true });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * GET /terminal/:id/context - Get LLM context
     */
    async getContext(req: any, res: any) {
      try {
        const { id } = req.params;
        const { maxLines } = req.query;
        const context = api.getContextForLLM(id, parseInt(maxLines) || 50);
        res.json({ success: true, data: { context } });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },
  };
}

export default TerminalAPI;
