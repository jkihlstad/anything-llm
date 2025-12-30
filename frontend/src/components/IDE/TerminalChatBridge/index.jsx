/**
 * TerminalChatBridge
 *
 * This component provides the bridge between the terminal and the AI chat.
 * It allows:
 * - Terminal output to be sent to the AI chat as context
 * - AI-suggested commands to be executed in the terminal (with user confirmation)
 * - @ai commands in the terminal to ask AI questions about errors
 * - Visual indicators when terminal output is being captured for AI
 */

import React, { useState, useCallback, useEffect, useRef, createContext, useContext } from "react";
import {
  Robot,
  Terminal,
  Play,
  X,
  Check,
  Copy,
  Warning,
  ArrowRight,
  CircleNotch,
  Eye,
  EyeSlash,
  Lightning,
  ChatCircle,
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";

// Context for the Terminal-Chat Bridge
const TerminalChatBridgeContext = createContext(null);

/**
 * Hook to use the Terminal-Chat Bridge
 */
export function useTerminalChatBridge() {
  const context = useContext(TerminalChatBridgeContext);
  if (!context) {
    throw new Error("useTerminalChatBridge must be used within a TerminalChatBridgeProvider");
  }
  return context;
}

/**
 * Provider component for the Terminal-Chat Bridge
 */
export function TerminalChatBridgeProvider({ children, onSendToAI, onExecuteCommand }) {
  // State for captured terminal output
  const [capturedOutput, setCapturedOutput] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureStartTime, setCaptureStartTime] = useState(null);

  // State for AI-suggested commands pending user confirmation
  const [pendingCommands, setPendingCommands] = useState([]);

  // State for terminal queries to AI
  const [terminalQueries, setTerminalQueries] = useState([]);

  // State for active AI analysis of terminal output
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

  const { terminalHistory, addTerminalOutput } = useIDE();

  /**
   * Start capturing terminal output for AI context
   */
  const startCapture = useCallback(() => {
    setIsCapturing(true);
    setCaptureStartTime(new Date());
    setCapturedOutput([]);
  }, []);

  /**
   * Stop capturing terminal output
   */
  const stopCapture = useCallback(() => {
    setIsCapturing(false);
    setCaptureStartTime(null);
  }, []);

  /**
   * Add output to capture buffer
   */
  const addToCapture = useCallback((output) => {
    if (isCapturing) {
      setCapturedOutput((prev) => [
        ...prev,
        {
          ...output,
          capturedAt: new Date().toISOString(),
        },
      ]);
    }
  }, [isCapturing]);

  /**
   * Send captured output to AI for analysis
   */
  const sendCapturedToAI = useCallback(async (additionalContext = "") => {
    if (capturedOutput.length === 0) {
      return { success: false, error: "No output captured" };
    }

    const contextMessage = {
      type: "terminal_context",
      capturedOutput,
      captureStartTime,
      captureDuration: new Date() - new Date(captureStartTime),
      additionalContext,
      timestamp: new Date().toISOString(),
    };

    stopCapture();

    if (onSendToAI) {
      return await onSendToAI(contextMessage);
    }

    return { success: true, message: "Context prepared", context: contextMessage };
  }, [capturedOutput, captureStartTime, stopCapture, onSendToAI]);

  /**
   * Send a terminal query to AI (from @ai command)
   */
  const sendTerminalQuery = useCallback(async (query, terminalContext = null) => {
    const queryMessage = {
      type: "terminal_query",
      query,
      terminalContext: terminalContext || terminalHistory.slice(-10),
      timestamp: new Date().toISOString(),
    };

    setTerminalQueries((prev) => [...prev, { ...queryMessage, status: "pending" }]);

    if (onSendToAI) {
      try {
        const result = await onSendToAI(queryMessage);
        setTerminalQueries((prev) =>
          prev.map((q) =>
            q.timestamp === queryMessage.timestamp
              ? { ...q, status: "completed", result }
              : q
          )
        );
        return result;
      } catch (error) {
        setTerminalQueries((prev) =>
          prev.map((q) =>
            q.timestamp === queryMessage.timestamp
              ? { ...q, status: "error", error: error.message }
              : q
          )
        );
        return { success: false, error: error.message };
      }
    }

    return { success: true, message: "Query sent" };
  }, [terminalHistory, onSendToAI]);

  /**
   * Request AI to analyze terminal output for errors
   */
  const analyzeTerminalOutput = useCallback(async (output, errorType = "general") => {
    setActiveAnalysis({
      output,
      errorType,
      startedAt: new Date().toISOString(),
    });

    const analysisRequest = {
      type: "terminal_analysis",
      output,
      errorType,
      recentHistory: terminalHistory.slice(-5),
      timestamp: new Date().toISOString(),
    };

    if (onSendToAI) {
      try {
        const result = await onSendToAI(analysisRequest);
        setAnalysisResult(result);
        setActiveAnalysis(null);
        return result;
      } catch (error) {
        setActiveAnalysis(null);
        return { success: false, error: error.message };
      }
    }

    // Simulate analysis if no handler
    setTimeout(() => {
      setAnalysisResult({
        success: true,
        analysis: "Analysis complete. The error appears to be related to...",
        suggestions: ["Check your environment variables", "Verify dependencies are installed"],
      });
      setActiveAnalysis(null);
    }, 1000);

    return { success: true, message: "Analysis started" };
  }, [terminalHistory, onSendToAI]);

  /**
   * Add a command suggestion from AI for user confirmation
   */
  const addPendingCommand = useCallback((command, context = {}) => {
    const pendingCommand = {
      id: `cmd-${Date.now()}`,
      command,
      context,
      createdAt: new Date().toISOString(),
      status: "pending",
    };
    setPendingCommands((prev) => [...prev, pendingCommand]);
    return pendingCommand.id;
  }, []);

  /**
   * Execute a pending command after user confirmation
   */
  const executePendingCommand = useCallback(async (commandId) => {
    const command = pendingCommands.find((c) => c.id === commandId);
    if (!command) {
      return { success: false, error: "Command not found" };
    }

    setPendingCommands((prev) =>
      prev.map((c) => (c.id === commandId ? { ...c, status: "executing" } : c))
    );

    if (onExecuteCommand) {
      try {
        const result = await onExecuteCommand(command.command);
        setPendingCommands((prev) =>
          prev.map((c) =>
            c.id === commandId ? { ...c, status: "completed", result } : c
          )
        );

        // Add to terminal output
        addTerminalOutput({
          type: "ai_command",
          content: command.command,
          result,
          timestamp: new Date().toISOString(),
        });

        return result;
      } catch (error) {
        setPendingCommands((prev) =>
          prev.map((c) =>
            c.id === commandId ? { ...c, status: "error", error: error.message } : c
          )
        );
        return { success: false, error: error.message };
      }
    }

    return { success: true, message: "Command execution simulated" };
  }, [pendingCommands, onExecuteCommand, addTerminalOutput]);

  /**
   * Reject a pending command
   */
  const rejectPendingCommand = useCallback((commandId) => {
    setPendingCommands((prev) =>
      prev.map((c) => (c.id === commandId ? { ...c, status: "rejected" } : c))
    );
  }, []);

  /**
   * Clear completed/rejected commands from the pending list
   */
  const clearCompletedCommands = useCallback(() => {
    setPendingCommands((prev) =>
      prev.filter((c) => c.status === "pending" || c.status === "executing")
    );
  }, []);

  /**
   * Dismiss analysis result
   */
  const dismissAnalysis = useCallback(() => {
    setAnalysisResult(null);
  }, []);

  const value = {
    // Capture state
    isCapturing,
    capturedOutput,
    captureStartTime,

    // Capture actions
    startCapture,
    stopCapture,
    addToCapture,
    sendCapturedToAI,

    // Terminal query
    sendTerminalQuery,
    terminalQueries,

    // Analysis
    activeAnalysis,
    analysisResult,
    analyzeTerminalOutput,
    dismissAnalysis,

    // Pending commands
    pendingCommands,
    addPendingCommand,
    executePendingCommand,
    rejectPendingCommand,
    clearCompletedCommands,
  };

  return (
    <TerminalChatBridgeContext.Provider value={value}>
      {children}
    </TerminalChatBridgeContext.Provider>
  );
}

