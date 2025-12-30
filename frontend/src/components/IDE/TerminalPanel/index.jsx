import React, { useEffect, useRef, useState, useCallback } from "react";
import { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import {
  X,
  Plus,
  CaretDown,
  ArrowsOutSimple,
  Trash,
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";

export default function TerminalPanel() {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentCommand, setCurrentCommand] = useState("");
  const { addTerminalOutput, showTerminal, setShowTerminal } = useIDE();

  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) return;

    const term = new Terminal({
      theme: {
        background: "#1e1e2e",
        foreground: "#cdd6f4",
        cursor: "#f5e0dc",
        cursorAccent: "#1e1e2e",
        selectionBackground: "#585b70",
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
      },
      fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
      fontSize: 13,
      lineHeight: 1.2,
      cursorBlink: true,
      cursorStyle: "block",
      scrollback: 1000,
      tabStopWidth: 4,
    });

    term.open(terminalRef.current);
    xtermRef.current = term;

    // Welcome message
    term.writeln("\x1b[1;34m╭─────────────────────────────────────────╮\x1b[0m");
    term.writeln("\x1b[1;34m│\x1b[0m  \x1b[1;36mAnythingLLM IDE Terminal\x1b[0m             \x1b[1;34m│\x1b[0m");
    term.writeln("\x1b[1;34m│\x1b[0m  Type commands or ask the AI for help  \x1b[1;34m│\x1b[0m");
    term.writeln("\x1b[1;34m╰─────────────────────────────────────────╯\x1b[0m");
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
        }
        inputBuffer = "";
        setHistoryIndex(-1);
        writePrompt(term);
      } else if (code === 127) {
        // Backspace
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          term.write("\b \b");
        }
      } else if (code === 27) {
        // Escape sequence (arrow keys)
        // Handle arrow up/down for history
      } else if (code >= 32) {
        // Printable characters
        inputBuffer += data;
        term.write(data);
      }
    });

    // Cleanup
    return () => {
      term.dispose();
      xtermRef.current = null;
    };
  }, []);

  const writePrompt = (term) => {
    term.write("\x1b[1;32m➜\x1b[0m \x1b[1;36m~/workspace\x1b[0m $ ");
  };

  const handleCommand = (command, term) => {
    const lowerCmd = command.toLowerCase().trim();

    // Built-in commands
    if (lowerCmd === "clear" || lowerCmd === "cls") {
      term.clear();
      return;
    }

    if (lowerCmd === "help") {
      term.writeln("\x1b[1;33mAvailable commands:\x1b[0m");
      term.writeln("  \x1b[36mclear\x1b[0m    - Clear terminal screen");
      term.writeln("  \x1b[36mhelp\x1b[0m     - Show this help message");
      term.writeln("  \x1b[36m@ai\x1b[0m      - Send command to AI (e.g., @ai list files)");
      term.writeln("  \x1b[36mls\x1b[0m       - List files in current directory");
      term.writeln("  \x1b[36mpwd\x1b[0m      - Print working directory");
      return;
    }

    if (lowerCmd === "pwd") {
      term.writeln("/home/user/workspace");
      return;
    }

    if (lowerCmd === "ls" || lowerCmd === "ls -la") {
      term.writeln("\x1b[1;34mdrwxr-xr-x\x1b[0m  src/");
      term.writeln("\x1b[1;34mdrwxr-xr-x\x1b[0m  public/");
      term.writeln("-rw-r--r--  package.json");
      term.writeln("-rw-r--r--  README.md");
      term.writeln("-rw-r--r--  .gitignore");
      return;
    }

    // Check if command is for AI
    if (command.startsWith("@ai ")) {
      const aiQuery = command.slice(4);
      term.writeln(`\x1b[1;35m🤖 Sending to AI:\x1b[0m ${aiQuery}`);
      term.writeln("\x1b[2m(AI integration in progress...)\x1b[0m");
      addTerminalOutput({
        type: "ai_request",
        content: aiQuery,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Unknown command
    term.writeln(`\x1b[1;31mCommand not found:\x1b[0m ${command}`);
    term.writeln("\x1b[2mTip: Use @ai <query> to ask the AI for help\x1b[0m");
  };

  const handleClear = () => {
    if (xtermRef.current) {
      xtermRef.current.clear();
    }
  };

  if (!showTerminal) return null;

  return (
    <div
      className={`flex flex-col bg-[#1e1e2e] border-t border-theme-sidebar-border ${
        isMaximized ? "fixed inset-0 z-50" : ""
      }`}
    >
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-1 bg-theme-bg-primary border-b border-theme-sidebar-border">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-theme-text-secondary uppercase">
            Terminal
          </span>
          <button className="text-xs px-2 py-0.5 rounded bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors flex items-center gap-1">
            bash <CaretDown size={10} />
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => {}}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="New Terminal"
          >
            <Plus size={14} />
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
            <ArrowsOutSimple size={14} />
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
