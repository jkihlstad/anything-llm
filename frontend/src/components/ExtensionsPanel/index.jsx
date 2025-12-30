/**
 * VS Code-style Extensions Panel Component
 *
 * Features:
 * - Display list of installed extensions
 * - Extension metadata display (VS Code API style)
 * - Install/Uninstall/Enable/Disable extensions
 * - Search and filter extensions
 * - Manifest-based extension system
 *
 * @see https://code.visualstudio.com/api/references/extension-manifest
 * @see https://code.visualstudio.com/api/references/contribution-points
 */

import React, { useState, useCallback, useMemo } from "react";
import {
  MagnifyingGlass,
  Star,
  Download,
  Check,
  ArrowClockwise,
  Gear,
  Warning,
  CloudArrowDown,
  Trash,
  Play,
  Pause,
  Info,
  Code,
  Plug,
  X,
} from "@phosphor-icons/react";

/**
 * Extension manifest structure (VS Code compatible)
 */
const SAMPLE_EXTENSIONS = [
  {
    id: "anythingllm.ai-assistant",
    manifest: {
      name: "ai-assistant",
      displayName: "AI Assistant",
      version: "1.2.0",
      publisher: "AnythingLLM",
      description: "AI-powered code completion, chat assistance, and intelligent suggestions integrated with your workspace",
      categories: ["AI", "Machine Learning", "Chat"],
      keywords: ["ai", "completion", "assistant", "llm", "gpt"],
      icon: null,
      engines: { anythingllm: "^1.0.0" },
      activationEvents: ["*"],
      contributes: {
        commands: [
          { command: "ai.suggest", title: "AI: Suggest Code", category: "AI" },
          { command: "ai.explain", title: "AI: Explain Selection", category: "AI" },
          { command: "ai.refactor", title: "AI: Refactor Code", category: "AI" },
        ],
        views: {
          "activity-bar": [{ id: "ai-chat", name: "AI Chat" }],
        },
        configuration: {
          title: "AI Assistant",
          properties: {
            "ai.model": { type: "string", default: "gpt-4", description: "AI model to use" },
            "ai.temperature": { type: "number", default: 0.7, description: "Model temperature" },
          },
        },
      },
    },
    installed: true,
    enabled: true,
    rating: 4.9,
    downloads: "1.2M",
    iconEmoji: "🤖",
    builtIn: true,
  },
  {
    id: "microsoft.python",
    manifest: {
      name: "python",
      displayName: "Python",
      version: "2024.1.0",
      publisher: "Microsoft",
      description: "Python language support with IntelliSense, linting, debugging, code formatting, and more",
      categories: ["Programming Languages", "Linters", "Debuggers"],
      keywords: ["python", "intellisense", "linting", "debugging"],
      engines: { anythingllm: "^1.0.0" },
      activationEvents: ["onLanguage:python"],
      contributes: {
        commands: [
          { command: "python.runFile", title: "Python: Run File" },
          { command: "python.selectInterpreter", title: "Python: Select Interpreter" },
        ],
      },
    },
    installed: true,
    enabled: true,
    rating: 4.8,
    downloads: "92.5M",
    iconEmoji: "🐍",
    builtIn: false,
  },
  {
    id: "gitkraken.gitlens",
    manifest: {
      name: "gitlens",
      displayName: "GitLens",
      version: "14.5.0",
      publisher: "GitKraken",
      description: "Supercharge Git within VS Code - Visualize code authorship, navigate git history",
      categories: ["Source Control", "Visualization"],
      keywords: ["git", "blame", "history", "lens"],
      engines: { anythingllm: "^1.0.0" },
      activationEvents: ["onStartupFinished"],
      contributes: {
        commands: [
          { command: "gitlens.blame", title: "GitLens: Toggle File Blame" },
          { command: "gitlens.history", title: "GitLens: Show File History" },
        ],
      },
    },
    installed: true,
    enabled: true,
    rating: 4.7,
    downloads: "31.2M",
    iconEmoji: "🔍",
    builtIn: false,
  },
  {
    id: "prettier.prettier-vscode",
    manifest: {
      name: "prettier-vscode",
      displayName: "Prettier",
      version: "10.1.0",
      publisher: "Prettier",
      description: "Code formatter using Prettier - supports JavaScript, TypeScript, CSS, and more",
      categories: ["Formatters"],
      keywords: ["prettier", "formatter", "code style"],
      engines: { anythingllm: "^1.0.0" },
      activationEvents: ["onStartupFinished"],
      contributes: {
        commands: [
          { command: "prettier.format", title: "Format Document with Prettier" },
        ],
        configuration: {
          title: "Prettier",
          properties: {
            "prettier.tabWidth": { type: "number", default: 2 },
            "prettier.singleQuote": { type: "boolean", default: true },
          },
        },
      },
    },
    installed: false,
    enabled: false,
    rating: 4.6,
    downloads: "45.8M",
    iconEmoji: "✨",
    builtIn: false,
  },
  {
    id: "microsoft.eslint",
    manifest: {
      name: "eslint",
      displayName: "ESLint",
      version: "2.4.4",
      publisher: "Microsoft",
      description: "Integrates ESLint JavaScript linting into VS Code",
      categories: ["Linters", "Programming Languages"],
      keywords: ["eslint", "javascript", "linting"],
      engines: { anythingllm: "^1.0.0" },
      activationEvents: ["onLanguage:javascript", "onLanguage:typescript"],
      contributes: {
        commands: [
          { command: "eslint.executeAutofix", title: "ESLint: Fix All Auto-fixable Problems" },
        ],
      },
    },
    installed: true,
    enabled: false,
    rating: 4.5,
    downloads: "28.9M",
    iconEmoji: "📏",
    builtIn: false,
  },
  {
    id: "docker.docker",
    manifest: {
      name: "docker",
      displayName: "Docker",
      version: "1.28.0",
      publisher: "Microsoft",
      description: "Makes it easy to create, manage, and debug containerized applications",
      categories: ["Azure", "Programming Languages", "Debuggers"],
      keywords: ["docker", "container", "compose", "dockerfile"],
      engines: { anythingllm: "^1.0.0" },
      activationEvents: ["onLanguage:dockerfile"],
      contributes: {
        commands: [
          { command: "docker.build", title: "Docker: Build Image" },
          { command: "docker.run", title: "Docker: Run Container" },
        ],
      },
    },
    installed: false,
    enabled: false,
    rating: 4.7,
    downloads: "18.7M",
    iconEmoji: "🐳",
    builtIn: false,
  },
  {
    id: "anythingllm.workspace-sync",
    manifest: {
      name: "workspace-sync",
      displayName: "Workspace Sync",
      version: "1.0.0",
      publisher: "AnythingLLM",
      description: "Sync your workspaces across devices and with cloud storage",
      categories: ["Other"],
      keywords: ["sync", "cloud", "backup"],
      engines: { anythingllm: "^1.0.0" },
      activationEvents: ["onStartupFinished"],
      contributes: {
        commands: [
          { command: "sync.upload", title: "Sync: Upload Workspace" },
          { command: "sync.download", title: "Sync: Download Workspace" },
        ],
      },
    },
    installed: false,
    enabled: false,
    rating: 4.4,
    downloads: "250K",
    iconEmoji: "☁️",
    builtIn: false,
  },
];

