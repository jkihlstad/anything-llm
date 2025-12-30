import React, { useEffect, useCallback, useState } from "react";
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from "react-resizable-panels";
import { IDEProvider, useIDE, LAYOUT_PRESETS } from "@/IDEContext";
import ActivityBar from "../ActivityBar";
import FileExplorer from "../FileExplorer";
import ExtensionsPanel from "../ExtensionsPanel";
import CodeEditor from "../CodeEditor";
import TerminalPanel from "../TerminalPanel";
import IDEKeyboardShortcuts from "../KeyboardShortcuts";
import StatusBar from "../StatusBar";
import CommandPalette from "../CommandPalette";
import {
  CaretRight,
  House,
  File,
  Folder,
  Layout,
  Rows,
  Columns,
  ArrowsOutSimple,
  ArrowsInSimple,
  X,
} from "@phosphor-icons/react";

// Breadcrumb Navigation Component
function Breadcrumbs() {
  const { breadcrumbs, activeFile, openFile, fileTree } = useIDE();

  if (!breadcrumbs || breadcrumbs.length === 0) {
    return (
      <div className="h-6 flex items-center px-3 bg-theme-bg-secondary border-b border-theme-sidebar-border">
        <span className="text-xs text-theme-text-secondary flex items-center gap-1">
          <House size={12} />
          No file open
        </span>
      </div>
    );
  }

  return (
    <div className="h-6 flex items-center px-3 bg-theme-bg-secondary border-b border-theme-sidebar-border overflow-x-auto scrollbar-hide">
      <div className="flex items-center gap-1 text-xs">
        <button className="text-theme-text-secondary hover:text-theme-text-primary transition-colors">
          <House size={12} />
        </button>
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={crumb.path}>
            <CaretRight size={10} className="text-theme-text-secondary/50" />
            <button
              onClick={() => {
                if (!crumb.isFile) {
                  // Navigate to folder
                  console.log("Navigate to folder:", crumb.path);
                }
              }}
              className={`flex items-center gap-1 px-1 py-0.5 rounded hover:bg-theme-bg-primary transition-colors ${
                crumb.isFile ? "text-theme-text-primary" : "text-theme-text-secondary hover:text-theme-text-primary"
              }`}
            >
              {crumb.isFile ? (
                <File size={12} className="text-blue-400" />
              ) : (
                <Folder size={12} className="text-yellow-500" />
              )}
              <span className="whitespace-nowrap">{crumb.label}</span>
            </button>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

// Layout Preset Selector
function LayoutPresetSelector({ isOpen, onClose }) {
  const { applyLayoutPreset, layoutPreset } = useIDE();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-theme-bg-sidebar border border-theme-sidebar-border rounded-lg shadow-2xl w-96 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-theme-sidebar-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layout size={18} className="text-theme-text-secondary" />
            <h2 className="text-sm font-medium text-theme-text-primary">Layout Presets</h2>
          </div>
          <button
            onClick={onClose}
            className="text-theme-text-secondary hover:text-theme-text-primary transition-colors"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-2 max-h-[60vh] overflow-auto">
          {Object.values(LAYOUT_PRESETS).map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                applyLayoutPreset(preset.id);
                onClose();
              }}
              className={`w-full p-3 rounded-lg flex items-start gap-3 transition-colors ${
                layoutPreset?.id === preset.id
                  ? "bg-blue-500/20 border border-blue-500/50"
                  : "hover:bg-theme-bg-secondary border border-transparent"
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                layoutPreset?.id === preset.id ? "bg-blue-500" : "bg-theme-bg-secondary"
              }`}>
                {preset.id === "focus" && <ArrowsInSimple size={20} className="text-white" />}
                {preset.id === "debug" && <Rows size={20} className="text-white" />}
                {preset.id === "chat" && <Columns size={20} className="text-white" />}
                {preset.id === "split" && <Columns size={20} className="text-white" />}
                {preset.id === "default" && <Layout size={20} className="text-white" />}
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-theme-text-primary">{preset.name}</div>
                <div className="text-xs text-theme-text-secondary mt-0.5">{preset.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Resize Handle Component with animation
function ResizeHandle({ direction = "horizontal", className = "" }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <PanelResizeHandle
      onDragging={setIsDragging}
      className={`
        ${direction === "horizontal" ? "w-1" : "h-1"}
        ${isDragging ? "bg-blue-500" : isHovered ? "bg-blue-400" : "bg-theme-sidebar-border"}
        transition-colors duration-150
        cursor-${direction === "horizontal" ? "col" : "row"}-resize
        relative
        group
        ${className}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Wider hit area for easier grabbing */}
      <div
        className={`
          absolute ${direction === "horizontal" ? "inset-y-0 -left-1 -right-1" : "inset-x-0 -top-1 -bottom-1"}
        `}
      />
    </PanelResizeHandle>
  );
}

// Side Panel Component
function SidePanel({ onResize }) {
  const { activePanel, showFileExplorer, showExtensions, panelSizes, isAnimating } = useIDE();

  if (!showFileExplorer && !showExtensions) return null;

  return (
    <>
      <Panel
        defaultSize={panelSizes?.sidebar || 20}
        minSize={15}
        maxSize={40}
        onResize={onResize}
        className={`transition-all ${isAnimating ? "duration-300 ease-in-out" : ""}`}
      >
        <div className="h-full overflow-hidden">
          {activePanel === "explorer" && showFileExplorer && <FileExplorer />}
          {activePanel === "extensions" && showExtensions && <ExtensionsPanel />}
          {activePanel === "search" && (
            <div className="h-full flex items-center justify-center text-theme-text-secondary bg-theme-bg-sidebar">
              <p className="text-sm">Search panel coming soon</p>
            </div>
          )}
        </div>
      </Panel>
      <ResizeHandle />
    </>
  );
}

// Panel Maximize Button
function PanelMaximizeButton({ panel, isMaximized, onToggle }) {
  return (
    <button
      onClick={() => onToggle(panel)}
      className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
      title={isMaximized ? "Restore" : "Maximize"}
    >
      {isMaximized ? <ArrowsInSimple size={14} /> : <ArrowsOutSimple size={14} />}
    </button>
  );
}

// Main Content Area
function MainContent({ children, onTerminalResize }) {
  const { showTerminal, openFiles, panelSizes, isAnimating, showStatusBar } = useIDE();
  const [maximizedPanel, setMaximizedPanel] = useState(null);

  const toggleMaximize = useCallback((panel) => {
    setMaximizedPanel((prev) => (prev === panel ? null : panel));
  }, []);

  return (
    <Panel defaultSize={80} minSize={40}>
      <PanelGroup direction="vertical">
        {/* Editor/Chat Area */}
        <Panel
          defaultSize={showTerminal ? 70 : 100}
          minSize={maximizedPanel === "terminal" ? 0 : 30}
          className={`transition-all ${isAnimating ? "duration-300 ease-in-out" : ""}`}
        >
          <div className="h-full flex flex-col">
            {/* Breadcrumb Navigation */}
            {openFiles.length > 0 && <Breadcrumbs />}

            {/* Editor and Chat Split */}
            <div className="flex-1 flex overflow-hidden">
              {/* Code Editor (when files are open) */}
              {openFiles.length > 0 && maximizedPanel !== "chat" && (
                <>
                  <div className={`flex-1 ${maximizedPanel === "editor" ? "" : ""} transition-all duration-300`}>
                    <CodeEditor />
                  </div>
                  <ResizeHandle />
                </>
              )}

              {/* Chat/Main Content */}
              <div
                className={`${
                  openFiles.length > 0 && maximizedPanel !== "editor"
                    ? "w-[400px] min-w-[300px]"
                    : "flex-1"
                } ${maximizedPanel === "chat" ? "flex-1" : ""} transition-all duration-300`}
              >
                {children}
              </div>
            </div>
          </div>
        </Panel>

        {/* Terminal Panel */}
        {showTerminal && maximizedPanel !== "editor" && maximizedPanel !== "chat" && (
          <>
            <ResizeHandle direction="vertical" />
            <Panel
              defaultSize={panelSizes?.terminal || 30}
              minSize={15}
              maxSize={maximizedPanel === "terminal" ? 100 : 50}
              onResize={onTerminalResize}
              className={`transition-all ${isAnimating ? "duration-300 ease-in-out" : ""}`}
            >
              <TerminalPanel />
            </Panel>
          </>
        )}
      </PanelGroup>
    </Panel>
  );
}

// Keyboard Shortcuts for Layout
function LayoutKeyboardShortcuts() {
  const { toggleCommandPalette, applyLayoutPreset, setShowCommandPalette } = useIDE();

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isMod = e.metaKey || e.ctrlKey;

      // Ctrl+Shift+P - Command Palette
      if (isMod && e.shiftKey && e.key === "P") {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }

      // Ctrl+K followed by another key for layout presets
      // (This would need a more complex implementation for multi-key shortcuts)
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setShowCommandPalette]);

  return null;
}

// Inner Layout Component (uses context)
function IDELayoutInner({ children }) {
  const {
    updatePanelSize,
    showStatusBar,
    showCommandPalette,
    setShowCommandPalette,
    isAnimating,
  } = useIDE();

  const [showLayoutSelector, setShowLayoutSelector] = useState(false);

  // Handle panel resize
  const handleSidebarResize = useCallback(
    (size) => {
      if (updatePanelSize) {
        updatePanelSize("sidebar", size);
      }
    },
    [updatePanelSize]
  );

  const handleTerminalResize = useCallback(
    (size) => {
      if (updatePanelSize) {
        updatePanelSize("terminal", size);
      }
    },
    [updatePanelSize]
  );

  return (
    <div className={`h-screen w-screen flex flex-col overflow-hidden bg-theme-bg-container ${isAnimating ? "transition-all duration-300" : ""}`}>
      {/* Main IDE Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Keyboard Shortcuts Handlers */}
        <IDEKeyboardShortcuts />
        <LayoutKeyboardShortcuts />

        {/* Activity Bar */}
        <ActivityBar onLayoutClick={() => setShowLayoutSelector(true)} />

        {/* Main Layout */}
        <PanelGroup direction="horizontal" className="flex-1">
          {/* Side Panel (File Explorer or Extensions) */}
          <SidePanel onResize={handleSidebarResize} />

          {/* Main Content Area */}
          <MainContent onTerminalResize={handleTerminalResize}>
            {children}
          </MainContent>
        </PanelGroup>
      </div>

      {/* Status Bar */}
      {showStatusBar && <StatusBar />}

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
      />

      {/* Layout Preset Selector Modal */}
      <LayoutPresetSelector
        isOpen={showLayoutSelector}
        onClose={() => setShowLayoutSelector(false)}
      />
    </div>
  );
}

// Main Export - Wraps everything in the IDEProvider
export default function IDELayout({ children }) {
  return (
    <IDEProvider>
      <IDELayoutInner>{children}</IDELayoutInner>
    </IDEProvider>
  );
}
