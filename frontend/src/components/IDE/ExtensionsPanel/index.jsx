import React, { useState } from "react";
import {
  MagnifyingGlass,
  Star,
  Download,
  Check,
  ArrowClockwise,
} from "@phosphor-icons/react";

// Sample extensions data
const EXTENSIONS = [
  {
    id: "1",
    name: "Python",
    publisher: "Microsoft",
    description: "Python language support with IntelliSense, linting, debugging, and more",
    icon: "🐍",
    installed: true,
    enabled: true,
    downloads: "92.5M",
    rating: 4.8,
  },
  {
    id: "2",
    name: "GitLens",
    publisher: "GitKraken",
    description: "Supercharge Git within VS Code — Visualize code authorship",
    icon: "🔍",
    installed: true,
    enabled: true,
    downloads: "31.2M",
    rating: 4.7,
  },
  {
    id: "3",
    name: "Prettier",
    publisher: "Prettier",
    description: "Code formatter using prettier",
    icon: "✨",
    installed: false,
    enabled: false,
    downloads: "45.8M",
    rating: 4.6,
  },
  {
    id: "4",
    name: "ESLint",
    publisher: "Microsoft",
    description: "Integrates ESLint JavaScript into VS Code",
    icon: "📏",
    installed: true,
    enabled: false,
    downloads: "28.9M",
    rating: 4.5,
  },
  {
    id: "5",
    name: "AI Assistant",
    publisher: "AnythingLLM",
    description: "AI-powered code completion and chat assistance",
    icon: "🤖",
    installed: true,
    enabled: true,
    downloads: "1.2M",
    rating: 4.9,
  },
  {
    id: "6",
    name: "Docker",
    publisher: "Microsoft",
    description: "Makes it easy to create, manage, and debug containerized applications",
    icon: "🐳",
    installed: false,
    enabled: false,
    downloads: "18.7M",
    rating: 4.7,
  },
];

export default function ExtensionsPanel() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all"); // all, installed, enabled
  const [extensions, setExtensions] = useState(EXTENSIONS);

  const filteredExtensions = extensions.filter((ext) => {
    const matchesSearch =
      ext.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ext.publisher.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ext.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (filter === "installed") return matchesSearch && ext.installed;
    if (filter === "enabled") return matchesSearch && ext.enabled;
    return matchesSearch;
  });

  const handleInstall = (id) => {
    setExtensions((prev) =>
      prev.map((ext) =>
        ext.id === id ? { ...ext, installed: true, enabled: true } : ext
      )
    );
  };

  const handleToggleEnable = (id) => {
    setExtensions((prev) =>
      prev.map((ext) =>
        ext.id === id ? { ...ext, enabled: !ext.enabled } : ext
      )
    );
  };

  const handleUninstall = (id) => {
    setExtensions((prev) =>
      prev.map((ext) =>
        ext.id === id ? { ...ext, installed: false, enabled: false } : ext
      )
    );
  };

  return (
    <div className="h-full flex flex-col bg-theme-bg-sidebar">
      {/* Header */}
      <div className="px-4 py-2 border-b border-theme-sidebar-border">
        <span className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider">
          Extensions
        </span>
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
        {["all", "installed", "enabled"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-2 py-1 rounded capitalize transition-colors ${
              filter === f
                ? "bg-blue-500 text-white"
                : "text-theme-text-secondary hover:bg-theme-bg-secondary"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Extensions List */}
      <div className="flex-1 overflow-auto">
        {filteredExtensions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-secondary">
            <p className="text-sm">No extensions found</p>
          </div>
        ) : (
          <div className="divide-y divide-theme-sidebar-border">
            {filteredExtensions.map((ext) => (
              <div
                key={ext.id}
                className="p-3 hover:bg-theme-bg-secondary/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className="text-2xl flex-shrink-0">{ext.icon}</div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-theme-text-primary truncate">
                        {ext.name}
                      </span>
                      {ext.enabled && (
                        <Check size={12} className="text-green-500" />
                      )}
                    </div>
                    <div className="text-xs text-theme-text-secondary truncate">
                      {ext.publisher}
                    </div>
                    <p className="text-xs text-theme-text-secondary mt-1 line-clamp-2">
                      {ext.description}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center gap-3 mt-2 text-xs text-theme-text-secondary">
                      <span className="flex items-center gap-1">
                        <Download size={10} />
                        {ext.downloads}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star size={10} weight="fill" className="text-yellow-500" />
                        {ext.rating}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-2">
                      {ext.installed ? (
                        <>
                          <button
                            onClick={() => handleToggleEnable(ext.id)}
                            className={`text-xs px-2 py-0.5 rounded transition-colors ${
                              ext.enabled
                                ? "bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30"
                                : "bg-green-500/20 text-green-500 hover:bg-green-500/30"
                            }`}
                          >
                            {ext.enabled ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => handleUninstall(ext.id)}
                            className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-500 hover:bg-red-500/30 transition-colors"
                          >
                            Uninstall
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleInstall(ext.id)}
                          className="text-xs px-2 py-0.5 rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                        >
                          Install
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-theme-sidebar-border text-center">
        <button className="text-xs text-blue-400 hover:text-blue-300 flex items-center justify-center gap-1 w-full">
          <ArrowClockwise size={12} />
          Refresh Extensions
        </button>
      </div>
    </div>
  );
}
