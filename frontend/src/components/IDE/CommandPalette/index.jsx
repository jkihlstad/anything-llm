import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  MagnifyingGlass,
  X,
  CaretRight,
  Keyboard,
  File,
  Folder,
  Terminal,
  Gear,
  Plug,
  GitBranch,
  ChatCircle,
  Code,
  Eye,
  ArrowsClockwise,
  Palette,
  Bug,
  Lightning,
  Star,
  Clock,
  Command,
  ArrowUp,
  ArrowDown,
  ArrowElbowDownLeft,
} from "@phosphor-icons/react";
import { useIDE } from "@/IDEContext";

// Command categories
const COMMAND_CATEGORIES = {
  FILE: { id: "file", label: "File", icon: File },
  EDIT: { id: "edit", label: "Edit", icon: Code },
  VIEW: { id: "view", label: "View", icon: Eye },
  GO: { id: "go", label: "Go", icon: CaretRight },
  RUN: { id: "run", label: "Run", icon: Lightning },
  TERMINAL: { id: "terminal", label: "Terminal", icon: Terminal },
  GIT: { id: "git", label: "Git", icon: GitBranch },
  EXTENSIONS: { id: "extensions", label: "Extensions", icon: Plug },
  AI: { id: "ai", label: "AI", icon: ChatCircle },
  SETTINGS: { id: "settings", label: "Settings", icon: Gear },
  DEBUG: { id: "debug", label: "Debug", icon: Bug },
  THEME: { id: "theme", label: "Theme", icon: Palette },
};

