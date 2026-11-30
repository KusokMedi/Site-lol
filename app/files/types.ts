/**
 * Shared types for the /files directory browser. They live outside
 * `browser.tsx` so the client view can import them without pulling in the
 * `node:fs` server module.
 */

export type FileKind =
  | "folder"
  | "image"
  | "video"
  | "audio"
  | "pdf"
  | "archive"
  | "code"
  | "doc"
  | "file";

export interface DirectoryEntry {
  /** File or directory name exactly as it appears on disk. */
  name: string;
  isDir: boolean;
  /** Visual category: drives the icon and the colour of the card. */
  kind: FileKind;
  /** Short label under the name, e.g. "PNG", "ZIP", "Folder". */
  kindLabel: string;
  /** Size in bytes (0 for directories). */
  size: number;
  /** Preformatted size, e.g. "8.0 MB" (empty for directories). */
  sizeLabel: string;
  /** Last modification time in milliseconds since the epoch. */
  modified: number;
  /** Preformatted date, rendered on the server to avoid timezone drift. */
  modifiedLabel: string;
}
