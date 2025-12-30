import { API_BASE } from "@/utils/constants";
import { baseHeaders } from "@/utils/request";

/**
 * FileSystem API Model
 *
 * Provides methods for interacting with the file system through the backend API.
 * This model follows the same pattern as other models in the application.
 *
 * REQUIRED SERVER ENDPOINTS (to be implemented on the backend):
 * ============================================================
 *
 * GET  /api/filesystem/list
 *   - Query params: path (directory path to list)
 *   - Returns: { success: boolean, files: FileNode[], error?: string }
 *   - FileNode: { id: string, name: string, type: 'file'|'folder', path: string, children?: FileNode[] }
 *
 * GET  /api/filesystem/read
 *   - Query params: path (file path to read)
 *   - Returns: { success: boolean, content: string, encoding: string, error?: string }
 *
 * POST /api/filesystem/write
 *   - Body: { path: string, content: string, createIfNotExists?: boolean }
 *   - Returns: { success: boolean, error?: string }
 *
 * POST /api/filesystem/create-file
 *   - Body: { path: string, content?: string }
 *   - Returns: { success: boolean, file: FileNode, error?: string }
 *
 * POST /api/filesystem/create-folder
 *   - Body: { path: string }
 *   - Returns: { success: boolean, folder: FileNode, error?: string }
 *
 * DELETE /api/filesystem/delete
 *   - Body: { path: string, recursive?: boolean }
 *   - Returns: { success: boolean, error?: string }
 *
 * POST /api/filesystem/rename
 *   - Body: { oldPath: string, newPath: string }
 *   - Returns: { success: boolean, file: FileNode, error?: string }
 *
 * POST /api/filesystem/copy
 *   - Body: { sourcePath: string, destinationPath: string }
 *   - Returns: { success: boolean, file: FileNode, error?: string }
 *
 * POST /api/filesystem/move
 *   - Body: { sourcePath: string, destinationPath: string }
 *   - Returns: { success: boolean, file: FileNode, error?: string }
 *
 * GET  /api/filesystem/search
 *   - Query params: query (search term), path (base path), caseSensitive (boolean)
 *   - Returns: { success: boolean, results: FileNode[], error?: string }
 *
 * GET  /api/filesystem/stat
 *   - Query params: path (file/folder path)
 *   - Returns: { success: boolean, stat: FileStat, error?: string }
 *   - FileStat: { size: number, created: string, modified: string, isDirectory: boolean }
 *
 * POST /api/filesystem/upload
 *   - Body: FormData with file(s) and path
 *   - Returns: { success: boolean, files: FileNode[], error?: string }
 *
 */