/**
 * Capture Indicator Component
 * Shows when terminal output is being captured for AI
 */
export function CaptureIndicator() {
  const { isCapturing, capturedOutput, stopCapture, sendCapturedToAI } = useTerminalChatBridge();

  if (!isCapturing) return null;

  return (
    <div className="fixed bottom-20 right-4 bg-purple-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-pulse">
      <Robot size={20} className="animate-bounce" />
      <div className="flex flex-col">
        <span className="text-sm font-medium">Capturing for AI</span>
        <span className="text-xs opacity-80">{capturedOutput.length} items captured</span>
      </div>
      <div className="flex items-center gap-2 ml-2">
        <button
          onClick={() => sendCapturedToAI()}
          className="p-1.5 bg-white/20 rounded hover:bg-white/30 transition-colors"
          title="Send to AI"
        >
          <ArrowRight size={16} />
        </button>
        <button
          onClick={stopCapture}
          className="p-1.5 bg-white/20 rounded hover:bg-white/30 transition-colors"
          title="Stop Capture"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

/**
 * Pending Commands Panel
 * Shows AI-suggested commands awaiting user confirmation
 */
export function PendingCommandsPanel() {
  const {
    pendingCommands,
    executePendingCommand,
    rejectPendingCommand,
    clearCompletedCommands,
  } = useTerminalChatBridge();

  const activePendingCommands = pendingCommands.filter(
    (c) => c.status === "pending" || c.status === "executing"
  );

  if (activePendingCommands.length === 0) return null;

  return (
    <div className="bg-theme-bg-secondary border border-theme-sidebar-border rounded-lg p-3 mb-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm font-medium text-theme-text-primary">
          <Lightning size={16} className="text-yellow-400" />
          AI Suggested Commands
        </div>
        <button
          onClick={clearCompletedCommands}
          className="text-xs text-theme-text-secondary hover:text-theme-text-primary"
        >
          Clear completed
        </button>
      </div>
      <div className="space-y-2">
        {activePendingCommands.map((cmd) => (
          <div
            key={cmd.id}
            className="flex items-center justify-between bg-theme-bg-primary rounded p-2"
          >
            <div className="flex-1">
              <code className="text-sm text-theme-text-primary font-mono bg-theme-bg-secondary px-2 py-0.5 rounded">
                {cmd.command}
              </code>
              {cmd.context?.description && (
                <p className="text-xs text-theme-text-secondary mt-1">
                  {cmd.context.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 ml-3">
              {cmd.status === "pending" ? (
                <>
                  <button
                    onClick={() => executePendingCommand(cmd.id)}
                    className="p-1.5 bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition-colors"
                    title="Execute command"
                  >
                    <Play size={14} />
                  </button>
                  <button
                    onClick={() => rejectPendingCommand(cmd.id)}
                    className="p-1.5 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-colors"
                    title="Reject command"
                  >
                    <X size={14} />
                  </button>
                </>
              ) : cmd.status === "executing" ? (
                <CircleNotch size={16} className="text-blue-400 animate-spin" />
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Analysis Result Panel
 * Shows the result of AI analysis of terminal output
 */
export function AnalysisResultPanel() {
  const { analysisResult, dismissAnalysis, activeAnalysis } = useTerminalChatBridge();

  if (activeAnalysis) {
    return (
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 mb-3">
        <div className="flex items-center gap-2">
          <CircleNotch size={16} className="text-blue-400 animate-spin" />
          <span className="text-sm text-blue-400">Analyzing terminal output...</span>
        </div>
      </div>
    );
  }

  if (!analysisResult) return null;

  return (
    <div className="bg-theme-bg-secondary border border-theme-sidebar-border rounded-lg p-3 mb-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm font-medium text-theme-text-primary">
          <Robot size={16} className="text-purple-400" />
          AI Analysis
        </div>
        <button
          onClick={dismissAnalysis}
          className="p-1 rounded hover:bg-theme-bg-primary text-theme-text-secondary"
        >
          <X size={14} />
        </button>
      </div>
      {analysisResult.analysis && (
        <p className="text-sm text-theme-text-secondary mb-2">
          {analysisResult.analysis}
        </p>
      )}
      {analysisResult.suggestions && analysisResult.suggestions.length > 0 && (
        <div className="space-y-1">
          <span className="text-xs text-theme-text-secondary font-medium">Suggestions:</span>
          <ul className="list-disc list-inside text-sm text-theme-text-secondary">
            {analysisResult.suggestions.map((suggestion, i) => (
              <li key={i}>{suggestion}</li>
            ))}
          </ul>
        </div>
      )}
      {analysisResult.suggestedCommand && (
        <div className="mt-2 p-2 bg-theme-bg-primary rounded">
          <span className="text-xs text-theme-text-secondary">Suggested command:</span>
          <code className="block text-sm text-theme-text-primary font-mono mt-1">
            {analysisResult.suggestedCommand}
          </code>
        </div>
      )}
    </div>
  );
}

/**
 * Terminal Chat Bridge Widget
 * Floating widget that provides quick access to terminal-AI integration features
 */
export function TerminalChatBridgeWidget({ position = "bottom-right" }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const {
    isCapturing,
    startCapture,
    stopCapture,
    sendCapturedToAI,
    capturedOutput,
  } = useTerminalChatBridge();

  const positionClasses = {
    "bottom-right": "bottom-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "top-right": "top-4 right-4",
    "top-left": "top-4 left-4",
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-40`}>
      {isExpanded && (
        <div className="bg-theme-bg-sidebar border border-theme-sidebar-border rounded-lg shadow-lg mb-2 w-64 overflow-hidden">
          <div className="px-3 py-2 bg-theme-bg-primary border-b border-theme-sidebar-border">
            <h3 className="text-sm font-medium text-theme-text-primary flex items-center gap-2">
              <Terminal size={14} />
              Terminal + AI
            </h3>
          </div>
          <div className="p-3 space-y-2">
            {/* Capture Control */}
            <div className="space-y-1">
              <span className="text-xs text-theme-text-secondary">Capture Output</span>
              <div className="flex items-center gap-2">
                {isCapturing ? (
                  <>
                    <button
                      onClick={() => sendCapturedToAI()}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition-colors"
                    >
                      <ChatCircle size={12} />
                      Send to AI ({capturedOutput.length})
                    </button>
                    <button
                      onClick={stopCapture}
                      className="p-1.5 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={startCapture}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 bg-purple-500 text-white text-xs rounded hover:bg-purple-600 transition-colors"
                  >
                    <Eye size={12} />
                    Start Capture
                  </button>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-1">
              <span className="text-xs text-theme-text-secondary">Quick Actions</span>
              <div className="grid grid-cols-2 gap-1">
                <button className="flex items-center justify-center gap-1 px-2 py-1.5 bg-theme-bg-secondary text-theme-text-secondary text-xs rounded hover:bg-theme-bg-primary hover:text-theme-text-primary transition-colors">
                  <Warning size={12} />
                  Analyze Error
                </button>
                <button className="flex items-center justify-center gap-1 px-2 py-1.5 bg-theme-bg-secondary text-theme-text-secondary text-xs rounded hover:bg-theme-bg-primary hover:text-theme-text-primary transition-colors">
                  <Robot size={12} />
                  Explain Output
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="text-xs text-theme-text-secondary pt-2 border-t border-theme-sidebar-border">
              <p>Tip: Use <code className="bg-theme-bg-secondary px-1 rounded">@ai</code> in terminal to ask questions</p>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`p-3 rounded-full shadow-lg transition-all ${
          isCapturing
            ? "bg-purple-500 text-white animate-pulse"
            : "bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary"
        }`}
      >
        {isExpanded ? (
          <X size={20} />
        ) : (
          <div className="relative">
            <Terminal size={20} />
            {isCapturing && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full" />
            )}
          </div>
        )}
      </button>
    </div>
  );
}

/**
 * Main Terminal Chat Bridge Component
 * Combines all bridge components into one convenient export
 */
export default function TerminalChatBridge({
  children,
  onSendToAI,
  onExecuteCommand,
  showWidget = true,
  widgetPosition = "bottom-right",
}) {
  return (
    <TerminalChatBridgeProvider onSendToAI={onSendToAI} onExecuteCommand={onExecuteCommand}>
      {children}
      <CaptureIndicator />
      {showWidget && <TerminalChatBridgeWidget position={widgetPosition} />}
    </TerminalChatBridgeProvider>
  );
}

// Export all components and hooks
export {
  TerminalChatBridgeProvider as Provider,
  CaptureIndicator,
  PendingCommandsPanel,
  AnalysisResultPanel,
  TerminalChatBridgeWidget as Widget,
};
