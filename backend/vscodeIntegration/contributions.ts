/**
 * VS Code Integration Contributions
 *
 * This file defines the contribution points for the VS Code-style features
 * in AnythingLLM. It follows the VS Code Extension API patterns.
 *
 * @see https://code.visualstudio.com/api/references/contribution-points
 * @see https://code.visualstudio.com/api/references/vscode-api
 */

import { EventEmitter } from 'events';

/**
 * Command handler type
 */
type CommandHandler = (...args: any[]) => void | Promise<void>;

/**
 * View provider interface
 */
interface ViewProvider {
  id: string;
  resolveView(container: any): void;
}

/**
 * Tree data provider interface (VS Code compatible)
 */
interface TreeDataProvider<T> {
  getTreeItem(element: T): TreeItem;
  getChildren(element?: T): T[] | Promise<T[]>;
  onDidChangeTreeData?: EventEmitter;
}

/**
 * Tree item interface
 */
interface TreeItem {
  label: string;
  id?: string;
  description?: string;
  tooltip?: string;
  collapsibleState?: 'none' | 'collapsed' | 'expanded';
  iconPath?: string;
  command?: {
    command: string;
    title: string;
    arguments?: any[];
  };
}

/**
 * Configuration change event
 */
interface ConfigurationChangeEvent {
  affectsConfiguration(section: string): boolean;
}

/**
 * Command contribution point
 */
export interface CommandContribution {
  command: string;
  title: string;
  category?: string;
  icon?: string;
  enablement?: string;
}

/**
 * View contribution point
 */
export interface ViewContribution {
  id: string;
  name: string;
  contextualTitle?: string;
  icon?: string;
  visibility?: 'visible' | 'hidden' | 'collapsed';
}

/**
 * Menu contribution point
 */
export interface MenuContribution {
  command: string;
  when?: string;
  group?: string;
}

/**
 * Keybinding contribution point
 */
export interface KeybindingContribution {
  command: string;
  key: string;
  mac?: string;
  when?: string;
}

/**
 * Configuration contribution point
 */
export interface ConfigurationContribution {
  title: string;
  properties: Record<string, {
    type: string;
    default: any;
    description: string;
    enum?: any[];
    minimum?: number;
    maximum?: number;
  }>;
}

/**
 * Contributions registry - central store for all contribution points
 */
class ContributionsRegistry {
  private commands: Map<string, CommandContribution> = new Map();
  private commandHandlers: Map<string, CommandHandler> = new Map();
  private views: Map<string, ViewContribution> = new Map();
  private viewProviders: Map<string, ViewProvider> = new Map();
  private treeDataProviders: Map<string, TreeDataProvider<any>> = new Map();
  private menus: Map<string, MenuContribution[]> = new Map();
  private keybindings: KeybindingContribution[] = [];
  private configuration: ConfigurationContribution | null = null;
  private configurationValues: Map<string, any> = new Map();

  private events = new EventEmitter();

  /**
   * Register a command
   */
  registerCommand(contribution: CommandContribution, handler?: CommandHandler): void {
    this.commands.set(contribution.command, contribution);
    if (handler) {
      this.commandHandlers.set(contribution.command, handler);
    }
    this.events.emit('commandRegistered', contribution);
  }

  /**
   * Execute a command
   */
  async executeCommand(commandId: string, ...args: any[]): Promise<any> {
    const handler = this.commandHandlers.get(commandId);
    if (!handler) {
      throw new Error(`Command not found: ${commandId}`);
    }
    return await handler(...args);
  }

  /**
   * Get all registered commands
   */
  getCommands(): CommandContribution[] {
    return Array.from(this.commands.values());
  }

  /**
   * Register a view
   */
  registerView(contribution: ViewContribution): void {
    this.views.set(contribution.id, contribution);
    this.events.emit('viewRegistered', contribution);
  }

  /**
   * Register a view provider
   */
  registerViewProvider(viewId: string, provider: ViewProvider): void {
    this.viewProviders.set(viewId, provider);
  }

  /**
   * Register a tree data provider
   */
  registerTreeDataProvider<T>(viewId: string, provider: TreeDataProvider<T>): void {
    this.treeDataProviders.set(viewId, provider);
    this.events.emit('treeDataProviderRegistered', { viewId, provider });
  }

  /**
   * Get tree data provider
   */
  getTreeDataProvider<T>(viewId: string): TreeDataProvider<T> | undefined {
    return this.treeDataProviders.get(viewId);
  }

  /**
   * Get all registered views
   */
  getViews(): ViewContribution[] {
    return Array.from(this.views.values());
  }

  /**
   * Register menu items
   */
  registerMenuItems(menuId: string, items: MenuContribution[]): void {
    const existing = this.menus.get(menuId) || [];
    this.menus.set(menuId, [...existing, ...items]);
  }

  /**
   * Get menu items
   */
  getMenuItems(menuId: string): MenuContribution[] {
    return this.menus.get(menuId) || [];
  }

