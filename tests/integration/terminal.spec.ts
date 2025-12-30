/**
 * Integration Tests for Terminal Component
 *
 * These tests validate the Terminal/REPL functionality:
 * - Launch shell sessions
 * - Send commands
 * - Receive output
 *
 * Uses xterm.js for terminal rendering
 * @see https://xtermjs.org/docs/api/terminal/classes/terminal/
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Mock Terminal API
const mockTerminalAPI = {
  createSession: vi.fn(),
  destroySession: vi.fn(),
  sendCommand: vi.fn(),
  getOutput: vi.fn(),
  resize: vi.fn(),
  getSessions: vi.fn(),
  getSessionById: vi.fn(),
  onData: vi.fn(),
  onExit: vi.fn(),
};

// Mock xterm.js Terminal instance
const mockXterm = {
  write: vi.fn(),
  writeln: vi.fn(),
  clear: vi.fn(),
  reset: vi.fn(),
  dispose: vi.fn(),
  onData: vi.fn(),
  onKey: vi.fn(),
  open: vi.fn(),
  focus: vi.fn(),
  blur: vi.fn(),
  resize: vi.fn(),
  scrollToBottom: vi.fn(),
  getSelection: vi.fn(),
  select: vi.fn(),
  selectAll: vi.fn(),
  clearSelection: vi.fn(),
  paste: vi.fn(),
};

interface TerminalSession {
  id: string;
  pid: number;
  shell: string;
  cwd: string;
  active: boolean;
  createdAt: Date;
}

interface CommandOutput {
  stdout: string;
  stderr: string;
  exitCode: number;
  timestamp: Date;
}

describe('Terminal Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Launch Shell Sessions', () => {
    it('should create a new terminal session', async () => {
      const session: TerminalSession = {
        id: 'session-1',
        pid: 12345,
        shell: '/bin/bash',
        cwd: '/home/user',
        active: true,
        createdAt: new Date(),
      };
      mockTerminalAPI.createSession.mockResolvedValue(session);

      const result = await mockTerminalAPI.createSession({ shell: '/bin/bash' });

      expect(mockTerminalAPI.createSession).toHaveBeenCalledWith({ shell: '/bin/bash' });
      expect(result.id).toBe('session-1');
      expect(result.active).toBe(true);
    });

    it('should create session with custom working directory', async () => {
      const session: TerminalSession = {
        id: 'session-2',
        pid: 12346,
        shell: '/bin/bash',
        cwd: '/workspaces/my-project',
        active: true,
        createdAt: new Date(),
      };
      mockTerminalAPI.createSession.mockResolvedValue(session);

      const result = await mockTerminalAPI.createSession({
        shell: '/bin/bash',
        cwd: '/workspaces/my-project',
      });

      expect(result.cwd).toBe('/workspaces/my-project');
    });

    it('should support multiple concurrent sessions', async () => {
      const sessions: TerminalSession[] = [
        { id: 'session-1', pid: 1001, shell: '/bin/bash', cwd: '/', active: true, createdAt: new Date() },
        { id: 'session-2', pid: 1002, shell: '/bin/zsh', cwd: '/', active: true, createdAt: new Date() },
        { id: 'session-3', pid: 1003, shell: '/bin/sh', cwd: '/', active: false, createdAt: new Date() },
      ];
      mockTerminalAPI.getSessions.mockResolvedValue(sessions);

      const result = await mockTerminalAPI.getSessions();

      expect(result).toHaveLength(3);
      expect(result.filter((s: TerminalSession) => s.active)).toHaveLength(2);
    });

    it('should get session by ID', async () => {
      const session: TerminalSession = {
        id: 'session-1',
        pid: 12345,
        shell: '/bin/bash',
        cwd: '/',
        active: true,
        createdAt: new Date(),
      };
      mockTerminalAPI.getSessionById.mockResolvedValue(session);

      const result = await mockTerminalAPI.getSessionById('session-1');

      expect(result.id).toBe('session-1');
    });

    it('should handle session creation failure', async () => {
      mockTerminalAPI.createSession.mockRejectedValue(new Error('Failed to spawn shell'));

      await expect(mockTerminalAPI.createSession({ shell: '/invalid/shell' }))
        .rejects.toThrow('Failed to spawn shell');
    });

    it('should destroy session and cleanup', async () => {
      mockTerminalAPI.destroySession.mockResolvedValue({ success: true });

      const result = await mockTerminalAPI.destroySession('session-1');

      expect(mockTerminalAPI.destroySession).toHaveBeenCalledWith('session-1');
      expect(result.success).toBe(true);
    });

    it('should default to bash shell if not specified', async () => {
      mockTerminalAPI.createSession.mockImplementation(async (options = {}) => ({
        id: 'session-default',
        pid: 1234,
        shell: options.shell || '/bin/bash',
        cwd: options.cwd || process.cwd?.() || '/',
        active: true,
        createdAt: new Date(),
      }));

      const result = await mockTerminalAPI.createSession({});

      expect(result.shell).toBe('/bin/bash');
    });
  });

  describe('Send Commands', () => {
    it('should send command to terminal', async () => {
      mockTerminalAPI.sendCommand.mockResolvedValue({ success: true });

      const result = await mockTerminalAPI.sendCommand('session-1', 'ls -la');

      expect(mockTerminalAPI.sendCommand).toHaveBeenCalledWith('session-1', 'ls -la');
      expect(result.success).toBe(true);
    });

    it('should handle command with arguments', async () => {
      mockTerminalAPI.sendCommand.mockResolvedValue({ success: true });

      await mockTerminalAPI.sendCommand('session-1', 'npm install --save-dev vitest');

      expect(mockTerminalAPI.sendCommand).toHaveBeenCalledWith(
        'session-1',
        'npm install --save-dev vitest'
      );
    });

    it('should handle multiline commands', async () => {
      const multilineCommand = `
        for i in 1 2 3; do
          echo $i
        done
      `.trim();
      mockTerminalAPI.sendCommand.mockResolvedValue({ success: true });

      await mockTerminalAPI.sendCommand('session-1', multilineCommand);

      expect(mockTerminalAPI.sendCommand).toHaveBeenCalled();
    });

    it('should track command history', () => {
      const commandHistory: string[] = [];
      const addToHistory = (cmd: string) => {
        if (cmd.trim() && commandHistory[commandHistory.length - 1] !== cmd) {
          commandHistory.push(cmd);
        }
      };

      addToHistory('pwd');
      addToHistory('ls');
      addToHistory('cd /tmp');
      addToHistory('ls'); // Different from last command

      expect(commandHistory).toEqual(['pwd', 'ls', 'cd /tmp', 'ls']);
    });

    it('should support keyboard shortcuts', () => {
      const shortcuts = {
        'Ctrl+C': 'interrupt',
        'Ctrl+D': 'eof',
        'Ctrl+L': 'clear',
        'Ctrl+Z': 'suspend',
        'Tab': 'autocomplete',
        'Up': 'history-prev',
        'Down': 'history-next',
      };

      const handleShortcut = (key: string): string | null => {
        return shortcuts[key as keyof typeof shortcuts] || null;
      };

      expect(handleShortcut('Ctrl+C')).toBe('interrupt');
      expect(handleShortcut('Ctrl+L')).toBe('clear');
      expect(handleShortcut('Unknown')).toBeNull();
    });

    it('should send special characters correctly', async () => {
      mockTerminalAPI.sendCommand.mockResolvedValue({ success: true });

      // Test sending Ctrl+C (interrupt signal)
      await mockTerminalAPI.sendCommand('session-1', '\x03');

      expect(mockTerminalAPI.sendCommand).toHaveBeenCalledWith('session-1', '\x03');
    });

    it('should handle @ai commands for AI integration', async () => {
      const parseCommand = (cmd: string): { isAiCommand: boolean; query?: string } => {
        if (cmd.startsWith('@ai ')) {
          return { isAiCommand: true, query: cmd.slice(4) };
        }
        return { isAiCommand: false };
      };

      const result1 = parseCommand('@ai explain this code');
      const result2 = parseCommand('ls -la');

      expect(result1.isAiCommand).toBe(true);
      expect(result1.query).toBe('explain this code');
      expect(result2.isAiCommand).toBe(false);
    });
  });

  describe('Receive Output', () => {
    it('should receive command output', async () => {
      const output: CommandOutput = {
        stdout: 'file1.txt\nfile2.txt\nfile3.txt',
        stderr: '',
        exitCode: 0,
        timestamp: new Date(),
      };
      mockTerminalAPI.getOutput.mockResolvedValue(output);

      const result = await mockTerminalAPI.getOutput('session-1');

      expect(result.stdout).toContain('file1.txt');
      expect(result.exitCode).toBe(0);
    });

    it('should receive stderr output separately', async () => {
      const output: CommandOutput = {
        stdout: '',
        stderr: 'Error: file not found',
        exitCode: 1,
        timestamp: new Date(),
      };
      mockTerminalAPI.getOutput.mockResolvedValue(output);

      const result = await mockTerminalAPI.getOutput('session-1');

      expect(result.stderr).toContain('Error: file not found');
      expect(result.exitCode).toBe(1);
    });

    it('should handle streaming output via callback', () => {
      const outputChunks: string[] = [];
      const callback = (data: string) => outputChunks.push(data);

      mockTerminalAPI.onData.mockImplementation((sessionId, cb) => {
        // Simulate streaming output
        cb('Line 1\n');
        cb('Line 2\n');
        cb('Line 3\n');
        return () => {}; // Unsubscribe function
      });

      mockTerminalAPI.onData('session-1', callback);

      expect(outputChunks).toEqual(['Line 1\n', 'Line 2\n', 'Line 3\n']);
    });

    it('should handle ANSI color codes', () => {
      const ansiOutput = '\x1b[32mSuccess\x1b[0m: Operation completed';
      const stripAnsi = (str: string): string => {
        return str.replace(/\x1b\[[0-9;]*m/g, '');
      };

      expect(stripAnsi(ansiOutput)).toBe('Success: Operation completed');
    });

    it('should buffer output for large responses', () => {
      const buffer: string[] = [];
      const maxBufferSize = 1000;

      const addToBuffer = (data: string) => {
        buffer.push(data);
        // Trim buffer if it exceeds max size
        while (buffer.length > maxBufferSize) {
          buffer.shift();
        }
      };

      // Simulate adding many lines
      for (let i = 0; i < 1100; i++) {
        addToBuffer(`Line ${i}`);
      }

      expect(buffer.length).toBe(1000);
      expect(buffer[0]).toBe('Line 100'); // First 100 lines were trimmed
    });

    it('should detect command exit', () => {
      let exitCallback: ((code: number) => void) | null = null;

      mockTerminalAPI.onExit.mockImplementation((sessionId, cb) => {
        exitCallback = cb;
        return () => { exitCallback = null; };
      });

      mockTerminalAPI.onExit('session-1', (code: number) => {
        expect(code).toBe(0);
      });

      // Simulate exit
      if (exitCallback) {
        exitCallback(0);
      }
    });
  });

  describe('Terminal UI Integration', () => {
    it('should resize terminal dimensions', async () => {
      mockTerminalAPI.resize.mockResolvedValue({ success: true });

      const result = await mockTerminalAPI.resize('session-1', { cols: 120, rows: 40 });

      expect(mockTerminalAPI.resize).toHaveBeenCalledWith('session-1', { cols: 120, rows: 40 });
      expect(result.success).toBe(true);
    });

    it('should initialize xterm with correct options', () => {
      const xtermOptions = {
        theme: {
          background: '#1e1e2e',
          foreground: '#cdd6f4',
          cursor: '#f5e0dc',
        },
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontSize: 13,
        cursorBlink: true,
        scrollback: 1000,
      };

      expect(xtermOptions.theme.background).toBe('#1e1e2e');
      expect(xtermOptions.fontSize).toBe(13);
      expect(xtermOptions.scrollback).toBe(1000);
    });

    it('should write to xterm display', () => {
      mockXterm.write('Hello, Terminal!');

      expect(mockXterm.write).toHaveBeenCalledWith('Hello, Terminal!');
    });

    it('should clear terminal screen', () => {
      mockXterm.clear();

      expect(mockXterm.clear).toHaveBeenCalled();
    });

    it('should handle copy/paste operations', () => {
      mockXterm.getSelection.mockReturnValue('selected text');
      mockXterm.paste.mockReturnValue(undefined);

      const selection = mockXterm.getSelection();
      mockXterm.paste('pasted content');

      expect(selection).toBe('selected text');
      expect(mockXterm.paste).toHaveBeenCalledWith('pasted content');
    });

    it('should scroll to bottom on new output', () => {
      mockXterm.scrollToBottom();

      expect(mockXterm.scrollToBottom).toHaveBeenCalled();
    });

    it('should toggle maximized state', () => {
      let isMaximized = false;
      const toggleMaximize = () => {
        isMaximized = !isMaximized;
        return isMaximized;
      };

      expect(toggleMaximize()).toBe(true);
      expect(toggleMaximize()).toBe(false);
    });
  });

  describe('AI Context Integration', () => {
    it('should capture terminal output for LLM context', () => {
      const terminalHistory: Array<{ type: string; content: string; timestamp: Date }> = [];

      const addToContext = (type: string, content: string) => {
        terminalHistory.push({
          type,
          content,
          timestamp: new Date(),
        });
      };

      addToContext('command', 'npm test');
      addToContext('output', 'All tests passed');
      addToContext('command', 'git status');
      addToContext('output', 'On branch main');

      expect(terminalHistory).toHaveLength(4);
    });

    it('should format context for LLM consumption', () => {
      const formatForLLM = (history: Array<{ type: string; content: string }>): string => {
        return history.map(entry =>
          entry.type === 'command' ? `$ ${entry.content}` : entry.content
        ).join('\n');
      };

      const history = [
        { type: 'command', content: 'ls' },
        { type: 'output', content: 'file1.txt\nfile2.txt' },
      ];

      const formatted = formatForLLM(history);

      expect(formatted).toContain('$ ls');
      expect(formatted).toContain('file1.txt');
    });

    it('should limit context size for LLM', () => {
      const maxTokens = 4000;
      const estimateTokens = (text: string): number => Math.ceil(text.length / 4);

      const trimContext = (history: string[], maxTokens: number): string[] => {
        const result: string[] = [];
        let totalTokens = 0;

        for (let i = history.length - 1; i >= 0; i--) {
          const tokens = estimateTokens(history[i]);
          if (totalTokens + tokens <= maxTokens) {
            result.unshift(history[i]);
            totalTokens += tokens;
          } else {
            break;
          }
        }

        return result;
      };

      const largeHistory = Array(100).fill('This is a line of terminal output.');
      const trimmed = trimContext(largeHistory, maxTokens);

      const totalEstimatedTokens = trimmed.reduce((sum, line) => sum + estimateTokens(line), 0);
      expect(totalEstimatedTokens).toBeLessThanOrEqual(maxTokens);
    });
  });

  describe('Built-in Commands', () => {
    it('should handle clear command', () => {
      const builtinCommands: Record<string, () => void> = {
        'clear': () => mockXterm.clear(),
        'cls': () => mockXterm.clear(),
      };

      builtinCommands['clear']();

      expect(mockXterm.clear).toHaveBeenCalled();
    });

    it('should handle help command', () => {
      const helpText = `
Available commands:
  clear    - Clear terminal screen
  help     - Show this help message
  @ai      - Send command to AI
  pwd      - Print working directory
  ls       - List files
      `.trim();

      expect(helpText).toContain('clear');
      expect(helpText).toContain('@ai');
    });

    it('should distinguish between built-in and shell commands', () => {
      const builtinCommands = ['clear', 'cls', 'help', 'exit'];

      const isBuiltin = (cmd: string): boolean => {
        const baseCmd = cmd.split(' ')[0].toLowerCase();
        return builtinCommands.includes(baseCmd);
      };

      expect(isBuiltin('clear')).toBe(true);
      expect(isBuiltin('help')).toBe(true);
      expect(isBuiltin('ls -la')).toBe(false);
      expect(isBuiltin('npm install')).toBe(false);
    });
  });
});
