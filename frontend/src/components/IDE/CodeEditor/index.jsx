import React, { useEffect, useRef, useState } from "react";
import * as monaco from "monaco-editor";
import { X, Circle } from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";

// Language detection by file extension
const LANGUAGE_MAP = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  json: "json",
  md: "markdown",
  css: "css",
  scss: "scss",
  html: "html",
  py: "python",
  rb: "ruby",
  go: "go",
  rs: "rust",
  java: "java",
  c: "c",
  cpp: "cpp",
  h: "c",
  hpp: "cpp",
  sql: "sql",
  yaml: "yaml",
  yml: "yaml",
  xml: "xml",
  sh: "shell",
  bash: "shell",
};

function getLanguage(filename) {
  const ext = filename.split(".").pop()?.toLowerCase();
  return LANGUAGE_MAP[ext] || "plaintext";
}

export default function CodeEditor() {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const { openFiles, activeFile, setActiveFile, closeFile } = useIDE();
  const [fileContents, setFileContents] = useState({});
  const [modifiedFiles, setModifiedFiles] = useState(new Set());

  // Initialize Monaco editor
  useEffect(() => {
    if (!editorRef.current || monacoRef.current) return;

    // Set Monaco theme
    monaco.editor.defineTheme("anythingllm-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "6a9955", fontStyle: "italic" },
        { token: "keyword", foreground: "569cd6" },
        { token: "string", foreground: "ce9178" },
        { token: "number", foreground: "b5cea8" },
        { token: "type", foreground: "4ec9b0" },
        { token: "function", foreground: "dcdcaa" },
        { token: "variable", foreground: "9cdcfe" },
      ],
      colors: {
        "editor.background": "#1e1e2e",
        "editor.foreground": "#cdd6f4",
        "editor.lineHighlightBackground": "#313244",
        "editor.selectionBackground": "#585b7066",
        "editorCursor.foreground": "#f5e0dc",
        "editorWhitespace.foreground": "#45475a",
        "editorIndentGuide.background1": "#45475a",
        "editorIndentGuide.activeBackground1": "#585b70",
        "editor.selectionHighlightBackground": "#89b4fa33",
      },
    });

    const editor = monaco.editor.create(editorRef.current, {
      value: "// Select a file to start editing\n\n// Or use the AI chat to help you code!",
      language: "javascript",
      theme: "anythingllm-dark",
      automaticLayout: true,
      fontSize: 14,
      fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
      fontLigatures: true,
      lineNumbers: "on",
      minimap: { enabled: true, scale: 0.8 },
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: "smooth",
      cursorSmoothCaretAnimation: "on",
      renderLineHighlight: "all",
      roundedSelection: true,
      selectOnLineNumbers: true,
      wordWrap: "off",
      tabSize: 2,
      insertSpaces: true,
      formatOnPaste: true,
      formatOnType: true,
      autoIndent: "full",
      bracketPairColorization: { enabled: true },
      guides: {
        bracketPairs: true,
        indentation: true,
      },
      suggest: {
        showMethods: true,
        showFunctions: true,
        showConstructors: true,
        showFields: true,
        showVariables: true,
        showClasses: true,
        showStructs: true,
        showInterfaces: true,
        showModules: true,
        showProperties: true,
        showEvents: true,
        showOperators: true,
        showUnits: true,
        showValues: true,
        showConstants: true,
        showEnumMembers: true,
        showEnums: true,
        showKeywords: true,
        showWords: true,
        showColors: true,
        showFiles: true,
        showReferences: true,
        showFolders: true,
        showTypeParameters: true,
        showSnippets: true,
      },
    });

    monacoRef.current = editor;

    // Track content changes
    editor.onDidChangeModelContent(() => {
      if (activeFile) {
        setModifiedFiles((prev) => new Set([...prev, activeFile.path]));
      }
    });

    return () => {
      editor.dispose();
      monacoRef.current = null;
    };
  }, []);

  // Update editor content when active file changes
  useEffect(() => {
    if (!monacoRef.current || !activeFile) return;

    const content = fileContents[activeFile.path] || activeFile.content || `// ${activeFile.name}\n\n// File content would be loaded here`;
    const language = getLanguage(activeFile.name);

    // Create or get model for this file
    let model = monaco.editor.getModel(monaco.Uri.parse(`file://${activeFile.path}`));
    if (!model) {
      model = monaco.editor.createModel(content, language, monaco.Uri.parse(`file://${activeFile.path}`));
    }

    monacoRef.current.setModel(model);
  }, [activeFile, fileContents]);

  const handleTabClick = (file) => {
    setActiveFile(file);
  };

  const handleTabClose = (e, file) => {
    e.stopPropagation();
    closeFile(file.path);
    // Dispose the model
    const model = monaco.editor.getModel(monaco.Uri.parse(`file://${file.path}`));
    if (model) {
      model.dispose();
    }
    setModifiedFiles((prev) => {
      const newSet = new Set(prev);
      newSet.delete(file.path);
      return newSet;
    });
  };

  if (openFiles.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#1e1e2e] text-theme-text-secondary">
        <div className="text-6xl mb-4 opacity-20">📝</div>
        <h2 className="text-xl font-medium mb-2">No file open</h2>
        <p className="text-sm opacity-60">
          Select a file from the explorer or use the AI to create one
        </p>
        <div className="mt-4 flex gap-2 text-sm">
          <kbd className="px-2 py-1 bg-theme-bg-secondary rounded">Ctrl+P</kbd>
          <span>Quick Open</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#1e1e2e]">
      {/* Tab Bar */}
      <div className="flex items-center bg-theme-bg-primary border-b border-theme-sidebar-border overflow-x-auto">
        {openFiles.map((file) => (
          <div
            key={file.path}
            onClick={() => handleTabClick(file)}
            className={`
              flex items-center gap-2 px-3 py-2 cursor-pointer border-r border-theme-sidebar-border
              transition-colors duration-150 min-w-0 max-w-[200px]
              ${activeFile?.path === file.path
                ? "bg-[#1e1e2e] text-theme-text-primary"
                : "bg-theme-bg-primary text-theme-text-secondary hover:bg-theme-bg-secondary"
              }
            `}
          >
            <span className="truncate text-sm">{file.name}</span>
            {modifiedFiles.has(file.path) && (
              <Circle size={8} weight="fill" className="text-blue-400 flex-shrink-0" />
            )}
            <button
              onClick={(e) => handleTabClose(e, file)}
              className="p-0.5 rounded hover:bg-theme-bg-secondary flex-shrink-0"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Breadcrumb */}
      {activeFile && (
        <div className="px-3 py-1 bg-[#1e1e2e] border-b border-theme-sidebar-border">
          <span className="text-xs text-theme-text-secondary">
            {activeFile.path.split("/").map((part, i, arr) => (
              <span key={i}>
                <span className="hover:text-theme-text-primary cursor-pointer">
                  {part}
                </span>
                {i < arr.length - 1 && <span className="mx-1 opacity-50">/</span>}
              </span>
            ))}
          </span>
        </div>
      )}

      {/* Editor */}
      <div ref={editorRef} className="flex-1" />
    </div>
  );
}