// Default commands - in production, these would come from the command registry
const DEFAULT_COMMANDS = [
  // File commands
  { id: "file.new", label: "New File", category: "file", keybinding: "Ctrl+N" },
  { id: "file.open", label: "Open File", category: "file", keybinding: "Ctrl+O" },
  { id: "file.save", label: "Save", category: "file", keybinding: "Ctrl+S" },
  { id: "file.saveAll", label: "Save All", category: "file", keybinding: "Ctrl+Shift+S" },
  { id: "file.close", label: "Close Editor", category: "file", keybinding: "Ctrl+W" },
  { id: "file.closeAll", label: "Close All Editors", category: "file", keybinding: "Ctrl+K Ctrl+W" },

  // Edit commands
  { id: "edit.undo", label: "Undo", category: "edit", keybinding: "Ctrl+Z" },
  { id: "edit.redo", label: "Redo", category: "edit", keybinding: "Ctrl+Shift+Z" },
  { id: "edit.cut", label: "Cut", category: "edit", keybinding: "Ctrl+X" },
  { id: "edit.copy", label: "Copy", category: "edit", keybinding: "Ctrl+C" },
  { id: "edit.paste", label: "Paste", category: "edit", keybinding: "Ctrl+V" },
  { id: "edit.find", label: "Find", category: "edit", keybinding: "Ctrl+F" },
  { id: "edit.replace", label: "Replace", category: "edit", keybinding: "Ctrl+H" },
  { id: "edit.findInFiles", label: "Find in Files", category: "edit", keybinding: "Ctrl+Shift+F" },
  { id: "edit.format", label: "Format Document", category: "edit", keybinding: "Shift+Alt+F" },

  // View commands
  { id: "view.explorer", label: "Show Explorer", category: "view", keybinding: "Ctrl+Shift+E" },
  { id: "view.search", label: "Show Search", category: "view", keybinding: "Ctrl+Shift+F" },
  { id: "view.extensions", label: "Show Extensions", category: "view", keybinding: "Ctrl+Shift+X" },
  { id: "view.terminal", label: "Toggle Terminal", category: "view", keybinding: "Ctrl+`" },
  { id: "view.problems", label: "Show Problems", category: "view", keybinding: "Ctrl+Shift+M" },
  { id: "view.output", label: "Show Output", category: "view" },
  { id: "view.sidebar", label: "Toggle Sidebar", category: "view", keybinding: "Ctrl+B" },
  { id: "view.zenMode", label: "Toggle Zen Mode", category: "view", keybinding: "Ctrl+K Z" },
  { id: "view.fullscreen", label: "Toggle Full Screen", category: "view", keybinding: "F11" },

  // Go commands
  { id: "go.line", label: "Go to Line...", category: "go", keybinding: "Ctrl+G" },
  { id: "go.symbol", label: "Go to Symbol...", category: "go", keybinding: "Ctrl+Shift+O" },
  { id: "go.definition", label: "Go to Definition", category: "go", keybinding: "F12" },
  { id: "go.references", label: "Go to References", category: "go", keybinding: "Shift+F12" },
  { id: "go.back", label: "Go Back", category: "go", keybinding: "Alt+Left" },
  { id: "go.forward", label: "Go Forward", category: "go", keybinding: "Alt+Right" },

  // Run commands
  { id: "run.start", label: "Start Debugging", category: "run", keybinding: "F5" },
  { id: "run.stop", label: "Stop Debugging", category: "run", keybinding: "Shift+F5" },
  { id: "run.restart", label: "Restart Debugging", category: "run", keybinding: "Ctrl+Shift+F5" },
  { id: "run.without", label: "Run Without Debugging", category: "run", keybinding: "Ctrl+F5" },

  // Terminal commands
  { id: "terminal.new", label: "Create New Terminal", category: "terminal", keybinding: "Ctrl+Shift+`" },
  { id: "terminal.split", label: "Split Terminal", category: "terminal" },
  { id: "terminal.kill", label: "Kill Terminal", category: "terminal" },
  { id: "terminal.clear", label: "Clear Terminal", category: "terminal" },

  // Git commands
  { id: "git.init", label: "Initialize Repository", category: "git" },
  { id: "git.clone", label: "Clone Repository", category: "git" },
  { id: "git.commit", label: "Commit", category: "git" },
  { id: "git.push", label: "Push", category: "git" },
  { id: "git.pull", label: "Pull", category: "git" },
  { id: "git.checkout", label: "Checkout to...", category: "git" },
  { id: "git.branch", label: "Create Branch...", category: "git" },
  { id: "git.stash", label: "Stash Changes", category: "git" },

  // Extensions commands
  { id: "extensions.install", label: "Install Extension...", category: "extensions" },
  { id: "extensions.disable", label: "Disable Extension...", category: "extensions" },
  { id: "extensions.update", label: "Update Extensions", category: "extensions" },
  { id: "extensions.show", label: "Show Installed Extensions", category: "extensions" },

  // AI commands
  { id: "ai.chat", label: "Open AI Chat", category: "ai", keybinding: "Ctrl+Shift+I" },
  { id: "ai.explain", label: "AI: Explain Code", category: "ai" },
  { id: "ai.refactor", label: "AI: Refactor Selection", category: "ai" },
  { id: "ai.generate", label: "AI: Generate Code", category: "ai" },
  { id: "ai.fix", label: "AI: Fix Problems", category: "ai" },
  { id: "ai.docs", label: "AI: Generate Documentation", category: "ai" },
  { id: "ai.test", label: "AI: Generate Tests", category: "ai" },

  // Settings commands
  { id: "settings.open", label: "Open Settings", category: "settings", keybinding: "Ctrl+," },
  { id: "settings.keyboard", label: "Keyboard Shortcuts", category: "settings", keybinding: "Ctrl+K Ctrl+S" },
  { id: "settings.theme", label: "Color Theme", category: "settings", keybinding: "Ctrl+K Ctrl+T" },
  { id: "settings.sync", label: "Settings Sync", category: "settings" },

  // Theme commands
  { id: "theme.dark", label: "Switch to Dark Theme", category: "theme" },
  { id: "theme.light", label: "Switch to Light Theme", category: "theme" },
  { id: "theme.system", label: "Use System Theme", category: "theme" },

  // Debug commands
  { id: "debug.breakpoint", label: "Toggle Breakpoint", category: "debug", keybinding: "F9" },
  { id: "debug.stepOver", label: "Step Over", category: "debug", keybinding: "F10" },
  { id: "debug.stepInto", label: "Step Into", category: "debug", keybinding: "F11" },
  { id: "debug.stepOut", label: "Step Out", category: "debug", keybinding: "Shift+F11" },
];

