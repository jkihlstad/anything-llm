/**
 * Main Layout Component
 *
 * VS Code-inspired layout with:
 * - Activity Bar (left sidebar icons)
 * - Side Panel (Explorer, Extensions, Search)
 * - Main Content Area (Chat/Editor)
 * - Terminal Panel (bottom)
 *
 * @see https://code.visualstudio.com/api/ux-guidelines/overview
 */

import React, { ReactNode } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { IDEProvider, useIDE } from "@/IDEContext";
import ActivityBar from "@/components/IDE/ActivityBar";
import Explorer from "@/components/Explorer";
import ExtensionsPanel from "@/components/ExtensionsPanel";
import Terminal from "@/components/Terminal";

interface MainLayoutProps {
  children: ReactNode;
}

/**
 * Resize handle component for panel dividers
 */
function ResizeHandle({ direction = "horizontal" }: { direction?: "horizontal" | "vertical" }) {
  return (
    <PanelResizeHandle
      className={`
        ${direction === "horizontal" ? "w-1" : "h-1"}
        bg-theme-sidebar-border hover:bg-blue-500 transition-colors duration-150
        cursor-${direction === "horizontal" ? "col" : "row"}-resize
      `}
    />
  );
}

/**
 * Side Panel component - shows Explorer, Extensions, or Search
 */
function SidePanel() {
  const { activePanel, showFileExplorer, showExtensions } = useIDE();

  if (!showFileExplorer && !showExtensions) return null;

  return (
    <>
      <Panel defaultSize={20} minSize={15} maxSize={40}>
        {activePanel === "explorer" && showFileExplorer && <Explorer />}
        {activePanel === "extensions" && showExtensions && <ExtensionsPanel />}
        {activePanel === "search" && (
          <div className="h-full flex flex-col bg-theme-bg-sidebar">
            <div className="px-4 py-2 border-b border-theme-sidebar-border">
              <span className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider">
                Search
              </span>
            </div>
            <div className="flex-1 flex items-center justify-center text-theme-text-secondary">
              <div className="text-center p-4">
                <p className="text-sm mb-2">Search across files</p>
                <p className="text-xs text-theme-text-secondary">
                  Use Ctrl+Shift+F to search
                </p>
              </div>
            </div>
          </div>
        )}
        {activePanel === "git" && (
          <div className="h-full flex flex-col bg-theme-bg-sidebar">
            <div className="px-4 py-2 border-b border-theme-sidebar-border">
              <span className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider">
                Source Control
              </span>
            </div>
            <div className="flex-1 flex items-center justify-center text-theme-text-secondary">
              <p className="text-sm">No changes detected</p>
            </div>
          </div>
        )}
      </Panel>
      <ResizeHandle />
    </>
  );
}

/**
 * Main content area with optional terminal panel
 */
function MainContent({ children }: { children: ReactNode }) {
  const { showTerminal } = useIDE();

  return (
    <Panel defaultSize={80} minSize={40}>
      <PanelGroup direction="vertical">
        {/* Main Content Area (Chat/Editor) */}
        <Panel defaultSize={showTerminal ? 70 : 100} minSize={30}>
          <div className="h-full overflow-auto">{children}</div>
        </Panel>

        {/* Terminal Panel */}
        {showTerminal && (
          <>
            <ResizeHandle direction="vertical" />
            <Panel defaultSize={30} minSize={15} maxSize={50}>
              <Terminal />
            </Panel>
          </>
        )}
      </PanelGroup>
    </Panel>
  );
}

/**
 * Status bar component
 */
function StatusBar() {
  const { openFiles, activeFile, showTerminal } = useIDE();

  return (
    <div className="h-6 bg-theme-bg-primary border-t border-theme-sidebar-border flex items-center justify-between px-4 text-xs text-theme-text-secondary">
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          Ready
        </span>
        {activeFile && (
          <span className="truncate max-w-[200px]">{activeFile.path}</span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span>{openFiles.length} open files</span>
        <span>UTF-8</span>
        <span>LF</span>
      </div>
    </div>
  );
}

/**
 * Inner layout component (uses IDE context)
 */
function MainLayoutInner({ children }: { children: ReactNode }) {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-theme-bg-container">
      {/* Main Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <ActivityBar />

        {/* Main Layout */}
        <PanelGroup direction="horizontal" className="flex-1">
          {/* Side Panel (File Explorer or Extensions) */}
          <SidePanel />

          {/* Main Content Area */}
          <MainContent>{children}</MainContent>
        </PanelGroup>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}

/**
 * Main Layout with IDE Provider
 */
export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <IDEProvider>
      <MainLayoutInner>{children}</MainLayoutInner>
    </IDEProvider>
  );
}

/**
 * Export individual components for flexible usage
 */
export { SidePanel, MainContent, StatusBar, ResizeHandle };
