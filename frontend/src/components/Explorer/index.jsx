/**
 * VS Code-style File Explorer Component
 *
 * Features:
 * - Folder hierarchy navigation
 * - Drag and drop support
 * - Rename/Delete/New file operations
 * - AnythingLLM workspace integration
 *
 * @see https://code.visualstudio.com/api/extension-guides/tree-view
 * @see https://code.visualstudio.com/api/references/contribution-points#contributes.views
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import { Tree } from "react-arborist";
import {
  File,
  Folder,
  FolderOpen,
  CaretRight,
  CaretDown,
  Plus,
  ArrowClockwise,
  DotsThree,
  FilePlus,
  FolderPlus,
  PencilSimple,
  Trash,
  Copy,
  Clipboard,
  Download,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";

// File type to icon color mapping (VS Code style)
const FILE_COLORS = {
  js: "#F7DF1E",
  jsx: "#61DAFB",
  ts: "#3178C6",
  tsx: "#3178C6",
  json: "#5B5B5B",
  md: "#083FA1",
  css: "#264DE4",
  scss: "#CC6699",
  html: "#E34F26",
  py: "#3776AB",
  rb: "#CC342D",
  go: "#00ADD8",
  rs: "#DEA584",
  java: "#B07219",
  c: "#555555",
  cpp: "#F34B7D",
  h: "#555555",
  hpp: "#F34B7D",
  sql: "#E38C00",
  yaml: "#CB171E",
  yml: "#CB171E",
  xml: "#0060AC",
  sh: "#89E051",
  bash: "#89E051",
  txt: "#8B8B8B",
  default: "#8B8B8B",
};

/**
 * Get file color based on extension
 */
function getFileColor(filename) {
  const ext = filename.split(".").pop()?.toLowerCase();
  return FILE_COLORS[ext] || FILE_COLORS.default;
}

/**
 * Context menu component
 */
function ContextMenu({ x, y, onClose, actions }) {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      className="fixed z-50 bg-theme-bg-primary border border-theme-sidebar-border rounded-md shadow-lg py-1 min-w-[160px]"
      style={{ left: x, top: y }}
    >
      {actions.map((action, index) =>
        action.divider ? (
          <div key={index} className="border-t border-theme-sidebar-border my-1" />
        ) : (
          <button
            key={index}
            onClick={() => {
              action.onClick();
              onClose();
            }}
            disabled={action.disabled}
            className={`w-full px-3 py-1.5 text-left text-sm flex items-center gap-2 transition-colors
              ${action.disabled
                ? "text-theme-text-secondary/50 cursor-not-allowed"
                : "text-theme-text-primary hover:bg-theme-bg-secondary"
              }
              ${action.danger ? "text-red-400 hover:bg-red-500/10" : ""}
            `}
          >
            {action.icon && <action.icon size={14} />}
            <span>{action.label}</span>
            {action.shortcut && (
              <span className="ml-auto text-xs text-theme-text-secondary">
                {action.shortcut}
              </span>
            )}
          </button>
        )
      )}
    </div>
  );
}

/**
 * Inline rename input component
 */
function RenameInput({ node, onRename, onCancel }) {
  const [value, setValue] = useState(node.data.name);
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      const lastDotIndex = value.lastIndexOf(".");
      inputRef.current.setSelectionRange(
        0,
        lastDotIndex > 0 ? lastDotIndex : value.length
      );
    }
  }, []);

  const handleSubmit = () => {
    const newName = value.trim();
    if (newName && newName !== node.data.name) {
      onRename(node, newName);
    } else {
      onCancel();
    }
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleSubmit}
      onKeyDown={(e) => {
        if (e.key === "Enter") handleSubmit();
        if (e.key === "Escape") onCancel();
      }}
      className="w-full px-1 py-0.5 text-sm bg-theme-bg-secondary border border-blue-500 rounded outline-none text-theme-text-primary"
    />
  );
}

/**
 * File tree node component
 */
