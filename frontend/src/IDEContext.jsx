import React, { createContext, useContext, useState, useCallback } from "react";

const IDEContext = createContext(null);

export function IDEProvider({ children }) {
  // File system state
  const [fileTree, setFileTree] = useState([]);
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [currentDirectory, setCurrentDirectory] = useState(null);

  // Panel visibility state
  const [showFileExplorer, setShowFileExplorer] = useState(true);
  const [showTerminal, setShowTerminal] = useState(true);
  const [showExtensions, setShowExtensions] = useState(false);
  const [activePanel, setActivePanel] = useState("explorer"); // explorer, extensions, search

  // Terminal state
  const [terminalOutput, setTerminalOutput] = useState([]);
  const [terminalHistory, setTerminalHistory] = useState([]);

  // Open a file in the editor
  const openFile = useCallback((file) => {
    if (!openFiles.find((f) => f.path === file.path)) {
      setOpenFiles((prev) => [...prev, file]);
    }
    setActiveFile(file);
  }, [openFiles]);

  // Close a file tab
  const closeFile = useCallback((filePath) => {
    setOpenFiles((prev) => {
      const newFiles = prev.filter((f) => f.path !== filePath);
      if (activeFile?.path === filePath && newFiles.length > 0) {
        setActiveFile(newFiles[newFiles.length - 1]);
      } else if (newFiles.length === 0) {
        setActiveFile(null);
      }
      return newFiles;
    });
  }, [activeFile]);

  // Add terminal output
  const addTerminalOutput = useCallback((output) => {
    setTerminalOutput((prev) => [...prev, output]);
    setTerminalHistory((prev) => [...prev.slice(-100), output]); // Keep last 100 entries
  }, []);

  // Clear terminal
  const clearTerminal = useCallback(() => {
    setTerminalOutput([]);
  }, []);

  // Get context for LLM (what files are open, terminal output, etc.)
  const getLLMContext = useCallback(() => {
    return {
      openFiles: openFiles.map((f) => ({ path: f.path, name: f.name })),
      activeFile: activeFile ? { path: activeFile.path, name: activeFile.name } : null,
      recentTerminalOutput: terminalHistory.slice(-10),
      currentDirectory,
    };
  }, [openFiles, activeFile, terminalHistory, currentDirectory]);

  const value = {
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

    // Panel visibility
    showFileExplorer,
    setShowFileExplorer,
    showTerminal,
    setShowTerminal,
    showExtensions,
    setShowExtensions,
    activePanel,
    setActivePanel,

    // Terminal
    terminalOutput,
    terminalHistory,
    addTerminalOutput,
    clearTerminal,

    // LLM integration
    getLLMContext,
  };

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
