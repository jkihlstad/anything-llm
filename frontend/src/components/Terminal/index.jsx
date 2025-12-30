/**
 * VS Code-style Terminal Component
 *
 * Features:
 * - Real terminal using xterm.js
 * - Dockable panel, toggleable
 * - AI context integration
 * - Command history
 * - Multiple terminal sessions
 *
 * @see https://xtermjs.org/docs/api/terminal/classes/terminal/
 */

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import {
  X,
  Plus,
  CaretDown,
  ArrowsOutSimple,
  ArrowsInSimple,
  Trash,
  Terminal as TerminalIcon,
  SplitHorizontal,
  CaretUp,
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";

// Terminal theme (Catppuccin Mocha)
const TERMINAL_THEME = {
  background: "#1e1e2e",
  foreground: "#cdd6f4",
  cursor: "#f5e0dc",
  cursorAccent: "#1e1e2e",
  selectionBackground: "#585b70",
  selectionForeground: "#cdd6f4",
  black: "#45475a",
  red: "#f38ba8",
  green: "#a6e3a1",
  yellow: "#f9e2af",
  blue: "#89b4fa",
  magenta: "#f5c2e7",
  cyan: "#94e2d5",
  white: "#bac2de",
  brightBlack: "#585b70",
  brightRed: "#f38ba8",
  brightGreen: "#a6e3a1",
  brightYellow: "#f9e2af",
  brightBlue: "#89b4fa",
  brightMagenta: "#f5c2e7",
  brightCyan: "#94e2d5",
  brightWhite: "#a6adc8",
};

// Built-in commands
const BUILTIN_COMMANDS = {
  clear: "Clear terminal screen",
  cls: "Clear terminal screen",
  help: "Show available commands",
  pwd: "Print working directory",
  ls: "List files in current directory",
  cd: "Change directory",
  "@ai": "Send query to AI assistant",
  history: "Show command history",
  exit: "Close terminal session",
};

/**
 * Terminal session tab component
 */
function TerminalTab({ session, isActive, onSelect, onClose }) {
  return (
    <div
      onClick={() => onSelect(session.id)}
      className={`
        flex items-center gap-2 px-3 py-1.5 text-xs cursor-pointer
        border-r border-theme-sidebar-border transition-colors
        ${isActive
          ? "bg-[#1e1e2e] text-theme-text-primary"
          : "bg-theme-bg-primary text-theme-text-secondary hover:bg-theme-bg-secondary"
        }
      `}
    >
      <TerminalIcon size={12} />
      <span>{session.name}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose(session.id);
        }}
        className="p-0.5 rounded hover:bg-theme-bg-secondary"
      >
        <X size={10} />
      </button>
    </div>
  );
}

/**
 * Main Terminal Component
 */
