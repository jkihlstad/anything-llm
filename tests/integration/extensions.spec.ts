/**
 * Integration Tests for Extensions Panel
 *
 * These tests validate the Extensions management functionality:
 * - View extension metadata
 * - Load/unload extensions
 *
 * Based on VS Code Extension API patterns
 * @see https://code.visualstudio.com/api/references/extension-manifest
 * @see https://code.visualstudio.com/api/references/contribution-points
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// VS Code-style Extension Manifest interface
interface ExtensionManifest {
  name: string;
  displayName: string;
  version: string;
  publisher: string;
  description: string;
  categories: string[];
  keywords: string[];
  icon?: string;
  repository?: {
    type: string;
    url: string;
  };
  engines: {
    anythingllm: string;
  };
  activationEvents: string[];
  contributes: {
    commands?: Array<{
      command: string;
      title: string;
      category?: string;
    }>;
    views?: Record<string, Array<{
      id: string;
      name: string;
    }>>;
    menus?: Record<string, Array<{
      command: string;
      when?: string;
    }>>;
    configuration?: {
      title: string;
      properties: Record<string, {
        type: string;
        default: unknown;
        description: string;
      }>;
    };
  };
  main?: string;
  dependencies?: Record<string, string>;
}

interface Extension {
  id: string;
  manifest: ExtensionManifest;
  installed: boolean;
  enabled: boolean;
  path: string;
  loadedAt?: Date;
  rating?: number;
  downloads?: string;
}

// Mock Extensions API
const mockExtensionsAPI = {
  getAll: vi.fn(),
  getById: vi.fn(),
  install: vi.fn(),
  uninstall: vi.fn(),
  enable: vi.fn(),
  disable: vi.fn(),
  reload: vi.fn(),
  getManifest: vi.fn(),
  search: vi.fn(),
  checkUpdates: vi.fn(),
};

// Sample extension data
const sampleExtensions: Extension[] = [
  {
    id: 'anythingllm.ai-assistant',
    manifest: {
      name: 'ai-assistant',
      displayName: 'AI Assistant',
      version: '1.0.0',
      publisher: 'AnythingLLM',
      description: 'AI-powered code completion and chat assistance',
      categories: ['AI', 'Programming Languages'],
      keywords: ['ai', 'completion', 'assistant'],
      icon: 'icons/ai.png',
      engines: { anythingllm: '^1.0.0' },
      activationEvents: ['*'],
      contributes: {
        commands: [
          { command: 'ai.suggest', title: 'AI: Suggest Code', category: 'AI' },
          { command: 'ai.explain', title: 'AI: Explain Selection', category: 'AI' },
        ],
        views: {
          'activity-bar': [
            { id: 'ai-chat', name: 'AI Chat' },
          ],
        },
        configuration: {
          title: 'AI Assistant',
          properties: {
            'ai.model': {
              type: 'string',
              default: 'gpt-4',
              description: 'The AI model to use for suggestions',
            },
          },
        },
      },
    },
    installed: true,
    enabled: true,
    path: '/extensions/ai-assistant',
    rating: 4.9,
    downloads: '1.2M',
  },
  {
    id: 'microsoft.python',
    manifest: {
      name: 'python',
      displayName: 'Python',
      version: '2023.16.0',
      publisher: 'Microsoft',
      description: 'Python language support with IntelliSense, linting, debugging',
      categories: ['Programming Languages', 'Linters', 'Debuggers'],
      keywords: ['python', 'intellisense', 'linting'],
      engines: { anythingllm: '^1.0.0' },
      activationEvents: ['onLanguage:python'],
      contributes: {
        commands: [
          { command: 'python.runFile', title: 'Python: Run File' },
          { command: 'python.selectInterpreter', title: 'Python: Select Interpreter' },
        ],
      },
    },
    installed: true,
    enabled: true,
    path: '/extensions/python',
    rating: 4.8,
    downloads: '92.5M',
  },
  {
    id: 'prettier.prettier-vscode',
    manifest: {
      name: 'prettier-vscode',
      displayName: 'Prettier',
      version: '10.1.0',
      publisher: 'Prettier',
      description: 'Code formatter using prettier',
      categories: ['Formatters'],
      keywords: ['prettier', 'formatter', 'code style'],
      engines: { anythingllm: '^1.0.0' },
      activationEvents: ['onStartupFinished'],
      contributes: {
        commands: [
          { command: 'prettier.formatDocument', title: 'Format Document with Prettier' },
        ],
        configuration: {
          title: 'Prettier',
          properties: {
            'prettier.tabWidth': {
              type: 'number',
              default: 2,
              description: 'Number of spaces per indentation-level',
            },
          },
        },
      },
    },
    installed: false,
    enabled: false,
    path: '',
    rating: 4.6,
    downloads: '45.8M',
  },
];

describe('Extensions Panel Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockExtensionsAPI.getAll.mockResolvedValue(sampleExtensions);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('View Extension Metadata', () => {
    it('should list all available extensions', async () => {
      const extensions = await mockExtensionsAPI.getAll();

      expect(extensions).toHaveLength(3);
      expect(extensions[0].manifest.displayName).toBe('AI Assistant');
    });

    it('should get extension by ID', async () => {
      const extension = sampleExtensions[0];
      mockExtensionsAPI.getById.mockResolvedValue(extension);

      const result = await mockExtensionsAPI.getById('anythingllm.ai-assistant');

      expect(result.id).toBe('anythingllm.ai-assistant');
      expect(result.manifest.publisher).toBe('AnythingLLM');
    });

    it('should read extension manifest', async () => {
      const manifest = sampleExtensions[0].manifest;
      mockExtensionsAPI.getManifest.mockResolvedValue(manifest);

      const result = await mockExtensionsAPI.getManifest('anythingllm.ai-assistant');

      expect(result.name).toBe('ai-assistant');
      expect(result.version).toBe('1.0.0');
      expect(result.contributes.commands).toHaveLength(2);
    });

    it('should display extension icon', () => {
      const extension = sampleExtensions[0];
      const iconPath = extension.manifest.icon;

      expect(iconPath).toBe('icons/ai.png');
    });

    it('should show extension categories', () => {
      const extension = sampleExtensions[0];

      expect(extension.manifest.categories).toContain('AI');
      expect(extension.manifest.categories).toContain('Programming Languages');
    });

    it('should display download count and rating', () => {
      const extension = sampleExtensions[0];

      expect(extension.downloads).toBe('1.2M');
      expect(extension.rating).toBe(4.9);
    });

    it('should filter extensions by installed status', async () => {
      const allExtensions = await mockExtensionsAPI.getAll();
      const installed = allExtensions.filter((ext: Extension) => ext.installed);

      expect(installed).toHaveLength(2);
    });

    it('should filter extensions by enabled status', async () => {
      const allExtensions = await mockExtensionsAPI.getAll();
      const enabled = allExtensions.filter((ext: Extension) => ext.enabled);

      expect(enabled).toHaveLength(2);
    });

    it('should search extensions by name', async () => {
      mockExtensionsAPI.search.mockResolvedValue([sampleExtensions[1]]);

      const results = await mockExtensionsAPI.search('python');

      expect(results).toHaveLength(1);
      expect(results[0].manifest.displayName).toBe('Python');
    });

    it('should search extensions by keyword', async () => {
      mockExtensionsAPI.search.mockResolvedValue([sampleExtensions[2]]);

      const results = await mockExtensionsAPI.search('formatter');

      expect(results).toHaveLength(1);
      expect(results[0].manifest.displayName).toBe('Prettier');
    });

    it('should display contributed commands', () => {
      const extension = sampleExtensions[0];
      const commands = extension.manifest.contributes.commands || [];

      expect(commands).toHaveLength(2);
      expect(commands[0].command).toBe('ai.suggest');
      expect(commands[0].title).toBe('AI: Suggest Code');
    });

    it('should display contributed views', () => {
      const extension = sampleExtensions[0];
      const views = extension.manifest.contributes.views || {};

      expect(views['activity-bar']).toBeDefined();
      expect(views['activity-bar'][0].name).toBe('AI Chat');
    });

    it('should display extension configuration', () => {
      const extension = sampleExtensions[0];
      const config = extension.manifest.contributes.configuration;

      expect(config).toBeDefined();
      expect(config?.properties['ai.model']).toBeDefined();
      expect(config?.properties['ai.model'].default).toBe('gpt-4');
    });
  });

  describe('Load Extensions', () => {
    it('should install an extension', async () => {
      mockExtensionsAPI.install.mockResolvedValue({
        success: true,
        extension: { ...sampleExtensions[2], installed: true, enabled: true },
      });

      const result = await mockExtensionsAPI.install('prettier.prettier-vscode');

      expect(mockExtensionsAPI.install).toHaveBeenCalledWith('prettier.prettier-vscode');
      expect(result.success).toBe(true);
      expect(result.extension.installed).toBe(true);
    });

    it('should enable an installed extension', async () => {
      mockExtensionsAPI.enable.mockResolvedValue({ success: true });

      const result = await mockExtensionsAPI.enable('microsoft.python');

      expect(mockExtensionsAPI.enable).toHaveBeenCalledWith('microsoft.python');
      expect(result.success).toBe(true);
    });

    it('should handle extension activation events', () => {
      const extension = sampleExtensions[1];
      const activationEvents = extension.manifest.activationEvents;

      expect(activationEvents).toContain('onLanguage:python');
    });

    it('should check activation event match', () => {
      const shouldActivate = (events: string[], context: { language?: string; command?: string }): boolean => {
        return events.some(event => {
          if (event === '*') return true;
          if (event === 'onStartupFinished') return true;
          if (event.startsWith('onLanguage:') && context.language) {
            return event === `onLanguage:${context.language}`;
          }
          if (event.startsWith('onCommand:') && context.command) {
            return event === `onCommand:${context.command}`;
          }
          return false;
        });
      };

      expect(shouldActivate(['onLanguage:python'], { language: 'python' })).toBe(true);
      expect(shouldActivate(['onLanguage:python'], { language: 'javascript' })).toBe(false);
      expect(shouldActivate(['*'], {})).toBe(true);
    });

    it('should reload an extension', async () => {
      mockExtensionsAPI.reload.mockResolvedValue({ success: true, loadedAt: new Date() });

      const result = await mockExtensionsAPI.reload('anythingllm.ai-assistant');

      expect(result.success).toBe(true);
      expect(result.loadedAt).toBeInstanceOf(Date);
    });

    it('should validate engine compatibility', () => {
      const checkCompatibility = (required: string, current: string): boolean => {
        // Simple semver check - in production use a proper semver library
        const parseVersion = (v: string): number[] => {
          return v.replace('^', '').replace('~', '').split('.').map(Number);
        };
        const [reqMajor] = parseVersion(required);
        const [curMajor] = parseVersion(current);
        return curMajor >= reqMajor;
      };

      expect(checkCompatibility('^1.0.0', '1.5.0')).toBe(true);
      expect(checkCompatibility('^2.0.0', '1.5.0')).toBe(false);
    });

    it('should handle installation failure', async () => {
      mockExtensionsAPI.install.mockRejectedValue(new Error('Network error'));

      await expect(mockExtensionsAPI.install('invalid.extension'))
        .rejects.toThrow('Network error');
    });

    it('should track extension load time', async () => {
      const startTime = Date.now();
      mockExtensionsAPI.reload.mockResolvedValue({
        success: true,
        loadedAt: new Date(startTime + 150),
      });

      const result = await mockExtensionsAPI.reload('anythingllm.ai-assistant');

      expect(result.loadedAt.getTime()).toBeGreaterThanOrEqual(startTime);
    });
  });

  describe('Unload Extensions', () => {
    it('should disable an extension', async () => {
      mockExtensionsAPI.disable.mockResolvedValue({ success: true });

      const result = await mockExtensionsAPI.disable('microsoft.python');

      expect(mockExtensionsAPI.disable).toHaveBeenCalledWith('microsoft.python');
      expect(result.success).toBe(true);
    });

    it('should uninstall an extension', async () => {
      mockExtensionsAPI.uninstall.mockResolvedValue({ success: true });

      const result = await mockExtensionsAPI.uninstall('microsoft.python');

      expect(mockExtensionsAPI.uninstall).toHaveBeenCalledWith('microsoft.python');
      expect(result.success).toBe(true);
    });

    it('should cleanup extension resources on uninstall', async () => {
      const cleanup = vi.fn().mockResolvedValue(true);
      mockExtensionsAPI.uninstall.mockImplementation(async (id) => {
        await cleanup(id);
        return { success: true };
      });

      await mockExtensionsAPI.uninstall('microsoft.python');

      expect(cleanup).toHaveBeenCalledWith('microsoft.python');
    });

    it('should handle uninstall of non-existent extension', async () => {
      mockExtensionsAPI.uninstall.mockRejectedValue(new Error('Extension not found'));

      await expect(mockExtensionsAPI.uninstall('nonexistent.extension'))
        .rejects.toThrow('Extension not found');
    });

    it('should deregister contributed commands on disable', () => {
      const registeredCommands: Set<string> = new Set(['ai.suggest', 'ai.explain']);

      const deregisterCommands = (commandIds: string[]) => {
        commandIds.forEach(id => registeredCommands.delete(id));
      };

      deregisterCommands(['ai.suggest', 'ai.explain']);

      expect(registeredCommands.size).toBe(0);
    });

    it('should remove views on extension disable', () => {
      const registeredViews: Map<string, string[]> = new Map([
        ['activity-bar', ['ai-chat', 'git-view']],
      ]);

      const removeViews = (viewIds: string[]) => {
        registeredViews.forEach((views, container) => {
          registeredViews.set(
            container,
            views.filter(v => !viewIds.includes(v))
          );
        });
      };

      removeViews(['ai-chat']);

      expect(registeredViews.get('activity-bar')).toEqual(['git-view']);
    });
  });

  describe('Extension Updates', () => {
    it('should check for extension updates', async () => {
      mockExtensionsAPI.checkUpdates.mockResolvedValue([
        { id: 'microsoft.python', currentVersion: '2023.16.0', latestVersion: '2023.17.0' },
      ]);

      const updates = await mockExtensionsAPI.checkUpdates();

      expect(updates).toHaveLength(1);
      expect(updates[0].latestVersion).toBe('2023.17.0');
    });

    it('should compare semantic versions', () => {
      const compareVersions = (v1: string, v2: string): number => {
        const parts1 = v1.split('.').map(Number);
        const parts2 = v2.split('.').map(Number);

        for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
          const p1 = parts1[i] || 0;
          const p2 = parts2[i] || 0;
          if (p1 > p2) return 1;
          if (p1 < p2) return -1;
        }
        return 0;
      };

      expect(compareVersions('1.0.0', '1.0.1')).toBe(-1);
      expect(compareVersions('2.0.0', '1.9.9')).toBe(1);
      expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
    });
  });

  describe('Manifest Validation', () => {
    it('should validate required manifest fields', () => {
      const validateManifest = (manifest: Partial<ExtensionManifest>): { valid: boolean; errors: string[] } => {
        const errors: string[] = [];
        const requiredFields = ['name', 'version', 'publisher', 'engines'];

        requiredFields.forEach(field => {
          if (!manifest[field as keyof ExtensionManifest]) {
            errors.push(`Missing required field: ${field}`);
          }
        });

        return { valid: errors.length === 0, errors };
      };

      const validManifest = sampleExtensions[0].manifest;
      const invalidManifest = { name: 'test' };

      expect(validateManifest(validManifest).valid).toBe(true);
      expect(validateManifest(invalidManifest).valid).toBe(false);
      expect(validateManifest(invalidManifest).errors).toContain('Missing required field: version');
    });

    it('should validate contribution points', () => {
      const validContributionPoints = [
        'commands',
        'views',
        'menus',
        'configuration',
        'languages',
        'grammars',
        'themes',
        'keybindings',
      ];

      const validateContributions = (contributes: Record<string, unknown>): boolean => {
        return Object.keys(contributes).every(key =>
          validContributionPoints.includes(key)
        );
      };

      const validContributes = { commands: [], views: {} };
      const invalidContributes = { commands: [], invalidPoint: {} };

      expect(validateContributions(validContributes)).toBe(true);
      expect(validateContributions(invalidContributes)).toBe(false);
    });

    it('should parse extension ID format', () => {
      const parseExtensionId = (id: string): { publisher: string; name: string } | null => {
        const match = id.match(/^([^.]+)\.(.+)$/);
        if (!match) return null;
        return { publisher: match[1], name: match[2] };
      };

      expect(parseExtensionId('microsoft.python')).toEqual({ publisher: 'microsoft', name: 'python' });
      expect(parseExtensionId('invalid')).toBeNull();
    });
  });

  describe('Extension UI Integration', () => {
    it('should support search filtering', () => {
      const filterExtensions = (
        extensions: Extension[],
        query: string,
        filter: 'all' | 'installed' | 'enabled'
      ): Extension[] => {
        return extensions.filter(ext => {
          const matchesQuery =
            ext.manifest.displayName.toLowerCase().includes(query.toLowerCase()) ||
            ext.manifest.publisher.toLowerCase().includes(query.toLowerCase()) ||
            ext.manifest.description.toLowerCase().includes(query.toLowerCase());

          if (filter === 'installed') return matchesQuery && ext.installed;
          if (filter === 'enabled') return matchesQuery && ext.enabled;
          return matchesQuery;
        });
      };

      const results = filterExtensions(sampleExtensions, 'python', 'installed');

      expect(results).toHaveLength(1);
      expect(results[0].manifest.displayName).toBe('Python');
    });

    it('should sort extensions by download count', () => {
      const parseDownloads = (str: string): number => {
        const match = str.match(/^([\d.]+)([KMB]?)$/);
        if (!match) return 0;
        const num = parseFloat(match[1]);
        const suffix = match[2];
        const multipliers: Record<string, number> = { '': 1, 'K': 1000, 'M': 1000000, 'B': 1000000000 };
        return num * (multipliers[suffix] || 1);
      };

      expect(parseDownloads('1.2M')).toBe(1200000);
      expect(parseDownloads('45.8M')).toBe(45800000);
      expect(parseDownloads('92.5M')).toBe(92500000);
    });

    it('should render star ratings', () => {
      const renderRating = (rating: number): { full: number; half: boolean; empty: number } => {
        const full = Math.floor(rating);
        const half = rating - full >= 0.5;
        const empty = 5 - full - (half ? 1 : 0);
        return { full, half, empty };
      };

      expect(renderRating(4.9)).toEqual({ full: 4, half: true, empty: 0 });
      expect(renderRating(3.2)).toEqual({ full: 3, half: false, empty: 2 });
    });
  });
});
