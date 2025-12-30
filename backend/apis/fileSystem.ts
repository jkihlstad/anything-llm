/**
 * Abstract File System API
 *
 * Provides a unified interface for file system operations
 * similar to VS Code's FileSystem API
 *
 * @see https://code.visualstudio.com/api/references/vscode-api#FileSystem
 */

import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

// Promisified fs functions
const readdir = promisify(fs.readdir);
const readFile = promisify(fs.readFile);
const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);
const rename = promisify(fs.rename);
const unlink = promisify(fs.unlink);
const rmdir = promisify(fs.rmdir);
const stat = promisify(fs.stat);
const access = promisify(fs.access);

/**
 * File types enum (VS Code compatible)
 */
export enum FileType {
  Unknown = 0,
  File = 1,
  Directory = 2,
  SymbolicLink = 64,
}

/**
 * File stat interface
 */
export interface FileStat {
  type: FileType;
  ctime: number;
  mtime: number;
  size: number;
}

/**
 * Directory entry interface
 */
export interface DirectoryEntry {
  name: string;
  type: FileType;
}

/**
 * File node interface for tree structure
 */
export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  children?: FileNode[];
  content?: string;
}

/**
 * File System API options
 */
export interface FileSystemOptions {
  basePath: string;
  allowedExtensions?: string[];
  maxFileSize?: number;
  maxDepth?: number;
}

/**
 * Abstract File System API class
 */
export class FileSystemAPI {
  private basePath: string;
  private allowedExtensions: string[];
  private maxFileSize: number;
  private maxDepth: number;

  constructor(options: FileSystemOptions) {
    this.basePath = options.basePath;
    this.allowedExtensions = options.allowedExtensions || [];
    this.maxFileSize = options.maxFileSize || 10 * 1024 * 1024; // 10MB default
    this.maxDepth = options.maxDepth || 10;
  }

  /**
   * Normalize and validate path
   */
  private normalizePath(filePath: string): string {
    const normalized = path.normalize(filePath);
    const resolved = path.resolve(this.basePath, normalized);

    // Security check: ensure path is within base path
    if (!resolved.startsWith(this.basePath)) {
      throw new Error('Path traversal not allowed');
    }

    return resolved;
  }

  /**
   * Generate unique ID for file node
   */
  private generateId(filePath: string): string {
    return Buffer.from(filePath).toString('base64').replace(/[/+=]/g, '_');
  }

  /**
   * Check if file exists
   */
  async exists(filePath: string): Promise<boolean> {
    try {
      const normalized = this.normalizePath(filePath);
      await access(normalized, fs.constants.F_OK);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get file/directory statistics
   */
  async stat(filePath: string): Promise<FileStat> {
    const normalized = this.normalizePath(filePath);
    const stats = await stat(normalized);

    let type = FileType.Unknown;
    if (stats.isFile()) type = FileType.File;
    else if (stats.isDirectory()) type = FileType.Directory;
    else if (stats.isSymbolicLink()) type = FileType.SymbolicLink;

    return {
      type,
      ctime: stats.ctimeMs,
      mtime: stats.mtimeMs,
      size: stats.size,
    };
  }

  /**
   * Read directory contents
   */
  async readDirectory(dirPath: string): Promise<DirectoryEntry[]> {
    const normalized = this.normalizePath(dirPath);
    const entries = await readdir(normalized, { withFileTypes: true });

    return entries.map((entry) => ({
      name: entry.name,
      type: entry.isDirectory()
        ? FileType.Directory
        : entry.isFile()
        ? FileType.File
        : entry.isSymbolicLink()
        ? FileType.SymbolicLink
        : FileType.Unknown,
    }));
  }

  /**
   * Read file contents
   */
  async readFile(filePath: string): Promise<string> {
    const normalized = this.normalizePath(filePath);
    const stats = await stat(normalized);

    if (stats.size > this.maxFileSize) {
      throw new Error(`File too large: ${stats.size} bytes (max: ${this.maxFileSize})`);
    }

    const content = await readFile(normalized, 'utf-8');
    return content;
  }

  /**
   * Read file as binary
   */
  async readFileBuffer(filePath: string): Promise<Buffer> {
    const normalized = this.normalizePath(filePath);
    const stats = await stat(normalized);

    if (stats.size > this.maxFileSize) {
      throw new Error(`File too large: ${stats.size} bytes (max: ${this.maxFileSize})`);
    }

    return await readFile(normalized);
  }

  /**
   * Write file contents
   */
  async writeFile(filePath: string, content: string | Buffer): Promise<void> {
    const normalized = this.normalizePath(filePath);

    // Ensure parent directory exists
    const parentDir = path.dirname(normalized);
    await mkdir(parentDir, { recursive: true });

    await writeFile(normalized, content);
  }

  /**
   * Create directory
   */
  async createDirectory(dirPath: string): Promise<void> {
    const normalized = this.normalizePath(dirPath);
    await mkdir(normalized, { recursive: true });
  }

  /**
   * Rename file or directory
   */
  async rename(oldPath: string, newPath: string): Promise<void> {
    const normalizedOld = this.normalizePath(oldPath);
    const normalizedNew = this.normalizePath(newPath);
    await rename(normalizedOld, normalizedNew);
  }

  /**
   * Delete file
   */
  async delete(filePath: string, options?: { recursive?: boolean }): Promise<void> {
    const normalized = this.normalizePath(filePath);
    const stats = await stat(normalized);

    if (stats.isDirectory()) {
      if (options?.recursive) {
        await this.deleteRecursive(normalized);
      } else {
        await rmdir(normalized);
      }
    } else {
      await unlink(normalized);
    }
  }

  /**
   * Delete directory recursively
   */
  private async deleteRecursive(dirPath: string): Promise<void> {
    const entries = await readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        await this.deleteRecursive(fullPath);
      } else {
        await unlink(fullPath);
      }
    }

    await rmdir(dirPath);
  }

