import React, { createContext, useContext, useState, useCallback, useRef, useEffect, useMemo } from "react";

const IDEContext = createContext(null);

// Layout presets
export const LAYOUT_PRESETS = {
  DEFAULT: {
    id: "default",
    name: "Default",
    description: "Standard IDE layout",
    settings: {
      sidebarSize: 20,
      terminalSize: 30,
      showFileExplorer: true,
      showTerminal: true,
      showExtensions: false,
      showStatusBar: true,
    },
  },
  FOCUS: {
    id: "focus",
    name: "Focus Mode",
    description: "Minimized distractions for coding",
    settings: {
      sidebarSize: 0,
      terminalSize: 0,
      showFileExplorer: false,
      showTerminal: false,
      showExtensions: false,
      showStatusBar: false,
    },
  },
  DEBUG: {
    id: "debug",
    name: "Debug Mode",
    description: "Optimized layout for debugging",
    settings: {
      sidebarSize: 25,
      terminalSize: 40,
      showFileExplorer: true,
      showTerminal: true,
      showExtensions: false,
      showStatusBar: true,
    },
  },
  CHAT: {
    id: "chat",
    name: "Chat Mode",
    description: "Focus on AI chat interaction",
    settings: {
      sidebarSize: 0,
      terminalSize: 0,
      showFileExplorer: false,
      showTerminal: false,
      showExtensions: false,
      showStatusBar: true,
    },
  },
  SPLIT: {
    id: "split",
    name: "Split View",
    description: "Side-by-side editor and chat",
    settings: {
      sidebarSize: 20,
      terminalSize: 20,
      showFileExplorer: true,
      showTerminal: true,
      showExtensions: false,
      showStatusBar: true,
    },
  },
};

// Notification types
export const NOTIFICATION_TYPES = {
  INFO: "info",
  SUCCESS: "success",
  WARNING: "warning",
  ERROR: "error",
};

// Local storage keys
const STORAGE_KEYS = {
  LAYOUT: "ide_layout",
  RECENT_COMMANDS: "ide_recent_commands",
  EXTENSIONS: "ide_extensions",
  PREFERENCES: "ide_preferences",
};

// Load from localStorage with fallback
function loadFromStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

// Save to localStorage
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
  }
}