/**
 * Star rating component
 */
function StarRating({ rating }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  return (
    <div className="flex items-center gap-0.5">
      {Array(fullStars)
        .fill(0)
        .map((_, i) => (
          <Star key={`full-${i}`} size={10} weight="fill" className="text-yellow-500" />
        ))}
      {hasHalf && (
        <Star size={10} weight="duotone" className="text-yellow-500" />
      )}
      {Array(emptyStars)
        .fill(0)
        .map((_, i) => (
          <Star key={`empty-${i}`} size={10} className="text-theme-text-secondary/30" />
        ))}
      <span className="ml-1 text-xs text-theme-text-secondary">{rating}</span>
    </div>
  );
}

/**
 * Extension detail modal
 */
function ExtensionDetailModal({ extension, onClose, onInstall, onUninstall, onToggle }) {
  const { manifest } = extension;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-theme-bg-primary rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-start gap-4 p-4 border-b border-theme-sidebar-border">
          <div className="text-4xl">{extension.iconEmoji || "📦"}</div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-theme-text-primary">
              {manifest.displayName}
            </h2>
            <p className="text-sm text-theme-text-secondary">
              {manifest.publisher} | v{manifest.version}
            </p>
            <div className="flex items-center gap-4 mt-2">
              <StarRating rating={extension.rating} />
              <span className="text-xs text-theme-text-secondary flex items-center gap-1">
                <Download size={10} />
                {extension.downloads}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          <p className="text-sm text-theme-text-primary mb-4">
            {manifest.description}
          </p>

          {/* Categories */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-theme-text-secondary uppercase mb-2">
              Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {manifest.categories?.map((cat) => (
                <span
                  key={cat}
                  className="px-2 py-0.5 text-xs bg-theme-bg-secondary rounded text-theme-text-secondary"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* Commands */}
          {manifest.contributes?.commands && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-theme-text-secondary uppercase mb-2">
                Commands
              </h3>
              <div className="bg-theme-bg-secondary rounded p-2">
                {manifest.contributes.commands.map((cmd) => (
                  <div key={cmd.command} className="flex items-center gap-2 py-1">
                    <Code size={12} className="text-theme-text-secondary" />
                    <span className="text-sm text-theme-text-primary">{cmd.title}</span>
                    <span className="text-xs text-theme-text-secondary ml-auto">
                      {cmd.command}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activation Events */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-theme-text-secondary uppercase mb-2">
              Activation
            </h3>
            <div className="flex flex-wrap gap-2">
              {manifest.activationEvents?.map((event) => (
                <span
                  key={event}
                  className="px-2 py-0.5 text-xs bg-blue-500/20 text-blue-400 rounded font-mono"
                >
                  {event}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 p-4 border-t border-theme-sidebar-border">
          {extension.installed ? (
            <>
              <button
                onClick={() => onToggle(extension.id)}
                className={`px-4 py-2 text-sm rounded transition-colors ${
                  extension.enabled
                    ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                    : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                }`}
              >
                {extension.enabled ? "Disable" : "Enable"}
              </button>
              {!extension.builtIn && (
                <button
                  onClick={() => onUninstall(extension.id)}
                  className="px-4 py-2 text-sm rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                >
                  Uninstall
                </button>
              )}
            </>
          ) : (
            <button
              onClick={() => onInstall(extension.id)}
              className="px-4 py-2 text-sm rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors"
            >
              Install
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Extension card component
 */
function ExtensionCard({ extension, onInstall, onUninstall, onToggle, onViewDetails }) {
  const { manifest } = extension;

  return (
    <div className="p-3 hover:bg-theme-bg-secondary/50 transition-colors">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className="text-2xl flex-shrink-0 cursor-pointer"
          onClick={() => onViewDetails(extension)}
        >
          {extension.iconEmoji || "📦"}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="font-medium text-sm text-theme-text-primary truncate cursor-pointer hover:underline"
              onClick={() => onViewDetails(extension)}
            >
              {manifest.displayName}
            </span>
            {extension.builtIn && (
              <span className="px-1 py-0.5 text-[10px] bg-blue-500/20 text-blue-400 rounded">
                Built-in
              </span>
            )}
            {extension.enabled && (
              <Check size={12} className="text-green-500" />
            )}
          </div>
          <div className="text-xs text-theme-text-secondary truncate">
            {manifest.publisher} | v{manifest.version}
          </div>
          <p className="text-xs text-theme-text-secondary mt-1 line-clamp-2">
            {manifest.description}
          </p>

          {/* Stats */}
          <div className="flex items-center gap-3 mt-2 text-xs text-theme-text-secondary">
            <span className="flex items-center gap-1">
              <Download size={10} />
              {extension.downloads}
            </span>
            <StarRating rating={extension.rating} />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 mt-2">
            {extension.installed ? (
              <>
                <button
                  onClick={() => onToggle(extension.id)}
                  className={`text-xs px-2 py-0.5 rounded transition-colors ${
                    extension.enabled
                      ? "bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30"
                      : "bg-green-500/20 text-green-500 hover:bg-green-500/30"
                  }`}
                >
                  {extension.enabled ? "Disable" : "Enable"}
                </button>
                {!extension.builtIn && (
                  <button
                    onClick={() => onUninstall(extension.id)}
                    className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-500 hover:bg-red-500/30 transition-colors"
                  >
                    Uninstall
                  </button>
                )}
              </>
            ) : (
              <button
                onClick={() => onInstall(extension.id)}
                className="text-xs px-2 py-0.5 rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors"
              >
                Install
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Main Extensions Panel Component
 */
export default function ExtensionsPanel() {
  const [extensions, setExtensions] = useState(SAMPLE_EXTENSIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all"); // all, installed, enabled
  const [selectedExtension, setSelectedExtension] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Filter extensions based on search and filter
  const filteredExtensions = useMemo(() => {
    return extensions.filter((ext) => {
      const manifest = ext.manifest;
      const matchesSearch =
        manifest.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        manifest.publisher.toLowerCase().includes(searchQuery.toLowerCase()) ||
        manifest.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        manifest.keywords?.some((k) =>
          k.toLowerCase().includes(searchQuery.toLowerCase())
        );

      if (filter === "installed") return matchesSearch && ext.installed;
      if (filter === "enabled") return matchesSearch && ext.enabled;
      return matchesSearch;
    });
  }, [extensions, searchQuery, filter]);

  const handleInstall = useCallback((id) => {
    setExtensions((prev) =>
      prev.map((ext) =>
        ext.id === id ? { ...ext, installed: true, enabled: true } : ext
      )
    );
  }, []);

  const handleUninstall = useCallback((id) => {
    setExtensions((prev) =>
      prev.map((ext) =>
        ext.id === id ? { ...ext, installed: false, enabled: false } : ext
      )
    );
    setSelectedExtension(null);
  }, []);

  const handleToggle = useCallback((id) => {
    setExtensions((prev) =>
      prev.map((ext) =>
        ext.id === id ? { ...ext, enabled: !ext.enabled } : ext
      )
    );
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsLoading(true);
    // In production, fetch from extension registry
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsLoading(false);
  }, []);

  // Count installed and enabled
  const installedCount = extensions.filter((e) => e.installed).length;
  const enabledCount = extensions.filter((e) => e.enabled).length;

  return (
    <div className="h-full flex flex-col bg-theme-bg-sidebar">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-theme-sidebar-border">
        <span className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider flex items-center gap-2">
          <Plug size={14} />
          Extensions
        </span>
        <button
          onClick={handleRefresh}
          className={`p-1 rounded hover:bg-theme-bg-secondary text-theme-text-secondary hover:text-theme-text-primary transition-colors ${
            isLoading ? "animate-spin" : ""
          }`}
          title="Refresh Extensions"
        >
          <ArrowClockwise size={14} />
        </button>
      </div>

      {/* Search */}
      <div className="px-4 py-2 border-b border-theme-sidebar-border">
        <div className="relative">
          <MagnifyingGlass
            size={14}
            className="absolute left-2 top-1/2 -translate-y-1/2 text-theme-text-secondary"
          />
          <input
            type="text"
            placeholder="Search extensions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-7 pr-3 py-1.5 text-sm bg-theme-bg-secondary rounded border border-theme-sidebar-border focus:border-blue-500 focus:outline-none text-theme-text-primary placeholder-theme-text-secondary"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex px-4 py-2 gap-2 border-b border-theme-sidebar-border">
        <button
          onClick={() => setFilter("all")}
          className={`text-xs px-2 py-1 rounded capitalize transition-colors ${
            filter === "all"
              ? "bg-blue-500 text-white"
              : "text-theme-text-secondary hover:bg-theme-bg-secondary"
          }`}
        >
          All ({extensions.length})
        </button>
        <button
          onClick={() => setFilter("installed")}
          className={`text-xs px-2 py-1 rounded capitalize transition-colors ${
            filter === "installed"
              ? "bg-blue-500 text-white"
              : "text-theme-text-secondary hover:bg-theme-bg-secondary"
          }`}
        >
          Installed ({installedCount})
        </button>
        <button
          onClick={() => setFilter("enabled")}
          className={`text-xs px-2 py-1 rounded capitalize transition-colors ${
            filter === "enabled"
              ? "bg-blue-500 text-white"
              : "text-theme-text-secondary hover:bg-theme-bg-secondary"
          }`}
        >
          Enabled ({enabledCount})
        </button>
      </div>

      {/* Extensions List */}
      <div className="flex-1 overflow-auto">
        {filteredExtensions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-secondary">
            <Plug size={48} className="mb-2 opacity-50" />
            <p className="text-sm">
              {searchQuery ? "No extensions found" : "No extensions available"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-theme-sidebar-border">
            {filteredExtensions.map((ext) => (
              <ExtensionCard
                key={ext.id}
                extension={ext}
                onInstall={handleInstall}
                onUninstall={handleUninstall}
                onToggle={handleToggle}
                onViewDetails={setSelectedExtension}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-theme-sidebar-border text-center">
        <span className="text-xs text-theme-text-secondary">
          {installedCount} installed, {enabledCount} enabled
        </span>
      </div>

      {/* Detail Modal */}
      {selectedExtension && (
        <ExtensionDetailModal
          extension={selectedExtension}
          onClose={() => setSelectedExtension(null)}
          onInstall={handleInstall}
          onUninstall={handleUninstall}
          onToggle={handleToggle}
        />
      )}
    </div>
  );
}