function FileNode({ node, style, dragHandle, tree }) {
  const { openFile, renamingNode, setRenamingNode, handleRename } = useIDE();
  const isFolder = node.data.type === "folder";
  const isRenaming = renamingNode === node.id;

  const handleClick = () => {
    if (!isFolder && !isRenaming) {
      openFile({
        path: node.data.path,
        name: node.data.name,
        content: node.data.content || "",
      });
    }
  };

  const handleDoubleClick = () => {
    if (isFolder) {
      node.toggle();
    }
  };

  return (
    <div
      ref={dragHandle}
      style={style}
      className={`
        flex items-center gap-2 px-2 py-1 cursor-pointer rounded
        hover:bg-theme-bg-secondary/50 transition-colors duration-150
        ${node.isSelected ? "bg-theme-bg-secondary" : ""}
      `}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {isFolder ? (
        <>
          <span
            className="text-theme-text-secondary cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              node.toggle();
            }}
          >
            {node.isOpen ? <CaretDown size={12} /> : <CaretRight size={12} />}
          </span>
          <span className="text-yellow-500">
            {node.isOpen ? <FolderOpen size={16} /> : <Folder size={16} />}
          </span>
        </>
      ) : (
        <>
          <span className="w-3" />
          <File size={16} color={getFileColor(node.data.name)} />
        </>
      )}
      {isRenaming ? (
        <RenameInput
          node={node}
          onRename={(n, newName) => {
            handleRename(n.data.path, newName);
            setRenamingNode(null);
          }}
          onCancel={() => setRenamingNode(null)}
        />
      ) : (
        <span className="text-sm text-theme-text-primary truncate flex-1">
          {node.data.name}
        </span>
      )}
    </div>
  );
}

/**
 * Main Explorer Component
 */