  /**
   * Copy file or directory
   */
  async copy(sourcePath: string, destPath: string): Promise<void> {
    const normalizedSource = this.normalizePath(sourcePath);
    const normalizedDest = this.normalizePath(destPath);
    const stats = await stat(normalizedSource);

    if (stats.isDirectory()) {
      await this.copyDirectory(normalizedSource, normalizedDest);
    } else {
      const content = await readFile(normalizedSource);
      await this.writeFile(destPath, content);
    }
  }

  /**
   * Copy directory recursively
   */
  private async copyDirectory(sourcePath: string, destPath: string): Promise<void> {
    await mkdir(destPath, { recursive: true });
    const entries = await readdir(sourcePath, { withFileTypes: true });

    for (const entry of entries) {
      const sourceEntry = path.join(sourcePath, entry.name);
      const destEntry = path.join(destPath, entry.name);

      if (entry.isDirectory()) {
        await this.copyDirectory(sourceEntry, destEntry);
      } else {
        const content = await readFile(sourceEntry);
        await writeFile(destEntry, content);
      }
    }
  }

  /**
   * Build file tree structure
   */
  async buildFileTree(dirPath: string = '', depth: number = 0): Promise<FileNode[]> {
    if (depth > this.maxDepth) {
      return [];
    }

    const normalized = this.normalizePath(dirPath || '.');
    const entries = await readdir(normalized, { withFileTypes: true });
    const nodes: FileNode[] = [];

    for (const entry of entries) {
      // Skip hidden files and directories
      if (entry.name.startsWith('.')) continue;

      const entryPath = path.join(dirPath || '', entry.name);
      const fullPath = path.join(normalized, entry.name);

      if (entry.isDirectory()) {
        const children = await this.buildFileTree(entryPath, depth + 1);
        nodes.push({
          id: this.generateId(entryPath),
          name: entry.name,
          type: 'folder',
          path: entryPath,
          children,
        });
      } else {
        // Filter by allowed extensions if specified
        if (this.allowedExtensions.length > 0) {
          const ext = path.extname(entry.name).toLowerCase();
          if (!this.allowedExtensions.includes(ext)) continue;
        }

        nodes.push({
          id: this.generateId(entryPath),
          name: entry.name,
          type: 'file',
          path: entryPath,
        });
      }
    }

    // Sort: folders first, then files, alphabetically
    return nodes.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === 'folder' ? -1 : 1;
    });
  }

  /**
   * Search files by name pattern
   */
  async searchFiles(pattern: string, dirPath: string = ''): Promise<FileNode[]> {
    const results: FileNode[] = [];
    const regex = new RegExp(pattern.replace(/\*/g, '.*'), 'i');

    const searchRecursive = async (currentPath: string, depth: number): Promise<void> => {
      if (depth > this.maxDepth) return;

      const normalized = this.normalizePath(currentPath || '.');
      const entries = await readdir(normalized, { withFileTypes: true });

      for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;

        const entryPath = path.join(currentPath || '', entry.name);

        if (entry.isDirectory()) {
          await searchRecursive(entryPath, depth + 1);
        } else if (regex.test(entry.name)) {
          results.push({
            id: this.generateId(entryPath),
            name: entry.name,
            type: 'file',
            path: entryPath,
          });
        }
      }
    };

    await searchRecursive(dirPath, 0);
    return results;
  }

  /**
   * Get file extension
   */
  getExtension(filePath: string): string {
    return path.extname(filePath).toLowerCase();
  }

  /**
   * Get file name without extension
   */
  getBasename(filePath: string): string {
    return path.basename(filePath, this.getExtension(filePath));
  }

  /**
   * Get parent directory path
   */
  getParentPath(filePath: string): string {
    return path.dirname(filePath);
  }

  /**
   * Join paths
   */
  joinPath(...paths: string[]): string {
    return path.join(...paths);
  }
}