const FileSystem = {
  /**
   * List files and folders in a directory
   * @param {string} path - Directory path to list
   * @returns {Promise<{success: boolean, files: Array, error?: string}>}
   */
  listFiles: async function (path = "/") {
    return await fetch(
      `${API_BASE}/filesystem/list?path=${encodeURIComponent(path)}`,
      {
        method: "GET",
        headers: baseHeaders(),
      }
    )
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.listFiles error:", e);
        return { success: false, files: [], error: e.message };
      });
  },

  /**
   * Read file content
   * @param {string} path - File path to read
   * @returns {Promise<{success: boolean, content: string, error?: string}>}
   */
  readFile: async function (path) {
    return await fetch(
      `${API_BASE}/filesystem/read?path=${encodeURIComponent(path)}`,
      {
        method: "GET",
        headers: baseHeaders(),
      }
    )
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.readFile error:", e);
        return { success: false, content: "", error: e.message };
      });
  },

  /**
   * Write content to a file
   * @param {string} path - File path to write
   * @param {string} content - File content
   * @param {boolean} createIfNotExists - Create file if it doesn't exist
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  writeFile: async function (path, content, createIfNotExists = true) {
    return await fetch(`${API_BASE}/filesystem/write`, {
      method: "POST",
      headers: {
        ...baseHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path, content, createIfNotExists }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.writeFile error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Create a new file
   * @param {string} path - File path to create
   * @param {string} content - Initial file content
   * @returns {Promise<{success: boolean, file?: object, error?: string}>}
   */
  createFile: async function (path, content = "") {
    return await fetch(`${API_BASE}/filesystem/create-file`, {
      method: "POST",
      headers: {
        ...baseHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path, content }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.createFile error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Create a new folder
   * @param {string} path - Folder path to create
   * @returns {Promise<{success: boolean, folder?: object, error?: string}>}
   */
  createFolder: async function (path) {
    return await fetch(`${API_BASE}/filesystem/create-folder`, {
      method: "POST",
      headers: {
        ...baseHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.createFolder error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Delete a file or folder
   * @param {string} path - Path to delete
   * @param {boolean} recursive - Delete folder contents recursively
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  deleteFile: async function (path, recursive = false) {
    return await fetch(`${API_BASE}/filesystem/delete`, {
      method: "DELETE",
      headers: {
        ...baseHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path, recursive }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.deleteFile error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Rename a file or folder
   * @param {string} oldPath - Current path
   * @param {string} newPath - New path
   * @returns {Promise<{success: boolean, file?: object, error?: string}>}
   */
  renameFile: async function (oldPath, newPath) {
    return await fetch(`${API_BASE}/filesystem/rename`, {
      method: "POST",
      headers: {
        ...baseHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ oldPath, newPath }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.renameFile error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Copy a file or folder
   * @param {string} sourcePath - Source path
   * @param {string} destinationPath - Destination path
   * @returns {Promise<{success: boolean, file?: object, error?: string}>}
   */
  copyFile: async function (sourcePath, destinationPath) {
    return await fetch(`${API_BASE}/filesystem/copy`, {
      method: "POST",
      headers: {
        ...baseHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sourcePath, destinationPath }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.copyFile error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Move a file or folder
   * @param {string} sourcePath - Source path
   * @param {string} destinationPath - Destination path
   * @returns {Promise<{success: boolean, file?: object, error?: string}>}
   */
  moveFile: async function (sourcePath, destinationPath) {
    return await fetch(`${API_BASE}/filesystem/move`, {
      method: "POST",
      headers: {
        ...baseHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sourcePath, destinationPath }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.moveFile error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Search for files
   * @param {string} query - Search query
   * @param {string} path - Base path to search from
   * @param {boolean} caseSensitive - Case sensitive search
   * @returns {Promise<{success: boolean, results: Array, error?: string}>}
   */
  searchFiles: async function (query, path = "/", caseSensitive = false) {
    const params = new URLSearchParams({
      query,
      path,
      caseSensitive: caseSensitive.toString(),
    });
    return await fetch(`${API_BASE}/filesystem/search?${params}`, {
      method: "GET",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.searchFiles error:", e);
        return { success: false, results: [], error: e.message };
      });
  },

  /**
   * Get file/folder statistics
   * @param {string} path - Path to get stats for
   * @returns {Promise<{success: boolean, stat?: object, error?: string}>}
   */
  getFileStat: async function (path) {
    return await fetch(
      `${API_BASE}/filesystem/stat?path=${encodeURIComponent(path)}`,
      {
        method: "GET",
        headers: baseHeaders(),
      }
    )
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.getFileStat error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Upload files to a directory
   * @param {FormData} formData - Form data with files and path
   * @returns {Promise<{success: boolean, files?: Array, error?: string}>}
   */
  uploadFiles: async function (formData) {
    return await fetch(`${API_BASE}/filesystem/upload`, {
      method: "POST",
      headers: baseHeaders(),
      body: formData,
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error("FileSystem.uploadFiles error:", e);
        return { success: false, error: e.message };
      });
  },

  /**
   * Check if a path exists
   * @param {string} path - Path to check
   * @returns {Promise<boolean>}
   */
  exists: async function (path) {
    const result = await this.getFileStat(path);
    return result.success;
  },
};

export default FileSystem;