export default function Explorer() {
  const {
    fileTree,
    setFileTree,
    currentDirectory,
    setCurrentDirectory,
    setRenamingNode,
    handleCreateFile,
    handleCreateFolder,
    handleDelete,
    handleRefreshFileTree,
  } = useIDE();

  const [isLoading, setIsLoading] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const treeRef = useRef(null);

  // Demo file tree - in production this would come from the backend API
  useEffect(() => {
    if (fileTree.length === 0) {
      setFileTree([
        {
          id: "1",
          name: "workspace-default",
          type: "folder",
          path: "/workspaces/workspace-default",
          children: [
            {
              id: "1-1",
              name: "documents",
              type: "folder",
              path: "/workspaces/workspace-default/documents",
              children: [
                {
                  id: "1-1-1",
                  name: "README.md",
                  type: "file",
                  path: "/workspaces/workspace-default/documents/README.md",
                  content: "# Welcome to AnythingLLM\n\nThis is your workspace readme.",
                },
                {
                  id: "1-1-2",
                  name: "notes.txt",
                  type: "file",
                  path: "/workspaces/workspace-default/documents/notes.txt",
                  content: "Your notes here...",
                },
              ],
            },
            {
              id: "1-2",
              name: "config.json",
              type: "file",
              path: "/workspaces/workspace-default/config.json",
              content: '{\n  "name": "workspace-default",\n  "version": "1.0.0"\n}',
            },
          ],
        },
        {
          id: "2",
          name: "src",
          type: "folder",
          path: "/src",
          children: [
            {
              id: "2-1",
              name: "components",
              type: "folder",
              path: "/src/components",
              children: [
                {
                  id: "2-1-1",
                  name: "App.jsx",
                  type: "file",
                  path: "/src/components/App.jsx",
                  content: 'import React from "react";\n\nexport default function App() {\n  return <div>Hello World</div>;\n}',
                },
              ],
            },
            {
              id: "2-2",
              name: "index.js",
              type: "file",
              path: "/src/index.js",
              content: 'import App from "./components/App";\n\nReactDOM.render(<App />, document.getElementById("root"));',
            },
            {
              id: "2-3",
              name: "styles.css",
              type: "file",
              path: "/src/styles.css",
              content: "body {\n  margin: 0;\n  font-family: sans-serif;\n}",
            },
          ],
        },
        {
          id: "3",
          name: "package.json",
          type: "file",
          path: "/package.json",
          content: '{\n  "name": "anythingllm-project",\n  "version": "1.0.0"\n}',
        },
      ]);
      setCurrentDirectory("/");
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsLoading(true);
    try {
      // In production, fetch fresh file tree from backend
      if (handleRefreshFileTree) {
        await handleRefreshFileTree();
      } else {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    } finally {
      setIsLoading(false);
    }
  }, [handleRefreshFileTree]);

  const handleNewFile = useCallback(() => {
    if (handleCreateFile) {
      handleCreateFile(currentDirectory || "/");
    } else {
      console.log("Create new file in", currentDirectory);
    }
  }, [handleCreateFile, currentDirectory]);

  const handleNewFolder = useCallback(() => {
    if (handleCreateFolder) {
      handleCreateFolder(currentDirectory || "/");
    } else {
      console.log("Create new folder in", currentDirectory);
    }
  }, [handleCreateFolder, currentDirectory]);

  const handleContextMenu = useCallback((e, node) => {
    e.preventDefault();
    e.stopPropagation();

    const isFolder = node?.data?.type === "folder";

    const actions = node
      ? [
          {
            label: "New File",
            icon: FilePlus,
            onClick: () => handleCreateFile?.(node.data.path),
            shortcut: "Ctrl+N",
          },
          {
            label: "New Folder",
            icon: FolderPlus,
            onClick: () => handleCreateFolder?.(node.data.path),
          },
          { divider: true },
          {
            label: "Rename",
            icon: PencilSimple,
            onClick: () => setRenamingNode(node.id),
            shortcut: "F2",
          },
          {
            label: "Copy",
            icon: Copy,
            onClick: () => navigator.clipboard.writeText(node.data.path),
            shortcut: "Ctrl+C",
          },
          {
            label: "Copy Path",
            icon: Clipboard,
            onClick: () => navigator.clipboard.writeText(node.data.path),
          },
          { divider: true },
          {
            label: "Delete",
            icon: Trash,
            onClick: () => handleDelete?.(node.data.path),
            shortcut: "Delete",
            danger: true,
          },
        ]
      : [
          {
            label: "New File",
            icon: FilePlus,
            onClick: handleNewFile,
            shortcut: "Ctrl+N",
          },
          {
            label: "New Folder",
            icon: FolderPlus,
            onClick: handleNewFolder,
          },
          { divider: true },
          {
            label: "Refresh",
            icon: ArrowClockwise,
            onClick: handleRefresh,
          },
        ];

    setContextMenu({ x: e.clientX, y: e.clientY, actions });
  }, [handleNewFile, handleNewFolder, handleRefresh, handleDelete, setRenamingNode, handleCreateFile, handleCreateFolder]);

  const filteredTree = searchQuery
    ? filterTree(fileTree, searchQuery.toLowerCase())
    : fileTree;

  return (
    <div
      className="h-full flex flex-col bg-theme-bg-sidebar"
      onContextMenu={(e) => handleContextMenu(e, null)}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-theme-sidebar-border">
        <span className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider">
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsSearching(!isSearching)}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="Search"
          >
            <MagnifyingGlass size={14} />
          </button>
          <button
            onClick={handleNewFile}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="New File"
          >
            <FilePlus size={14} />
          </button>
          <button
            onClick={handleNewFolder}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="New Folder"
          >
            <FolderPlus size={14} />
          </button>
          <button
            onClick={handleRefresh}
            className={`p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors ${
              isLoading ? "animate-spin" : ""
            }`}
            title="Refresh"
          >
            <ArrowClockwise size={14} />
          </button>
          <button
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="More Actions"
          >
            <DotsThree size={14} />
          </button>
        </div>
      </div>

      {/* Search Input */}
      {isSearching && (
        <div className="px-2 py-1 border-b border-theme-sidebar-border">
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-2 py-1 text-sm bg-theme-bg-secondary rounded border border-theme-sidebar-border focus:border-blue-500 focus:outline-none text-theme-text-primary placeholder-theme-text-secondary"
            autoFocus
          />
        </div>
      )}

      {/* Current folder indicator */}
      {currentDirectory && (
        <div className="px-4 py-1 border-b border-theme-sidebar-border">
          <span className="text-xs text-theme-text-secondary truncate block">
            {currentDirectory}
          </span>
        </div>
      )}

      {/* File Tree */}
      <div className="flex-1 overflow-auto py-2">
        {filteredTree.length > 0 ? (
          <Tree
            ref={treeRef}
            data={filteredTree}
            openByDefault={true}
            width="100%"
            height={600}
            indent={16}
            rowHeight={26}
            overscanCount={10}
            onContextMenu={(e) => {
              const target = e.target.closest('[data-node-id]');
              if (target) {
                const nodeId = target.getAttribute('data-node-id');
                const node = treeRef.current?.get(nodeId);
                if (node) handleContextMenu(e, node);
              }
            }}
          >
            {FileNode}
          </Tree>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-secondary">
            <Folder size={48} className="mb-2 opacity-50" />
            <p className="text-sm">
              {searchQuery ? "No files found" : "No folder opened"}
            </p>
            {!searchQuery && (
              <button className="mt-2 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
                Open Folder
              </button>
            )}
          </div>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          actions={contextMenu.actions}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

/**
 * Filter tree nodes by search query
 */
function filterTree(nodes, query) {
  return nodes
    .map((node) => {
      if (node.type === "folder" && node.children) {
        const filteredChildren = filterTree(node.children, query);
        if (
          filteredChildren.length > 0 ||
          node.name.toLowerCase().includes(query)
        ) {
          return { ...node, children: filteredChildren };
        }
      } else if (node.name.toLowerCase().includes(query)) {
        return node;
      }
      return null;
    })
    .filter(Boolean);
}
