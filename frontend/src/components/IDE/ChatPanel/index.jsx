import React, { useState, useRef, useEffect } from "react";
import {
  PaperPlaneTilt,
  Terminal,
  File,
  Code,
  Robot,
  Gear,
  CaretDown,
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";

// Quick action buttons for common operations
const QUICK_ACTIONS = [
  { id: "explain", label: "Explain Code", icon: Code, prompt: "Explain the selected code" },
  { id: "fix", label: "Fix Error", icon: Terminal, prompt: "Fix the error in terminal" },
  { id: "refactor", label: "Refactor", icon: Gear, prompt: "Refactor this code" },
  { id: "docs", label: "Add Docs", icon: File, prompt: "Add documentation" },
];

export default function ChatPanel({ workspace, onSendMessage }) {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const {
    activeFile,
    terminalHistory,
    getLLMContext,
    addTerminalOutput,
  } = useIDE();

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMessage = message.trim();
    setMessage("");

    // Add user message to chat
    setChatHistory((prev) => [
      ...prev,
      { role: "user", content: userMessage, timestamp: new Date() },
    ]);

    // Get IDE context for the AI
    const context = getLLMContext();

    // Check for terminal commands (starts with /)
    if (userMessage.startsWith("/run ")) {
      const command = userMessage.slice(5);
      addTerminalOutput({
        type: "command",
        content: command,
        timestamp: new Date().toISOString(),
      });

      setChatHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Executing command: \`${command}\`\n\nCheck the terminal panel for output.`,
          timestamp: new Date(),
        },
      ]);
      return;
    }

    // Check for file operations
    if (userMessage.startsWith("/file ")) {
      const filePath = userMessage.slice(6);
      setChatHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Opening file: \`${filePath}\`\n\n*File operations will be implemented with backend integration.*`,
          timestamp: new Date(),
        },
      ]);
      return;
    }

    setIsTyping(true);

    // Simulate AI response (in production, this would call the actual API)
    setTimeout(() => {
      let response = "";

      // Context-aware responses
      if (activeFile) {
        response = `I can see you have \`${activeFile.name}\` open. `;
      }

      if (terminalHistory.length > 0) {
        const lastCommand = terminalHistory[terminalHistory.length - 1];
        if (lastCommand?.type === "command") {
          response += `I noticed you ran \`${lastCommand.content}\`. `;
        }
      }

      response += `

Based on your question: "${userMessage}"

Here's how I can help:

1. **Code Analysis**: I can analyze the code in your open files
2. **Terminal Commands**: Use \`/run <command>\` to execute terminal commands
3. **File Operations**: Use \`/file <path>\` to work with files

Would you like me to help with any of these?`;

      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", content: response, timestamp: new Date() },
      ]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickAction = (action) => {
    setMessage(action.prompt + (activeFile ? ` in ${activeFile.name}` : ""));
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col bg-theme-bg-sidebar">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-theme-sidebar-border">
        <div className="flex items-center gap-2">
          <Robot size={20} className="text-blue-400" />
          <span className="font-medium text-theme-text-primary">AI Assistant</span>
          {workspace && (
            <span className="text-xs text-theme-text-secondary">
              • {workspace.name}
            </span>
          )}
        </div>
        <button
          onClick={() => setShowContextMenu(!showContextMenu)}
          className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary"
        >
          <CaretDown size={16} />
        </button>
      </div>

      {/* Context Indicator */}
      {(activeFile || terminalHistory.length > 0) && (
        <div className="px-4 py-2 bg-theme-bg-primary/50 border-b border-theme-sidebar-border">
          <div className="flex items-center gap-2 text-xs text-theme-text-secondary">
            <span className="text-blue-400">Context:</span>
            {activeFile && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-theme-bg-secondary rounded">
                <File size={10} />
                {activeFile.name}
              </span>
            )}
            {terminalHistory.length > 0 && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-theme-bg-secondary rounded">
                <Terminal size={10} />
                Terminal active
              </span>
            )}
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-theme-text-secondary">
            <Robot size={48} className="mb-4 opacity-30" />
            <h3 className="text-lg font-medium text-theme-text-primary mb-2">
              How can I help you?
            </h3>
            <p className="text-sm text-center max-w-xs mb-4">
              I can help you write code, fix errors, explain concepts, and more.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    onClick={() => handleQuickAction(action)}
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded border border-theme-sidebar-border hover:bg-theme-bg-secondary transition-colors"
                  >
                    <Icon size={14} />
                    {action.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {chatHistory.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-4 py-2 ${
                    msg.role === "user"
                      ? "bg-blue-500 text-white"
                      : "bg-theme-bg-secondary text-theme-text-primary"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <span className="text-xs opacity-60 mt-1 block">
                    {msg.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-theme-bg-secondary rounded-lg px-4 py-2">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-theme-text-secondary rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-theme-text-secondary rounded-full animate-bounce delay-100" />
                    <span className="w-2 h-2 bg-theme-text-secondary rounded-full animate-bounce delay-200" />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-theme-sidebar-border">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything... (/run for terminal, /file for files)"
              className="w-full px-4 py-3 pr-12 text-sm bg-theme-bg-secondary rounded-lg border border-theme-sidebar-border focus:border-blue-500 focus:outline-none text-theme-text-primary placeholder-theme-text-secondary resize-none"
              rows={1}
              style={{ minHeight: "48px", maxHeight: "120px" }}
            />
            <button
              onClick={handleSend}
              disabled={!message.trim()}
              className={`absolute right-2 bottom-2 p-2 rounded-lg transition-colors ${
                message.trim()
                  ? "bg-blue-500 text-white hover:bg-blue-600"
                  : "bg-theme-bg-secondary text-theme-text-secondary"
              }`}
            >
              <PaperPlaneTilt size={18} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2 text-xs text-theme-text-secondary">
          <kbd className="px-1.5 py-0.5 bg-theme-bg-secondary rounded">Enter</kbd>
          <span>to send</span>
          <kbd className="px-1.5 py-0.5 bg-theme-bg-secondary rounded ml-2">Shift+Enter</kbd>
          <span>for new line</span>
        </div>
      </div>
    </div>
  );
}