// Fuzzy search function
function fuzzyMatch(pattern, text) {
  if (!pattern) return { matched: true, score: 0 };

  pattern = pattern.toLowerCase();
  text = text.toLowerCase();

  let patternIdx = 0;
  let textIdx = 0;
  let score = 0;
  let consecutiveBonus = 0;
  const matchedIndices = [];

  while (patternIdx < pattern.length && textIdx < text.length) {
    if (pattern[patternIdx] === text[textIdx]) {
      matchedIndices.push(textIdx);
      // Bonus for consecutive matches
      if (matchedIndices.length > 1 && matchedIndices[matchedIndices.length - 1] === matchedIndices[matchedIndices.length - 2] + 1) {
        consecutiveBonus += 5;
      }
      // Bonus for matching at word start
      if (textIdx === 0 || text[textIdx - 1] === " " || text[textIdx - 1] === "." || text[textIdx - 1] === ":") {
        score += 10;
      }
      score += 1 + consecutiveBonus;
      patternIdx++;
    } else {
      consecutiveBonus = 0;
    }
    textIdx++;
  }

  return {
    matched: patternIdx === pattern.length,
    score: patternIdx === pattern.length ? score : 0,
    matchedIndices,
  };
}

// Highlight matched characters
function HighlightedText({ text, matchedIndices = [] }) {
  if (matchedIndices.length === 0) {
    return <span>{text}</span>;
  }

  const chars = text.split("");
  return (
    <span>
      {chars.map((char, i) => (
        <span
          key={i}
          className={matchedIndices.includes(i) ? "text-blue-400 font-semibold" : ""}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

// Command Item Component
function CommandItem({ command, isSelected, matchedIndices, onClick }) {
  const category = COMMAND_CATEGORIES[command.category.toUpperCase()];
  const CategoryIcon = category?.icon || Lightning;

  return (
    <div
      onClick={onClick}
      className={`
        flex items-center justify-between px-3 py-2 cursor-pointer transition-colors
        ${isSelected ? "bg-blue-500/20 text-blue-400" : "hover:bg-theme-bg-secondary/50"}
      `}
    >
      <div className="flex items-center gap-3 min-w-0">
        <CategoryIcon size={16} className="text-theme-text-secondary flex-shrink-0" />
        <div className="min-w-0">
          <div className="text-sm text-theme-text-primary truncate">
            <HighlightedText text={command.label} matchedIndices={matchedIndices} />
          </div>
          {command.description && (
            <div className="text-xs text-theme-text-secondary truncate">
              {command.description}
            </div>
          )}
        </div>
      </div>
      {command.keybinding && (
        <div className="flex items-center gap-1 flex-shrink-0 ml-4">
          {command.keybinding.split(" ").map((key, i) => (
            <kbd
              key={i}
              className="px-1.5 py-0.5 text-xs bg-theme-bg-secondary rounded border border-theme-sidebar-border text-theme-text-secondary"
            >
              {key}
            </kbd>
          ))}
        </div>
      )}
    </div>
  );
}

// Category Header
function CategoryHeader({ category }) {
  const categoryInfo = COMMAND_CATEGORIES[category.toUpperCase()];
  const Icon = categoryInfo?.icon || Lightning;

  return (
    <div className="px-3 py-1.5 bg-theme-bg-secondary/30 border-y border-theme-sidebar-border flex items-center gap-2">
      <Icon size={12} className="text-theme-text-secondary" />
      <span className="text-xs font-medium text-theme-text-secondary uppercase tracking-wider">
        {categoryInfo?.label || category}
      </span>
    </div>
  );
}

// Recent Commands Section
function RecentCommands({ commands, onSelect, selectedIndex, startIndex }) {
  if (commands.length === 0) return null;

  return (
    <div className="border-b border-theme-sidebar-border">
      <div className="px-3 py-1.5 flex items-center gap-2 bg-theme-bg-secondary/30">
        <Clock size={12} className="text-theme-text-secondary" />
        <span className="text-xs font-medium text-theme-text-secondary uppercase tracking-wider">
          Recent
        </span>
      </div>
      {commands.map((cmd, i) => (
        <CommandItem
          key={cmd.id}
          command={cmd}
          isSelected={selectedIndex === startIndex + i}
          matchedIndices={[]}
          onClick={() => onSelect(cmd)}
        />
      ))}
    </div>
  );
}

// Main Command Palette Component
export default function CommandPalette({ isOpen, onClose }) {
  const { executeCommand, recentCommands = [], addToRecentCommands } = useIDE();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mode, setMode] = useState("commands"); // commands, files, symbols
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Get registered commands (from context or use defaults)
  const registeredCommands = DEFAULT_COMMANDS;

  // Filter and score commands
  const filteredCommands = useMemo(() => {
    if (!query) {
      // Show recent commands first, then all commands
      const recentIds = new Set(recentCommands.map((c) => c.id));
      const nonRecentCommands = registeredCommands.filter((c) => !recentIds.has(c.id));
      return {
        recent: recentCommands.slice(0, 5),
        commands: nonRecentCommands.map((cmd) => ({
          ...cmd,
          score: 0,
          matchedIndices: [],
        })),
      };
    }

    const results = registeredCommands
      .map((cmd) => {
        const labelMatch = fuzzyMatch(query, cmd.label);
        const categoryMatch = fuzzyMatch(query, cmd.category);
        const idMatch = fuzzyMatch(query, cmd.id);

        const bestMatch = [labelMatch, categoryMatch, idMatch].reduce(
          (best, curr) => (curr.score > best.score ? curr : best),
          { matched: false, score: 0, matchedIndices: [] }
        );

        return {
          ...cmd,
          ...bestMatch,
        };
      })
      .filter((cmd) => cmd.matched)
      .sort((a, b) => b.score - a.score);

    return { recent: [], commands: results };
  }, [query, registeredCommands, recentCommands]);

  // Total items for navigation
  const totalItems = filteredCommands.recent.length + filteredCommands.commands.length;

  // Get flattened list for navigation
  const flatList = useMemo(() => {
    return [...filteredCommands.recent, ...filteredCommands.commands];
  }, [filteredCommands]);

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selectedElement = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % totalItems);
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + totalItems) % totalItems);
          break;
        case "Enter":
          e.preventDefault();
          if (flatList[selectedIndex]) {
            handleSelectCommand(flatList[selectedIndex]);
          }
          break;
        case "Escape":
          e.preventDefault();
          onClose();
          break;
        case "Backspace":
          if (query === "" && mode !== "commands") {
            setMode("commands");
          }
          break;
        default:
          break;
      }
    },
    [totalItems, flatList, selectedIndex, query, mode, onClose]
  );

  // Handle command selection
  const handleSelectCommand = useCallback(
    (command) => {
      if (executeCommand) {
        executeCommand(command.id);
      }
      if (addToRecentCommands) {
        addToRecentCommands(command);
      }
      onClose();
    },
    [executeCommand, addToRecentCommands, onClose]
  );

  // Handle input change
  const handleInputChange = useCallback((e) => {
    const value = e.target.value;

    // Check for special prefixes
    if (value.startsWith(">")) {
      setMode("commands");
      setQuery(value.slice(1));
    } else if (value.startsWith("@")) {
      setMode("symbols");
      setQuery(value.slice(1));
    } else if (value.startsWith("#")) {
      setMode("symbols");
      setQuery(value.slice(1));
    } else {
      setQuery(value);
    }
  }, []);

  if (!isOpen) return null;

  // Group commands by category for display (only when not searching)
  const groupedCommands = useMemo(() => {
    if (query) {
      return null; // Don't group when searching
    }

    const groups = {};
    filteredCommands.commands.forEach((cmd) => {
      if (!groups[cmd.category]) {
        groups[cmd.category] = [];
      }
      groups[cmd.category].push(cmd);
    });
    return groups;
  }, [filteredCommands.commands, query]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Palette */}
      <div
        className="relative w-[600px] max-h-[60vh] bg-theme-bg-sidebar border border-theme-sidebar-border rounded-lg shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-2 px-3 py-2 border-b border-theme-sidebar-border">
          <MagnifyingGlass size={18} className="text-theme-text-secondary" />
          <input
            ref={inputRef}
            type="text"
            placeholder={
              mode === "files"
                ? "Search files by name..."
                : mode === "symbols"
                ? "Search symbols..."
                : "Type a command or search..."
            }
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm text-theme-text-primary placeholder-theme-text-secondary focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-theme-text-secondary hover:text-theme-text-primary"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Mode Indicator */}
        {mode !== "commands" && (
          <div className="px-3 py-1 bg-theme-bg-secondary/50 border-b border-theme-sidebar-border flex items-center gap-2">
            <span className="text-xs text-theme-text-secondary">
              {mode === "files" ? "Files" : "Symbols"} Mode
            </span>
            <button
              onClick={() => setMode("commands")}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              Switch to Commands
            </button>
          </div>
        )}

        {/* Commands List */}
        <div ref={listRef} className="flex-1 overflow-auto">
          {totalItems === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-theme-text-secondary">
              <MagnifyingGlass size={32} className="mb-2 opacity-50" />
              <p className="text-sm">No commands found</p>
              <p className="text-xs mt-1">Try a different search term</p>
            </div>
          ) : (
            <>
              {/* Recent Commands */}
              {filteredCommands.recent.length > 0 && !query && (
                <RecentCommands
                  commands={filteredCommands.recent}
                  onSelect={handleSelectCommand}
                  selectedIndex={selectedIndex}
                  startIndex={0}
                />
              )}

              {/* All Commands */}
              {query ? (
                // Flat list when searching
                filteredCommands.commands.map((cmd, i) => (
                  <CommandItem
                    key={cmd.id}
                    command={cmd}
                    isSelected={selectedIndex === filteredCommands.recent.length + i}
                    matchedIndices={cmd.matchedIndices}
                    onClick={() => handleSelectCommand(cmd)}
                    data-index={filteredCommands.recent.length + i}
                  />
                ))
              ) : (
                // Grouped by category when not searching
                groupedCommands &&
                Object.entries(groupedCommands).map(([category, commands]) => (
                  <div key={category}>
                    <CategoryHeader category={category} />
                    {commands.map((cmd) => {
                      const index =
                        filteredCommands.recent.length +
                        filteredCommands.commands.indexOf(cmd);
                      return (
                        <CommandItem
                          key={cmd.id}
                          command={cmd}
                          isSelected={selectedIndex === index}
                          matchedIndices={cmd.matchedIndices}
                          onClick={() => handleSelectCommand(cmd)}
                          data-index={index}
                        />
                      );
                    })}
                  </div>
                ))
              )}
            </>
          )}
        </div>

        {/* Footer with hints */}
        <div className="px-3 py-1.5 border-t border-theme-sidebar-border bg-theme-bg-secondary/30 flex items-center justify-between text-xs text-theme-text-secondary">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <ArrowUp size={12} />
              <ArrowDown size={12} />
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <ArrowElbowDownLeft size={12} />
              Select
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-theme-bg-secondary rounded border border-theme-sidebar-border text-[10px]">
                Esc
              </kbd>
              Close
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-theme-text-secondary/60">
              {"> Commands"} | {"@ Symbols"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