/**
 * Create file system API instance for AnythingLLM workspaces
 */
export function createWorkspaceFileSystem(workspacePath: string): FileSystemAPI {
  return new FileSystemAPI({
    basePath: workspacePath,
    maxFileSize: 10 * 1024 * 1024, // 10MB
    maxDepth: 15,
  });
}

/**
 * Express router integration
 */
export function createFileSystemRouter(baseApi: FileSystemAPI) {
  return {
    /**
     * GET /files/tree - Get file tree
     */
    async getTree(req: any, res: any) {
      try {
        const { path: dirPath = '' } = req.query;
        const tree = await baseApi.buildFileTree(dirPath);
        res.json({ success: true, data: tree });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * GET /files/read - Read file contents
     */
    async readFile(req: any, res: any) {
      try {
        const { path: filePath } = req.query;
        if (!filePath) {
          return res.status(400).json({ success: false, error: 'Path required' });
        }
        const content = await baseApi.readFile(filePath);
        res.json({ success: true, data: { content } });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * POST /files/write - Write file contents
     */
    async writeFile(req: any, res: any) {
      try {
        const { path: filePath, content } = req.body;
        if (!filePath) {
          return res.status(400).json({ success: false, error: 'Path required' });
        }
        await baseApi.writeFile(filePath, content);
        res.json({ success: true });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * POST /files/create - Create file or directory
     */
    async create(req: any, res: any) {
      try {
        const { path: filePath, type, content = '' } = req.body;
        if (!filePath || !type) {
          return res.status(400).json({ success: false, error: 'Path and type required' });
        }
        if (type === 'folder') {
          await baseApi.createDirectory(filePath);
        } else {
          await baseApi.writeFile(filePath, content);
        }
        res.json({ success: true });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * POST /files/rename - Rename file or directory
     */
    async rename(req: any, res: any) {
      try {
        const { oldPath, newPath } = req.body;
        if (!oldPath || !newPath) {
          return res.status(400).json({ success: false, error: 'Old and new paths required' });
        }
        await baseApi.rename(oldPath, newPath);
        res.json({ success: true });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * DELETE /files/delete - Delete file or directory
     */
    async delete(req: any, res: any) {
      try {
        const { path: filePath, recursive = false } = req.body;
        if (!filePath) {
          return res.status(400).json({ success: false, error: 'Path required' });
        }
        await baseApi.delete(filePath, { recursive });
        res.json({ success: true });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },

    /**
     * GET /files/search - Search files
     */
    async search(req: any, res: any) {
      try {
        const { pattern, path: dirPath = '' } = req.query;
        if (!pattern) {
          return res.status(400).json({ success: false, error: 'Pattern required' });
        }
        const results = await baseApi.searchFiles(pattern, dirPath);
        res.json({ success: true, data: results });
      } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
      }
    },
  };
}

export default FileSystemAPI;