export function IDEProvider({ children }) {
  // ============================================
  // FILE SYSTEM STATE
  // ============================================
  const [fileTree, setFileTree] = useState([]);
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [currentDirectory, setCurrentDirectory] = useState(null);
  const [modifiedFiles, setModifiedFiles] = useState(new Set());

  // ============================================
  // PANEL VISIBILITY STATE
  // ============================================
  const [showFileExplorer, setShowFileExplorer] = useState(true);
  const [showTerminal, setShowTerminal] = useState(true);
  const [showExtensions, setShowExtensions] = useState(false);
  const [showStatusBar, setShowStatusBar] = useState(true);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [activePanel, setActivePanel] = useState("explorer"); // explorer, extensions, search

  // ============================================
  // LAYOUT STATE
  // ============================================
  const [layoutPreset, setLayoutPreset] = useState(
    loadFromStorage(STORAGE_KEYS.LAYOUT, LAYOUT_PRESETS.DEFAULT)
  );
  const [panelSizes, setPanelSizes] = useState({
    sidebar: 20,
    terminal: 30,
    editor: 50,
    chat: 50,
  });
  const [isAnimating, setIsAnimating] = useState(false);

  // ============================================
  // TERMINAL STATE
  // ============================================
  const [terminalOutput, setTerminalOutput] = useState([]);
  const [terminalHistory, setTerminalHistory] = useState([]);
  const [terminalSessions, setTerminalSessions] = useState([]);
  const [activeTerminalSession, setActiveTerminalSession] = useState(null);

  // Terminal-AI bridge state
  const [isCapturingTerminalForAI, setIsCapturingTerminalForAI] = useState(false);
  const [pendingAICommands, setPendingAICommands] = useState([]);
  const terminalCallbacksRef = useRef({});

  // ============================================
  // NOTIFICATION STATE
  // ============================================
  const [notifications, setNotifications] = useState([]);
  const [notificationId, setNotificationId] = useState(0);

  // ============================================
  // COMMAND REGISTRY STATE
  // ============================================
  const [registeredCommands, setRegisteredCommands] = useState(new Map());
  const [recentCommands, setRecentCommands] = useState(
    loadFromStorage(STORAGE_KEYS.RECENT_COMMANDS, [])
  );

  // ============================================
  // EXTENSION STATE
  // ============================================
  const [extensions, setExtensions] = useState(
    loadFromStorage(STORAGE_KEYS.EXTENSIONS, [])
  );
  const [activeExtensions, setActiveExtensions] = useState(new Set());

  // ============================================
  // AI STATE
  // ============================================
  const [aiStatus, setAiStatus] = useState({
    connected: true,
    model: "GPT-4",
    processing: false,
  });

  // ============================================
  // GIT STATE
  // ============================================
  const [gitBranch, setGitBranch] = useState("main");
  const [gitStatus, setGitStatus] = useState({
    staged: [],
    modified: [],
    untracked: [],
  });

  // ============================================
  // PROBLEMS STATE
  // ============================================
  const [problems, setProblems] = useState({
    errors: 0,
    warnings: 0,
    items: [],
  });

  // ============================================
  // BREADCRUMB STATE
  // ============================================
  const [breadcrumbs, setBreadcrumbs] = useState([]);

  // ============================================
  // RENAME STATE
  // ============================================
  const [renamingNode, setRenamingNode] = useState(null);

  // ============================================
  // FILE OPERATIONS
  // ============================================

  // Create a new file
  const handleCreateFile = useCallback(async (parentPath) => {
    // In production, this would call the backend API
    const fileName = prompt("Enter file name:");
    if (!fileName) return;

    const newFile = {
      id: `file-${Date.now()}`,
      name: fileName,
      type: "file",
      path: `${parentPath}/${fileName}`,
      content: "",
    };

    // Add to file tree
    setFileTree((prev) => {
      const addToTree = (nodes) => {
        return nodes.map((node) => {
          if (node.path === parentPath && node.type === "folder") {
            return {
              ...node,
              children: [...(node.children || []), newFile],
            };
          }
          if (node.children) {
            return { ...node, children: addToTree(node.children) };
          }
          return node;
        });
      };
      return parentPath === "/" || parentPath === "" ? [...prev, newFile] : addToTree(prev);
    });

    addNotification(`Created file: ${fileName}`, NOTIFICATION_TYPES.SUCCESS, null, 2000);
  }, [addNotification]);

  // Create a new folder
  const handleCreateFolder = useCallback(async (parentPath) => {
    // In production, this would call the backend API
    const folderName = prompt("Enter folder name:");
    if (!folderName) return;

    const newFolder = {
      id: `folder-${Date.now()}`,
      name: folderName,
      type: "folder",
      path: `${parentPath}/${folderName}`,
      children: [],
    };

    // Add to file tree
    setFileTree((prev) => {
      const addToTree = (nodes) => {
        return nodes.map((node) => {
          if (node.path === parentPath && node.type === "folder") {
            return {
              ...node,
              children: [...(node.children || []), newFolder],
            };
          }
          if (node.children) {
            return { ...node, children: addToTree(node.children) };
          }
          return node;
        });
      };
      return parentPath === "/" || parentPath === "" ? [...prev, newFolder] : addToTree(prev);
    });

    addNotification(`Created folder: ${folderName}`, NOTIFICATION_TYPES.SUCCESS, null, 2000);
  }, [addNotification]);

  // Rename file or folder
  const handleRename = useCallback(async (oldPath, newName) => {
    // In production, this would call the backend API
    setFileTree((prev) => {
      const renameInTree = (nodes) => {
        return nodes.map((node) => {
          if (node.path === oldPath) {
            const pathParts = node.path.split("/");
            pathParts[pathParts.length - 1] = newName;
            return {
              ...node,
              name: newName,
              path: pathParts.join("/"),
            };
          }
          if (node.children) {
            return { ...node, children: renameInTree(node.children) };
          }
          return node;
        });
      };
      return renameInTree(prev);
    });

    addNotification(`Renamed to: ${newName}`, NOTIFICATION_TYPES.SUCCESS, null, 2000);
  }, [addNotification]);

  // Delete file or folder
  const handleDelete = useCallback(async (path) => {
    // In production, this would call the backend API
    const confirmed = confirm(`Are you sure you want to delete this item?`);
    if (!confirmed) return;

    setFileTree((prev) => {
      const deleteFromTree = (nodes) => {
        return nodes
          .filter((node) => node.path !== path)
          .map((node) => {
            if (node.children) {
              return { ...node, children: deleteFromTree(node.children) };
            }
            return node;
          });
      };
      return deleteFromTree(prev);
    });

    // Close file if open
    closeFile(path);

    addNotification(`Deleted successfully`, NOTIFICATION_TYPES.SUCCESS, null, 2000);
  }, [addNotification, closeFile]);

  // Refresh file tree
  const handleRefreshFileTree = useCallback(async () => {
    // In production, this would call the backend API to refresh
    addNotification("File tree refreshed", NOTIFICATION_TYPES.INFO, null, 2000);
  }, [addNotification]);

  // Open a file in the editor
  const openFile = useCallback((file) => {
    setOpenFiles((prev) => {
      if (!prev.find((f) => f.path === file.path)) {
        return [...prev, file];
      }
      return prev;
    });
    setActiveFile(file);

    // Update breadcrumbs
    const pathParts = file.path.split("/").filter(Boolean);
    setBreadcrumbs(
      pathParts.map((part, i) => ({
        label: part,
        path: "/" + pathParts.slice(0, i + 1).join("/"),
        isFile: i === pathParts.length - 1,
      }))
    );
  }, []);

  // Close a file tab
  const closeFile = useCallback((filePath) => {
    setOpenFiles((prev) => {
      const newFiles = prev.filter((f) => f.path !== filePath);
      // Update active file if needed
      setActiveFile((currentActive) => {
        if (currentActive?.path === filePath && newFiles.length > 0) {
          return newFiles[newFiles.length - 1];
        } else if (newFiles.length === 0) {
          return null;
        }
        return currentActive;
      });
      return newFiles;
    });
    // Remove from modified files
    setModifiedFiles((prev) => {
      const newSet = new Set(prev);
      newSet.delete(filePath);
      return newSet;
    });
  }, []);

  // Mark file as modified
  const markFileModified = useCallback((filePath, isModified = true) => {
    setModifiedFiles((prev) => {
      const newSet = new Set(prev);
      if (isModified) {
        newSet.add(filePath);
      } else {
        newSet.delete(filePath);
      }
      return newSet;
    });
  }, []);

  // Check if file is modified
  const isFileModified = useCallback(
    (filePath) => modifiedFiles.has(filePath),
    [modifiedFiles]
  );

  // ============================================
  // TERMINAL OPERATIONS
  // ============================================

  // Add terminal output
  const addTerminalOutput = useCallback((output) => {
    const entry = typeof output === "string" ? {
      id: Date.now(),
      content: output,
      timestamp: new Date(),
    } : output;
    setTerminalOutput((prev) => [...prev, entry]);
    setTerminalHistory((prev) => [...prev.slice(-100), entry]); // Keep last 100 entries
  }, []);

  // Clear terminal
  const clearTerminal = useCallback(() => {
    setTerminalOutput([]);
  }, []);

  // Terminal session management
  const addTerminalSession = useCallback((session) => {
    setTerminalSessions((prev) => [...prev, session]);
    if (!activeTerminalSession) {
      setActiveTerminalSession(session.id);
    }
  }, [activeTerminalSession]);

  const removeTerminalSession = useCallback((sessionId) => {
    setTerminalSessions((prev) => {
      const newSessions = prev.filter((s) => s.id !== sessionId);
      if (activeTerminalSession === sessionId && newSessions.length > 0) {
        setActiveTerminalSession(newSessions[newSessions.length - 1].id);
      } else if (newSessions.length === 0) {
        setActiveTerminalSession(null);
      }
      return newSessions;
    });
  }, [activeTerminalSession]);

  // Terminal-AI bridge functions
  const startCapturingForAI = useCallback(() => {
    setIsCapturingTerminalForAI(true);
  }, []);

  const stopCapturingForAI = useCallback(() => {
    setIsCapturingTerminalForAI(false);
  }, []);

  const addPendingAICommand = useCallback((command) => {
    const pendingCommand = {
      id: `cmd-${Date.now()}`,
      command,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setPendingAICommands((prev) => [...prev, pendingCommand]);
    return pendingCommand.id;
  }, []);

  const resolvePendingAICommand = useCallback((commandId, status) => {
    setPendingAICommands((prev) =>
      prev.map((c) => (c.id === commandId ? { ...c, status } : c))
    );
  }, []);

  const clearCompletedAICommands = useCallback(() => {
    setPendingAICommands((prev) =>
      prev.filter((c) => c.status === "pending" || c.status === "executing")
    );
  }, []);

  // Register terminal callbacks for AI integration
  const registerTerminalCallback = useCallback((name, callback) => {
    terminalCallbacksRef.current[name] = callback;
  }, []);

  const executeTerminalCallback = useCallback((name, ...args) => {
    const callback = terminalCallbacksRef.current[name];
    if (callback) {
      return callback(...args);
    }
    return null;
  }, []);

  // ============================================
  // NOTIFICATION OPERATIONS
  // ============================================

  // Add notification
  const addNotification = useCallback((message, type = NOTIFICATION_TYPES.INFO, detail = null, duration = 5000) => {
    const id = notificationId;
    setNotificationId((prev) => prev + 1);

    const notification = {
      id,
      message,
      type,
      detail,
      timestamp: new Date(),
      read: false,
    };

    setNotifications((prev) => [notification, ...prev].slice(0, 50)); // Keep last 50

    // Auto-dismiss after duration (if not 0)
    if (duration > 0) {
      setTimeout(() => {
        dismissNotification(id);
      }, duration);
    }

    return id;
  }, [notificationId]);

  // Dismiss notification
  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Dismiss all notifications
  const dismissAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Mark notification as read
  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  // ============================================
  // COMMAND REGISTRY OPERATIONS
  // ============================================

  // Register a command
  const registerCommand = useCallback((id, handler, options = {}) => {
    setRegisteredCommands((prev) => {
      const newMap = new Map(prev);
      newMap.set(id, {
        id,
        handler,
        label: options.label || id,
        category: options.category || "general",
        keybinding: options.keybinding,
        description: options.description,
      });
      return newMap;
    });
  }, []);

  // Unregister a command
  const unregisterCommand = useCallback((id) => {
    setRegisteredCommands((prev) => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
  }, []);

  // Execute a command
  const executeCommand = useCallback((id, ...args) => {
    const command = registeredCommands.get(id);
    if (command && command.handler) {
      try {
        command.handler(...args);
        // Add to recent commands
        setRecentCommands((prev) => {
          const filtered = prev.filter((c) => c.id !== id);
          const newRecent = [
            { id, label: command.label, category: command.category },
            ...filtered,
          ].slice(0, 10);
          saveToStorage(STORAGE_KEYS.RECENT_COMMANDS, newRecent);
          return newRecent;
        });
      } catch (error) {
        console.error(`Error executing command ${id}:`, error);
        addNotification(`Failed to execute command: ${id}`, NOTIFICATION_TYPES.ERROR);
      }
    } else {
      console.warn(`Command not found: ${id}`);
    }
  }, [registeredCommands, addNotification]);

  // Add to recent commands (for external use)
  const addToRecentCommands = useCallback((command) => {
    setRecentCommands((prev) => {
      const filtered = prev.filter((c) => c.id !== command.id);
      const newRecent = [command, ...filtered].slice(0, 10);
      saveToStorage(STORAGE_KEYS.RECENT_COMMANDS, newRecent);
      return newRecent;
    });
  }, []);

  // ============================================
  // LAYOUT OPERATIONS
  // ============================================

  // Apply layout preset
  const applyLayoutPreset = useCallback((presetId) => {
    const preset = LAYOUT_PRESETS[presetId.toUpperCase()];
    if (!preset) return;

    setIsAnimating(true);

    // Apply settings from preset
    setShowFileExplorer(preset.settings.showFileExplorer);
    setShowTerminal(preset.settings.showTerminal);
    setShowExtensions(preset.settings.showExtensions);
    setShowStatusBar(preset.settings.showStatusBar);
    setPanelSizes((prev) => ({
      ...prev,
      sidebar: preset.settings.sidebarSize,
      terminal: preset.settings.terminalSize,
    }));
    setLayoutPreset(preset);

    // Save to storage
    saveToStorage(STORAGE_KEYS.LAYOUT, preset);

    // End animation after transition
    setTimeout(() => setIsAnimating(false), 300);

    addNotification(`Switched to ${preset.name}`, NOTIFICATION_TYPES.INFO, null, 2000);
  }, [addNotification]);

  // Save current layout
  const saveCurrentLayout = useCallback(() => {
    const currentLayout = {
      id: "custom",
      name: "Custom Layout",
      settings: {
        sidebarSize: panelSizes.sidebar,
        terminalSize: panelSizes.terminal,
        showFileExplorer,
        showTerminal,
        showExtensions,
        showStatusBar,
      },
    };
    saveToStorage(STORAGE_KEYS.LAYOUT, currentLayout);
    addNotification("Layout saved", NOTIFICATION_TYPES.SUCCESS, null, 2000);
  }, [panelSizes, showFileExplorer, showTerminal, showExtensions, showStatusBar, addNotification]);

  // Update panel size
  const updatePanelSize = useCallback((panel, size) => {
    setPanelSizes((prev) => ({ ...prev, [panel]: size }));
  }, []);

  // ============================================
  // LLM CONTEXT
  // ============================================

  // Get context for LLM (what files are open, terminal output, etc.)
  const getLLMContext = useCallback(() => {
    return {
      openFiles: openFiles.map((f) => ({ path: f.path, name: f.name })),
      activeFile: activeFile ? { path: activeFile.path, name: activeFile.name } : null,
      recentTerminalOutput: terminalHistory.slice(-10),
      currentDirectory,
      gitBranch,
      problems: problems.items,
    };
  }, [openFiles, activeFile, terminalHistory, currentDirectory, gitBranch, problems]);

  // ============================================
  // KEYBOARD SHORTCUTS
  // ============================================

  // Toggle command palette
  const toggleCommandPalette = useCallback(() => {
    setShowCommandPalette((prev) => !prev);
  }, []);

  // Register default commands
  useEffect(() => {
    // View commands
    registerCommand("view.toggleSidebar", () => setShowFileExplorer((prev) => !prev), {
      label: "Toggle Sidebar",
      category: "view",
      keybinding: "Ctrl+B",
    });
    registerCommand("view.toggleTerminal", () => setShowTerminal((prev) => !prev), {
      label: "Toggle Terminal",
      category: "view",
      keybinding: "Ctrl+`",
    });
    registerCommand("view.toggleCommandPalette", toggleCommandPalette, {
      label: "Command Palette",
      category: "view",
      keybinding: "Ctrl+Shift+P",
    });

    // Layout commands
    Object.values(LAYOUT_PRESETS).forEach((preset) => {
      registerCommand(`layout.${preset.id}`, () => applyLayoutPreset(preset.id), {
        label: `Layout: ${preset.name}`,
        category: "layout",
        description: preset.description,
      });
    });

    // File commands
    registerCommand("file.save", () => {
      if (activeFile) {
        markFileModified(activeFile.path, false);
        addNotification("File saved", NOTIFICATION_TYPES.SUCCESS, null, 2000);
      }
    }, {
      label: "Save File",
      category: "file",
      keybinding: "Ctrl+S",
    });

    registerCommand("file.closeActive", () => {
      if (activeFile) {
        closeFile(activeFile.path);
      }
    }, {
      label: "Close Active File",
      category: "file",
      keybinding: "Ctrl+W",
    });
  }, [registerCommand, toggleCommandPalette, applyLayoutPreset, activeFile, markFileModified, addNotification, closeFile]);

  // ============================================
  // CONTEXT VALUE
  // ============================================

  const value = useMemo(() => ({
    // File state
    fileTree,
    setFileTree,
    openFiles,
    activeFile,
    setActiveFile,
    openFile,
    closeFile,
    currentDirectory,
    setCurrentDirectory,
    modifiedFiles,
    markFileModified,
    isFileModified,
    breadcrumbs,

    // File operations
    handleCreateFile,
    handleCreateFolder,
    handleRename,
    handleDelete,
    handleRefreshFileTree,
    renamingNode,
    setRenamingNode,

    // Panel visibility
    showFileExplorer,
    setShowFileExplorer,
    showTerminal,
    setShowTerminal,
    showExtensions,
    setShowExtensions,
    showStatusBar,
    setShowStatusBar,
    showCommandPalette,
    setShowCommandPalette,
    toggleCommandPalette,
    activePanel,
    setActivePanel,

    // Layout
    layoutPreset,
    panelSizes,
    updatePanelSize,
    applyLayoutPreset,
    saveCurrentLayout,
    isAnimating,
    LAYOUT_PRESETS,

    // Terminal
    terminalOutput,
    terminalHistory,
    addTerminalOutput,
    clearTerminal,
    terminalSessions,
    activeTerminalSession,
    setActiveTerminalSession,
    addTerminalSession,
    removeTerminalSession,

    // Terminal-AI bridge
    isCapturingTerminalForAI,
    startCapturingForAI,
    stopCapturingForAI,
    pendingAICommands,
    addPendingAICommand,
    resolvePendingAICommand,
    clearCompletedAICommands,
    registerTerminalCallback,
    executeTerminalCallback,

    // Notifications
    notifications,
    addNotification,
    dismissNotification,
    dismissAllNotifications,
    markNotificationRead,

    // Commands
    registeredCommands,
    registerCommand,
    unregisterCommand,
    executeCommand,
    recentCommands,
    addToRecentCommands,

    // Extensions
    extensions,
    setExtensions,
    activeExtensions,
    setActiveExtensions,

    // AI
    aiStatus,
    setAiStatus,

    // Git
    gitBranch,
    setGitBranch,
    gitStatus,
    setGitStatus,

    // Problems
    problems,
    setProblems,

    // LLM integration
    getLLMContext,
  }), [
    fileTree,
    openFiles,
    activeFile,
    openFile,
    closeFile,
    currentDirectory,
    modifiedFiles,
    markFileModified,
    isFileModified,
    breadcrumbs,
    handleCreateFile,
    handleCreateFolder,
    handleRename,
    handleDelete,
    handleRefreshFileTree,
    renamingNode,
    showFileExplorer,
    showTerminal,
    showExtensions,
    showStatusBar,
    showCommandPalette,
    toggleCommandPalette,
    activePanel,
    layoutPreset,
    panelSizes,
    updatePanelSize,
    applyLayoutPreset,
    saveCurrentLayout,
    isAnimating,
    terminalOutput,
    terminalHistory,
    addTerminalOutput,
    clearTerminal,
    terminalSessions,
    activeTerminalSession,
    addTerminalSession,
    removeTerminalSession,
    isCapturingTerminalForAI,
    startCapturingForAI,
    stopCapturingForAI,
    pendingAICommands,
    addPendingAICommand,
    resolvePendingAICommand,
    clearCompletedAICommands,
    registerTerminalCallback,
    executeTerminalCallback,
    notifications,
    addNotification,
    dismissNotification,
    dismissAllNotifications,
    markNotificationRead,
    registeredCommands,
    registerCommand,
    unregisterCommand,
    executeCommand,
    recentCommands,
    addToRecentCommands,
    extensions,
    activeExtensions,
    aiStatus,
    gitBranch,
    gitStatus,
    problems,
    getLLMContext,
  ]);

  return <IDEContext.Provider value={value}>{children}</IDEContext.Provider>;
}

export function useIDE() {
  const context = useContext(IDEContext);
  if (!context) {
    throw new Error("useIDE must be used within an IDEProvider");
  }
  return context;
}

export default IDEContext;
