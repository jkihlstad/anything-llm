import React, { useState, useCallback, useEffect } from "react";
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
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";

// File type to icon color mapping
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
  default: "#8B8B8B",
};

function getFileColor(filename) {
  const ext = filename.split(".").pop()?.toLowerCase();
  return FILE_COLORS[ext] || FILE_COLORS.default;
}

function FileNode({ node, style, dragHandle }) {
  const { openFile } = useIDE();
  const isFolder = node.data.type === "folder";

  const handleClick = () => {
    if (!isFolder) {
      openFile({
        path: node.data.path,
        name: node.data.name,
        content: node.data.content || "",
      });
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
    >
      {isFolder ? (
        <>
          <span className="text-theme-text-secondary">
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
      <span className="text-sm text-theme-text-primary truncate">
        {node.data.name}
      </span>
    </div>
  );
}

export default function FileExplorer() {
  const { fileTree, setFileTree, currentDirectory, setCurrentDirectory } = useIDE();
  const [isLoading, setIsLoading] = useState(false);

  // Demo file tree - in production this would come from the backend
  useEffect(() => {
    if (fileTree.length === 0) {
      setFileTree([
        {
          id: "1",
          name: "src",
          type: "folder",
          path: "/src",
          children: [
            {
              id: "1-1",
              name: "components",
              type: "folder",
              path: "/src/components",
              children: [
                { id: "1-1-1", name: "App.jsx", type: "file", path: "/src/components/App.jsx" },
                { id: "1-1-2", name: "Header.jsx", type: "file", path: "/src/components/Header.jsx" },
              ],
            },
            { id: "1-2", name: "index.js", type: "file", path: "/src/index.js" },
            { id: "1-3", name: "styles.css", type: "file", path: "/src/styles.css" },
          ],
        },
        {
          id: "2",
          name: "public",
          type: "folder",
          path: "/public",
          children: [
            { id: "2-1", name: "index.html", type: "file", path: "/public/index.html" },
            { id: "2-2", name: "favicon.ico", type: "file", path: "/public/favicon.ico" },
          ],
        },
        { id: "3", name: "package.json", type: "file", path: "/package.json" },
        { id: "4", name: "README.md", type: "file", path: "/README.md" },
      ]);
      setCurrentDirectory("/");
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsLoading(true);
    // In production, fetch fresh file tree from backend
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsLoading(false);
  }, []);

  const handleNewFile = useCallback(() => {
    // In production, show modal to create new file
    console.log("Create new file");
  }, []);

  return (
    <div className="h-full flex flex-col bg-theme-bg-sidebar">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-theme-sidebar-border">
        <span className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider">
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={handleNewFile}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors"
            title="New File"
          >
            <Plus size={14} />
          </button>
          <button
            onClick={handleRefresh}
            className={`p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors ${isLoading ? "animate-spin" : ""}`}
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

      {/* Current folder indicator */}
      {currentDirectory && (
        <div className="px-4 py-1 border-b border-theme-sidebar-border">
          <span className="text-xs text-theme-text-secondary">
            {currentDirectory}
          </span>
        </div>
      )}

      {/* File Tree */}
      <div className="flex-1 overflow-auto py-2">
        {fileTree.length > 0 ? (
          <Tree
            data={fileTree}
            openByDefault={true}
            width="100%"
            height={600}
            indent={16}
            rowHeight={26}
            overscanCount={10}
          >
            {FileNode}
          </Tree>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-secondary">
            <Folder size={48} className="mb-2 opacity-50" />
            <p className="text-sm">No folder opened</p>
            <button className="mt-2 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
              Open Folder
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