export default function TerminalPanel() {
  const terminalRef = useRef(null);
  const xtermInstancesRef = useRef({});
  const [sessions, setSessions] = useState([
    { id: "terminal-1", name: "bash", cwd: "~/workspace" },
  ]);
  const [activeSessionId, setActiveSessionId] = useState("terminal-1");
  const [isMaximized, setIsMaximized] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputBufferRef = useRef("");

  const {
    addTerminalOutput,
    showTerminal,
    setShowTerminal,
    terminalOutput,
    getLLMContext,
  } = useIDE();

  // Initialize or get terminal for active session
  useEffect(() => {
    if (!terminalRef.current || !showTerminal) return;

    // Check if terminal already exists for this session
    if (xtermInstancesRef.current[activeSessionId]) {
      // Reattach to DOM if needed
      const existingTerm = xtermInstancesRef.current[activeSessionId];
      terminalRef.current.innerHTML = "";
      existingTerm.open(terminalRef.current);
      existingTerm.focus();
      return;
    }

    const term = new Terminal({
      theme: TERMINAL_THEME,
      fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
      fontSize: 13,
      lineHeight: 1.2,
      cursorBlink: true,
      cursorStyle: "block",
      scrollback: 1000,
      tabStopWidth: 4,
      allowProposedApi: true,
    });

    term.open(terminalRef.current);
    xtermInstancesRef.current[activeSessionId] = term;

    // Welcome message
    term.writeln("\x1b[1;34m╭─────────────────────────────────────────────────╮\x1b[0m");
    term.writeln("\x1b[1;34m│\x1b[0m  \x1b[1;36mAnythingLLM IDE Terminal\x1b[0m                       \x1b[1;34m│\x1b[0m");
    term.writeln("\x1b[1;34m│\x1b[0m  Type \x1b[33mhelp\x1b[0m for commands or \x1b[35m@ai <query>\x1b[0m for AI  \x1b[1;34m│\x1b[0m");
    term.writeln("\x1b[1;34m╰─────────────────────────────────────────────────╯\x1b[0m");
    term.writeln("");
    writePrompt(term);

    // Handle user input
    let inputBuffer = "";

    term.onData((data) => {
      const code = data.charCodeAt(0);

      if (code === 13) {
        // Enter key
        term.writeln("");
        if (inputBuffer.trim()) {
          handleCommand(inputBuffer.trim(), term);
          setCommandHistory((prev) => [...prev, inputBuffer.trim()]);
          addTerminalOutput({
            type: "command",
            content: inputBuffer.trim(),
            timestamp: new Date().toISOString(),
          });
          inputBufferRef.current = "";
        }
        inputBuffer = "";
        setHistoryIndex(-1);
        writePrompt(term);
      } else if (code === 127) {
        // Backspace
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          inputBufferRef.current = inputBuffer;
          term.write("\b \b");
        }
      } else if (code === 27) {
        // Escape sequence (arrow keys, etc.)
        if (data.length > 1) {
          if (data === "\x1b[A") {
            // Up arrow - previous command
            navigateHistory(-1, term);
          } else if (data === "\x1b[B") {
            // Down arrow - next command
            navigateHistory(1, term);
          }
        }
      } else if (code === 3) {
        // Ctrl+C
        term.writeln("^C");
        inputBuffer = "";
        inputBufferRef.current = "";
        writePrompt(term);
      } else if (code === 12) {
        // Ctrl+L - clear
        term.clear();
        writePrompt(term);
      } else if (code >= 32) {
        // Printable characters
        inputBuffer += data;
        inputBufferRef.current = inputBuffer;
        term.write(data);
      }
    });

    term.focus();

    return () => {
      // Don't dispose on unmount, keep terminal alive
    };
  }, [activeSessionId, showTerminal]);

  // Navigate command history
  const navigateHistory = useCallback(
    (direction, term) => {
      if (commandHistory.length === 0) return;

      setHistoryIndex((prevIndex) => {
        let newIndex = prevIndex + direction;

        // Clamp to valid range
        if (newIndex < -1) newIndex = -1;
        if (newIndex >= commandHistory.length) newIndex = commandHistory.length - 1;

        // Clear current line
        const currentBuffer = inputBufferRef.current;
        term.write("\r\x1b[K");
        writePrompt(term);

        // Write history item or empty
        if (newIndex >= 0 && newIndex < commandHistory.length) {
          const historyItem = commandHistory[commandHistory.length - 1 - newIndex];
          inputBufferRef.current = historyItem;
          term.write(historyItem);
        } else {
          inputBufferRef.current = "";
        }

        return newIndex;
      });
    },
    [commandHistory]
  );

  const writePrompt = (term) => {
    const session = sessions.find((s) => s.id === activeSessionId);
    const cwd = session?.cwd || "~/workspace";
    term.write(`\x1b[1;32m➜\x1b[0m \x1b[1;36m${cwd}\x1b[0m $ `);
  };

  const handleCommand = (command, term) => {
    const lowerCmd = command.toLowerCase().trim();
    const [cmd, ...args] = command.split(" ");

    // Built-in commands
    if (lowerCmd === "clear" || lowerCmd === "cls") {
      term.clear();
      return;
    }

    if (lowerCmd === "help") {
      term.writeln("\x1b[1;33mAvailable commands:\x1b[0m");
      Object.entries(BUILTIN_COMMANDS).forEach(([cmd, desc]) => {
        term.writeln(`  \x1b[36m${cmd.padEnd(12)}\x1b[0m - ${desc}`);
      });
      return;
    }

    if (lowerCmd === "pwd") {
      const session = sessions.find((s) => s.id === activeSessionId);
      term.writeln(session?.cwd || "/home/user/workspace");
      return;
    }

    if (lowerCmd === "ls" || lowerCmd.startsWith("ls ")) {
      term.writeln("\x1b[1;34mdrwxr-xr-x\x1b[0m  src/");
      term.writeln("\x1b[1;34mdrwxr-xr-x\x1b[0m  public/");
      term.writeln("\x1b[1;34mdrwxr-xr-x\x1b[0m  documents/");
      term.writeln("-rw-r--r--  package.json");
      term.writeln("-rw-r--r--  README.md");
      term.writeln("-rw-r--r--  .gitignore");
      return;
    }

    if (cmd.toLowerCase() === "cd") {
      const newDir = args[0] || "~";
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, cwd: newDir === "~" ? "~/workspace" : `~/workspace/${newDir}` }
            : s
        )
      );
      return;
    }

    if (lowerCmd === "history") {
      commandHistory.forEach((cmd, idx) => {
        term.writeln(`  ${(idx + 1).toString().padStart(4)}  ${cmd}`);
      });
      return;
    }

    if (lowerCmd === "exit") {
      handleCloseSession(activeSessionId);
      return;
    }

    // AI command
    if (command.startsWith("@ai ")) {
      const aiQuery = command.slice(4);
      term.writeln(`\x1b[1;35m🤖 AI Query:\x1b[0m ${aiQuery}`);
      term.writeln("\x1b[2m(Processing with AI context from open files...)\x1b[0m");

      // Get context from IDE
      const context = getLLMContext?.();
      if (context) {
        term.writeln(`\x1b[2mContext: ${context.openFiles?.length || 0} open files\x1b[0m`);
      }

      addTerminalOutput({
        type: "ai_request",
        content: aiQuery,
        context,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Unknown command
    term.writeln(`\x1b[1;31mCommand not found:\x1b[0m ${cmd}`);
    term.writeln("\x1b[2mTip: Type \x1b[0mhelp\x1b[2m to see available commands\x1b[0m");
    term.writeln("\x1b[2mTip: Use \x1b[0m@ai <query>\x1b[2m to ask the AI assistant\x1b[0m");
  };

  const handleClear = () => {
    const term = xtermInstancesRef.current[activeSessionId];
    if (term) {
      term.clear();
      writePrompt(term);
    }
  };

  const handleNewSession = () => {
    const newId = `terminal-${Date.now()}`;
    const newSession = {
      id: newId,
      name: `bash-${sessions.length + 1}`,
      cwd: "~/workspace",
    };
    setSessions((prev) => [...prev, newSession]);
    setActiveSessionId(newId);
  };

  const handleCloseSession = (sessionId) => {
    // Dispose terminal
    const term = xtermInstancesRef.current[sessionId];
    if (term) {
      term.dispose();
      delete xtermInstancesRef.current[sessionId];
    }

    setSessions((prev) => {
      const newSessions = prev.filter((s) => s.id !== sessionId);
      if (newSessions.length === 0) {
        setShowTerminal(false);
        return prev;
      }
      if (activeSessionId === sessionId) {
        setActiveSessionId(newSessions[newSessions.length - 1].id);
      }
      return newSessions;
    });
  };

  const handleSelectSession = (sessionId) => {
    setActiveSessionId(sessionId);
  };

  if (!showTerminal) return null;

  return (
    <div
      className={`flex flex-col bg-[#1e1e2e] border-t border-theme-sidebar-border ${
        isMaximized ? "fixed inset-0 z-50" : ""
      }`}
    >
      {/* Terminal Header */}
      <div className="flex items-center justify-between bg-theme-bg-primary border-b border-theme-sidebar-border">
        {/* Tabs */}
        <div className="flex items-center overflow-x-auto">
          <span className="text-xs font-medium text-theme-text-secondary uppercase px-3 py-2">
            Terminal
          </span>
          <div className="flex items-center">
            {sessions.map((session) => (
              <TerminalTab
                key={session.id}
                session={session}
                isActive={session.id === activeSessionId}
                onSelect={handleSelectSession}
                onClose={handleCloseSession}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 px-2">
          <button
            onClick={handleNewSession}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="New Terminal"
          >
            <Plus size={14} />
          </button>
          <button
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="Split Terminal"
          >
            <SplitHorizontal size={14} />
          </button>
          <button
            onClick={handleClear}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="Clear Terminal"
          >
            <Trash size={14} />
          </button>
          <button
            onClick={() => setIsMaximized(!isMaximized)}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title={isMaximized ? "Restore" : "Maximize"}
          >
            {isMaximized ? (
              <ArrowsInSimple size={14} />
            ) : (
              <ArrowsOutSimple size={14} />
            )}
          </button>
          <button
            onClick={() => setShowTerminal(false)}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="Close Terminal"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Terminal Content */}
      <div
        ref={terminalRef}
        className="flex-1 p-2"
        style={{ minHeight: isMaximized ? "calc(100vh - 40px)" : "200px" }}
      />
    </div>
  );
}