  /**
   * Register keybindings
   */
  registerKeybindings(bindings: KeybindingContribution[]): void {
    this.keybindings.push(...bindings);
    this.events.emit('keybindingsRegistered', bindings);
  }

  /**
   * Get all keybindings
   */
  getKeybindings(): KeybindingContribution[] {
    return [...this.keybindings];
  }

  /**
   * Register configuration
   */
  registerConfiguration(config: ConfigurationContribution): void {
    this.configuration = config;

    // Set default values
    for (const [key, prop] of Object.entries(config.properties)) {
      this.configurationValues.set(key, prop.default);
    }
  }

  /**
   * Get configuration value
   */
  getConfiguration<T>(key: string): T | undefined {
    return this.configurationValues.get(key);
  }

  /**
   * Set configuration value
   */
  setConfiguration(key: string, value: any): void {
    const oldValue = this.configurationValues.get(key);
    this.configurationValues.set(key, value);

    this.events.emit('configurationChanged', {
      key,
      oldValue,
      newValue: value,
      affectsConfiguration: (section: string) => key.startsWith(section),
    } as ConfigurationChangeEvent & { key: string; oldValue: any; newValue: any });
  }

  /**
   * Get all configuration values
   */
  getAllConfiguration(): Record<string, any> {
    return Object.fromEntries(this.configurationValues);
  }

  /**
   * Subscribe to events
   */
  on(event: string, listener: (...args: any[]) => void): void {
    this.events.on(event, listener);
  }

  /**
   * Unsubscribe from events
   */
  off(event: string, listener: (...args: any[]) => void): void {
    this.events.off(event, listener);
  }
}

/**
 * Global contributions registry instance
 */
export const contributions = new ContributionsRegistry();

/**
 * Initialize all contribution points from manifest
 */
