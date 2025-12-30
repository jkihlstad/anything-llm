/**
 * Terminal API Service
 *
 * This service handles all terminal-related API calls and WebSocket connections.
 * It provides methods for creating, managing, and interacting with terminal sessions.
 *
 * WebSocket Endpoints Required:
 * - ws://[host]/api/terminal/ws/:sessionId - Terminal I/O WebSocket connection
 *
 * REST Endpoints Required:
 * - POST /api/terminal/sessions - Create a new terminal session
 * - DELETE /api/terminal/sessions/:sessionId - Close a terminal session
 * - GET /api/terminal/sessions - List active terminal sessions
 * - POST /api/terminal/sessions/:sessionId/resize - Resize terminal
 */

import { API_BASE, fullApiUrl } from "@/utils/constants";
import { baseHeaders } from "@/utils/request";

// WebSocket connection states
const WS_CONNECTING = 0;
const WS_OPEN = 1;
const WS_CLOSING = 2;
const WS_CLOSED = 3;

/**
 * Terminal Service for managing terminal sessions and WebSocket connections
 */
const TerminalService = {
  /**
   * Create a new terminal session on the server
   * @param {Object} options - Session creation options
   * @param {string} [options.shell] - Shell to use (bash, zsh, sh, powershell, cmd)
   * @param {string} [options.cwd] - Initial working directory
   * @param {Object} [options.env] - Additional environment variables
   * @param {number} [options.cols] - Initial number of columns
   * @param {number} [options.rows] - Initial number of rows
   * @returns {Promise<{success: boolean, sessionId: string | null, error: string | null}>}
   */
  createSession: async function (options = {}) {
    try {
      const response = await fetch(`${API_BASE}/terminal/sessions`, {
        method: "POST",
        headers: baseHeaders(),
        body: JSON.stringify({
          shell: options.shell || null, // Let server decide default shell
          cwd: options.cwd || null,
          env: options.env || {},
          cols: options.cols || 80,
          rows: options.rows || 24,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to create session" }));
        throw new Error(error.message || "Failed to create terminal session");
      }

      const data = await response.json();
      return {
        success: true,
        sessionId: data.sessionId,
        error: null,
      };
    } catch (error) {
      console.error("Terminal session creation failed:", error);
      return {
        success: false,
        sessionId: null,
        error: error.message,
      };
    }
  },

  /**
   * Close an existing terminal session
   * @param {string} sessionId - The session ID to close
   * @returns {Promise<{success: boolean, error: string | null}>}
   */
  closeSession: async function (sessionId) {
    if (!sessionId) {
      return { success: false, error: "No session ID provided" };
    }

    try {
      const response = await fetch(`${API_BASE}/terminal/sessions/${sessionId}`, {
        method: "DELETE",
        headers: baseHeaders(),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to close session" }));
        throw new Error(error.message || "Failed to close terminal session");
      }

      return { success: true, error: null };
    } catch (error) {
      console.error("Terminal session close failed:", error);
      return { success: false, error: error.message };
    }
  },

  /**
   * List all active terminal sessions
   * @returns {Promise<{success: boolean, sessions: Array | null, error: string | null}>}
   */
  listSessions: async function () {
    try {
      const response = await fetch(`${API_BASE}/terminal/sessions`, {
        method: "GET",
        headers: baseHeaders(),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to list sessions" }));
        throw new Error(error.message || "Failed to list terminal sessions");
      }

      const data = await response.json();
      return {
        success: true,
        sessions: data.sessions || [],
        error: null,
      };
    } catch (error) {
      console.error("Terminal session list failed:", error);
      return { success: false, sessions: null, error: error.message };
    }
  },

  /**
   * Resize a terminal session
   * @param {string} sessionId - The session ID to resize
   * @param {number} cols - New number of columns
   * @param {number} rows - New number of rows
   * @returns {Promise<{success: boolean, error: string | null}>}
   */
  resizeSession: async function (sessionId, cols, rows) {
    if (!sessionId) {
      return { success: false, error: "No session ID provided" };
    }

    try {
      const response = await fetch(`${API_BASE}/terminal/sessions/${sessionId}/resize`, {
        method: "POST",
        headers: baseHeaders(),
        body: JSON.stringify({ cols, rows }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to resize session" }));
        throw new Error(error.message || "Failed to resize terminal session");
      }

      return { success: true, error: null };
    } catch (error) {
      console.error("Terminal session resize failed:", error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Connect to a terminal session via WebSocket
   * @param {string} sessionId - The session ID to connect to
   * @param {Object} handlers - Event handlers
   * @param {Function} handlers.onData - Called when data is received from the terminal
   * @param {Function} handlers.onError - Called when an error occurs
   * @param {Function} handlers.onClose - Called when the connection is closed
   * @param {Function} handlers.onOpen - Called when the connection is opened
   * @returns {Promise<WebSocket>} The WebSocket connection
   */
  connectSession: async function (sessionId, handlers = {}) {
    if (!sessionId) {
      throw new Error("No session ID provided");
    }

    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsHost = fullApiUrl().replace(/^https?:/, wsProtocol);
    const wsUrl = `${wsHost}/terminal/ws/${sessionId}`;

    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);

      // Connection timeout
      const timeout = setTimeout(() => {
        if (ws.readyState !== WS_OPEN) {
          ws.close();
          reject(new Error("WebSocket connection timeout"));
        }
      }, 10000);

      ws.onopen = () => {
        clearTimeout(timeout);
        if (handlers.onOpen) {
          handlers.onOpen();
        }
        resolve(ws);
      };

      ws.onmessage = (event) => {
        if (handlers.onData) {
          // Handle both text and binary data
          if (typeof event.data === "string") {
            handlers.onData(event.data);
          } else if (event.data instanceof Blob) {
            event.data.text().then((text) => handlers.onData(text));
          }
        }
      };

      ws.onerror = (error) => {
        clearTimeout(timeout);
        console.error("WebSocket error:", error);
        if (handlers.onError) {
          handlers.onError(error.message || "WebSocket connection error");
        }
        reject(error);
      };

      ws.onclose = (event) => {
        clearTimeout(timeout);
        if (handlers.onClose) {
          handlers.onClose(event.code, event.reason);
        }
      };
    });
  },

  /**
   * Send input data to a terminal session via WebSocket
   * @param {WebSocket} ws - The WebSocket connection
   * @param {string} data - The data to send
   * @returns {boolean} Whether the send was successful
   */
  sendInput: function (ws, data) {
    if (!ws || ws.readyState !== WS_OPEN) {
      console.warn("WebSocket not connected");
      return false;
    }

    try {
      ws.send(data);
      return true;
    } catch (error) {
      console.error("Failed to send terminal input:", error);
      return false;
    }
  },

  /**
   * Send a resize event to the terminal via WebSocket
   * @param {WebSocket} ws - The WebSocket connection
   * @param {number} cols - New number of columns
   * @param {number} rows - New number of rows
   * @returns {boolean} Whether the send was successful
   */
  sendResize: function (ws, cols, rows) {
    if (!ws || ws.readyState !== WS_OPEN) {
      console.warn("WebSocket not connected");
      return false;
    }

    try {
      // Send resize as a JSON message with a special type
      ws.send(JSON.stringify({
        type: "resize",
        cols,
        rows,
      }));
      return true;
    } catch (error) {
      console.error("Failed to send resize event:", error);
      return false;
    }
  },

  /**
   * Get terminal session info
   * @param {string} sessionId - The session ID to get info for
   * @returns {Promise<{success: boolean, session: Object | null, error: string | null}>}
   */
  getSessionInfo: async function (sessionId) {
    if (!sessionId) {
      return { success: false, session: null, error: "No session ID provided" };
    }

    try {
      const response = await fetch(`${API_BASE}/terminal/sessions/${sessionId}`, {
        method: "GET",
        headers: baseHeaders(),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to get session info" }));
        throw new Error(error.message || "Failed to get terminal session info");
      }

      const data = await response.json();
      return {
        success: true,
        session: data.session,
        error: null,
      };
    } catch (error) {
      console.error("Terminal session info failed:", error);
      return { success: false, session: null, error: error.message };
    }
  },

  /**
   * Execute a command in a terminal session (one-shot execution)
   * This is useful for quick commands without needing a full terminal session
   * @param {string} command - The command to execute
   * @param {Object} options - Execution options
   * @param {string} [options.cwd] - Working directory for the command
   * @param {Object} [options.env] - Environment variables
   * @param {number} [options.timeout] - Command timeout in milliseconds
   * @returns {Promise<{success: boolean, output: string | null, exitCode: number | null, error: string | null}>}
   */
  executeCommand: async function (command, options = {}) {
    try {
      const response = await fetch(`${API_BASE}/terminal/execute`, {
        method: "POST",
        headers: baseHeaders(),
        body: JSON.stringify({
          command,
          cwd: options.cwd || null,
          env: options.env || {},
          timeout: options.timeout || 30000,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Command execution failed" }));
        throw new Error(error.message || "Failed to execute command");
      }

      const data = await response.json();
      return {
        success: true,
        output: data.output,
        exitCode: data.exitCode,
        error: null,
      };
    } catch (error) {
      console.error("Command execution failed:", error);
      return {
        success: false,
        output: null,
        exitCode: null,
        error: error.message,
      };
    }
  },

  /**
   * Check if the terminal service is available
   * @returns {Promise<boolean>}
   */
  isAvailable: async function () {
    try {
      const response = await fetch(`${API_BASE}/terminal/health`, {
        method: "GET",
        headers: baseHeaders(),
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  },

  /**
   * Get available shells on the server
   * @returns {Promise<{success: boolean, shells: Array<string> | null, defaultShell: string | null, error: string | null}>}
   */
  getAvailableShells: async function () {
    try {
      const response = await fetch(`${API_BASE}/terminal/shells`, {
        method: "GET",
        headers: baseHeaders(),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to get shells" }));
        throw new Error(error.message || "Failed to get available shells");
      }

      const data = await response.json();
      return {
        success: true,
        shells: data.shells || [],
        defaultShell: data.defaultShell || null,
        error: null,
      };
    } catch (error) {
      console.error("Failed to get available shells:", error);
      return { success: false, shells: null, defaultShell: null, error: error.message };
    }
  },
};

export default TerminalService;
