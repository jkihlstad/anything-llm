import React from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { IDEProvider, useIDE } from "@/IDEContext";
import ActivityBar from "../ActivityBar";
import FileExplorer from "../FileExplorer";
import ExtensionsPanel from "../ExtensionsPanel";
import CodeEditor from "../CodeEditor";
import TerminalPanel from "../TerminalPanel";
import IDEKeyboardShortcuts from "../KeyboardShortcuts";

function ResizeHandle({ direction = "horizontal" }) {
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

function SidePanel() {
  const { activePanel, showFileExplorer, showExtensions } = useIDE();

  if (!showFileExplorer && !showExtensions) return null;

  return (
    <>
      <Panel defaultSize={20} minSize={15} maxSize={40}>
        {activePanel === "explorer" && showFileExplorer && <FileExplorer />}
        {activePanel === "extensions" && showExtensions && <ExtensionsPanel />}
        {activePanel === "search" && (
          <div className="h-full flex items-center justify-center text-theme-text-secondary">
            <p className="text-sm">Search panel coming soon</p>
          </div>
        )}
      </Panel>
      <ResizeHandle />
    </>
  );
}

function MainContent({ children }) {
  const { showTerminal, openFiles } = useIDE();

  return (
    <Panel defaultSize={80} minSize={40}>
      <PanelGroup direction="vertical">
        {/* Editor/Chat Area */}
        <Panel defaultSize={showTerminal ? 70 : 100} minSize={30}>
          <div className="h-full flex">
            {/* Code Editor (when files are open) */}
            {openFiles.length > 0 && (
              <>
                <div className="flex-1">
                  <CodeEditor />
                </div>
                <ResizeHandle />
              </>
            )}

            {/* Chat/Main Content */}
            <div className={`${openFiles.length > 0 ? "w-[400px] min-w-[300px]" : "flex-1"}`}>
              {children}
            </div>
          </div>
        </Panel>

        {/* Terminal Panel */}
        {showTerminal && (
          <>
            <ResizeHandle direction="vertical" />
            <Panel defaultSize={30} minSize={15} maxSize={50}>
              <TerminalPanel />
            </Panel>
          </>
        )}
      </PanelGroup>
    </Panel>
  );
}

function IDELayoutInner({ children }) {
  return (
    <div className="h-screen w-screen flex overflow-hidden bg-theme-bg-container">
      {/* Keyboard Shortcuts Handler */}
      <IDEKeyboardShortcuts />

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
  );
}

export default function IDELayout({ children }) {
  return (
    <IDEProvider>
      <IDELayoutInner>{children}</IDELayoutInner>
    </IDEProvider>
  );
}