export async function initializeContributions(): Promise<void> {
  // Register IDE commands
  const ideCommands: CommandContribution[] = [
    { command: 'ide.openFile', title: 'Open File', category: 'File', icon: '$(file)' },
    { command: 'ide.newFile', title: 'New File', category: 'File', icon: '$(new-file)' },
    { command: 'ide.newFolder', title: 'New Folder', category: 'File', icon: '$(new-folder)' },
    { command: 'ide.saveFile', title: 'Save File', category: 'File', icon: '$(save)' },
    { command: 'ide.deleteFile', title: 'Delete File', category: 'File', icon: '$(trash)' },
    { command: 'ide.renameFile', title: 'Rename File', category: 'File', icon: '$(edit)' },
    { command: 'ide.refreshExplorer', title: 'Refresh Explorer', category: 'Explorer', icon: '$(refresh)' },
  ];

  const terminalCommands: CommandContribution[] = [
    { command: 'terminal.new', title: 'New Terminal', category: 'Terminal', icon: '$(add)' },
    { command: 'terminal.clear', title: 'Clear Terminal', category: 'Terminal', icon: '$(clear-all)' },
    { command: 'terminal.kill', title: 'Kill Terminal', category: 'Terminal', icon: '$(trash)' },
    { command: 'terminal.toggle', title: 'Toggle Terminal', category: 'Terminal', icon: '$(terminal)' },
    { command: 'terminal.sendToAI', title: 'Send to AI', category: 'Terminal', icon: '$(robot)' },
  ];

  const extensionCommands: CommandContribution[] = [
    { command: 'extensions.install', title: 'Install Extension', category: 'Extensions', icon: '$(cloud-download)' },
    { command: 'extensions.uninstall', title: 'Uninstall Extension', category: 'Extensions', icon: '$(trash)' },
    { command: 'extensions.enable', title: 'Enable Extension', category: 'Extensions', icon: '$(check)' },
    { command: 'extensions.disable', title: 'Disable Extension', category: 'Extensions', icon: '$(x)' },
  ];

  const aiCommands: CommandContribution[] = [
    { command: 'ai.suggest', title: 'AI: Suggest Code', category: 'AI', icon: '$(lightbulb)' },
    { command: 'ai.explain', title: 'AI: Explain Selection', category: 'AI', icon: '$(comment)' },
    { command: 'ai.refactor', title: 'AI: Refactor Code', category: 'AI', icon: '$(wand)' },
  ];

  // Register all commands
  [...ideCommands, ...terminalCommands, ...extensionCommands, ...aiCommands].forEach(cmd => {
    contributions.registerCommand(cmd);
  });

  // Register views
  const views: ViewContribution[] = [
    { id: 'fileExplorer', name: 'Files', contextualTitle: 'Workspace Files' },
    { id: 'openEditors', name: 'Open Editors', contextualTitle: 'Currently Open Files' },
    { id: 'installedExtensions', name: 'Installed', contextualTitle: 'Installed Extensions' },
    { id: 'recommendedExtensions', name: 'Recommended', contextualTitle: 'Recommended Extensions' },
  ];

  views.forEach(view => {
    contributions.registerView(view);
  });

  // Register keybindings
  const keybindings: KeybindingContribution[] = [
    { command: 'ide.newFile', key: 'ctrl+n', mac: 'cmd+n' },
    { command: 'ide.saveFile', key: 'ctrl+s', mac: 'cmd+s' },
    { command: 'ide.openFile', key: 'ctrl+p', mac: 'cmd+p' },
    { command: 'terminal.toggle', key: 'ctrl+`', mac: 'cmd+`' },
    { command: 'terminal.new', key: 'ctrl+shift+`', mac: 'cmd+shift+`' },
    { command: 'ide.refreshExplorer', key: 'ctrl+shift+e', mac: 'cmd+shift+e' },
    { command: 'extensions.show', key: 'ctrl+shift+x', mac: 'cmd+shift+x' },
    { command: 'ai.suggest', key: 'ctrl+space', mac: 'cmd+space' },
  ];

  contributions.registerKeybindings(keybindings);

  // Register menu items
  contributions.registerMenuItems('explorer/context', [
    { command: 'ide.newFile', group: '1_modification@1' },
    { command: 'ide.newFolder', group: '1_modification@2' },
    { command: 'ide.renameFile', group: '1_modification@3' },
    { command: 'ide.deleteFile', group: '1_modification@4' },
  ]);

  contributions.registerMenuItems('editor/context', [
    { command: 'ai.suggest', group: 'ai@1' },
    { command: 'ai.explain', group: 'ai@2' },
    { command: 'ai.refactor', group: 'ai@3' },
  ]);

  contributions.registerMenuItems('terminal/context', [
    { command: 'terminal.sendToAI', group: 'ai@1' },
    { command: 'terminal.clear', group: '2_clear@1' },
  ]);

  // Register configuration
  contributions.registerConfiguration({
    title: 'AnythingLLM IDE',
    properties: {
      'ide.explorer.showHiddenFiles': {
        type: 'boolean',
        default: false,
        description: 'Show hidden files in the explorer',
      },
      'ide.explorer.autoRefresh': {
        type: 'boolean',
        default: true,
        description: 'Automatically refresh the explorer when files change',
      },
      'ide.terminal.defaultShell': {
        type: 'string',
        default: '',
        description: 'Default shell for new terminals (empty = system default)',
      },
      'ide.terminal.fontSize': {
        type: 'number',
        default: 13,
        description: 'Terminal font size in pixels',
        minimum: 8,
        maximum: 32,
      },
      'ide.terminal.scrollback': {
        type: 'number',
        default: 1000,
        description: 'Number of lines to keep in terminal scrollback',
        minimum: 100,
        maximum: 100000,
      },
      'ide.editor.fontSize': {
        type: 'number',
        default: 14,
        description: 'Editor font size in pixels',
        minimum: 8,
        maximum: 32,
      },
      'ide.editor.tabSize': {
        type: 'number',
        default: 2,
        description: 'Number of spaces per tab',
        minimum: 1,
        maximum: 8,
      },
      'ide.editor.wordWrap': {
        type: 'boolean',
        default: false,
        description: 'Enable word wrap in the editor',
      },
      'ide.ai.enabled': {
        type: 'boolean',
        default: true,
        description: 'Enable AI integration features',
      },
      'ide.ai.contextFromTerminal': {
        type: 'boolean',
        default: true,
        description: 'Include terminal output in AI context',
      },
      'ide.ai.contextFromOpenFiles': {
        type: 'boolean',
        default: true,
        description: 'Include open file contents in AI context',
      },
    },
  });

  console.log('VS Code integration contributions initialized');
}

/**
 * Register command handler
 */
export function registerCommandHandler(commandId: string, handler: CommandHandler): void {
  const command = contributions.getCommands().find(c => c.command === commandId);
  if (command) {
    contributions.registerCommand(command, handler);
  }
}

/**
 * Create context for evaluating "when" clauses
 */
export function createWhenContext(state: Record<string, any>): (whenClause: string) => boolean {
  return (whenClause: string): boolean => {
    if (!whenClause) return true;

    // Simple when clause evaluation
    // Supports: key, !key, key == value, key != value
    const parts = whenClause.split(/\s*&&\s*/);

    return parts.every(part => {
      part = part.trim();

      if (part.startsWith('!')) {
        const key = part.slice(1);
        return !state[key];
      }

      if (part.includes('==')) {
        const [key, value] = part.split('==').map(s => s.trim());
        return String(state[key]) === value;
      }

      if (part.includes('!=')) {
        const [key, value] = part.split('!=').map(s => s.trim());
        return String(state[key]) !== value;
      }

      return Boolean(state[part]);
    });
  };
}

/**
 * Export types and utilities
 */
export type {
  CommandHandler,
  ViewProvider,
  TreeDataProvider,
  TreeItem,
  ConfigurationChangeEvent,
};

export default contributions;
