import { readdir, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { notFound, redirect } from "next/navigation";
import { FilesDirectory } from "./folder-view";
import type { DirectoryEntry, FileKind } from "./types";

export const FILES_ROOT = path.join(process.cwd(), "public", "files");
const RESERVED_TOP_LEVEL = new Set(["download"]);

const KIND_BY_EXTENSION: Record<string, FileKind> = {
  // images
  avif: "image",
  bmp: "image",
  gif: "image",
  ico: "image",
  jpeg: "image",
  jpg: "image",
  png: "image",
  svg: "image",
  tif: "image",
  tiff: "image",
  webp: "image",
  // video
  avi: "video",
  m4v: "video",
  mkv: "video",
  mov: "video",
  mp4: "video",
  ogv: "video",
  webm: "video",
  // audio
  aac: "audio",
  flac: "audio",
  m4a: "audio",
  mp3: "audio",
  oga: "audio",
  ogg: "audio",
  opus: "audio",
  wav: "audio",
  // documents
  csv: "doc",
  doc: "doc",
  docx: "doc",
  epub: "doc",
  md: "doc",
  odt: "doc",
  rtf: "doc",
  txt: "doc",
  xls: "doc",
  xlsx: "doc",
  // code / markup
  c: "code",
  cc: "code",
  cpp: "code",
  css: "code",
  go: "code",
  h: "code",
  htm: "code",
  html: "code",
  java: "code",
  js: "code",
  json: "code",
  jsx: "code",
  mjs: "code",
  php: "code",
  py: "code",
  rb: "code",
  rs: "code",
  sh: "code",
  sql: "code",
  toml: "code",
  ts: "code",
  tsx: "code",
  xml: "code",
  yaml: "code",
  yml: "code",
  // archives
  "7z": "archive",
  bz2: "archive",
  gz: "archive",
  rar: "archive",
  tar: "archive",
  tgz: "archive",
  xz: "archive",
  zip: "archive",
};

const nameCollator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  // A fixed zone keeps the pre-rendered HTML identical on every machine.
  timeZone: "UTC",
});

const SIZE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

function formatSize(bytes: number): string {
  if (bytes <= 0) return "";

  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < SIZE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }

  const digits = value >= 100 || unit === 0 ? 0 : 1;
  return `${value.toFixed(digits)} ${SIZE_UNITS[unit]}`;
}

function kindFor(name: string, isDir: boolean): FileKind {
  if (isDir) return "folder";
  const extension = path.extname(name).slice(1).toLowerCase();
  return KIND_BY_EXTENSION[extension] ?? "file";
}

function kindLabelFor(name: string, isDir: boolean): string {
  if (isDir) return "Folder";

  const lower = name.toLowerCase();
  if (lower.endsWith(".tar.gz")) return "TAR.GZ";
  if (lower.endsWith(".tar.xz")) return "TAR.XZ";
  if (lower.endsWith(".tar.bz2")) return "TAR.BZ2";

  const extension = path.extname(name).slice(1);
  return extension ? extension.toUpperCase() : "File";
}

function summarize(items: DirectoryEntry[]): string {
  const folders = items.filter((item) => item.isDir).length;
  const files = items.length - folders;
  const bytes = items.reduce((sum, item) => sum + (item.isDir ? 0 : item.size), 0);

  const parts: string[] = [];
  if (folders > 0) parts.push(`${folders} folder${folders === 1 ? "" : "s"}`);
  if (files > 0) parts.push(`${files} file${files === 1 ? "" : "s"}`);
  const size = formatSize(bytes);
  if (size) parts.push(size);

  return parts.join(" · ") || "Empty directory";
}

export async function collectDirectories(
  dir: string = FILES_ROOT,
  prefix: string[] = [],
): Promise<string[][]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  const dirs: string[][] = [];
  const hasIndex = entries.some(
    (entry) => entry.isFile() && entry.name === "index.html",
  );

  if (!hasIndex) dirs.push(prefix);

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    if (entry.isSymbolicLink()) continue;
    if (!entry.isDirectory()) continue;
    if (prefix.length === 0 && RESERVED_TOP_LEVEL.has(entry.name)) continue;

    dirs.push(
      ...(await collectDirectories(path.join(dir, entry.name), [
        ...prefix,
        entry.name,
      ])),
    );
  }

  return dirs;
}

export async function FilesBrowser({
  segments,
}: {
  segments: string[];
}) {
  const clean = segments.filter(
    (segment) =>
      typeof segment === "string" &&
      segment.length > 0 &&
      segment !== "." &&
      segment !== ".." &&
      !segment.includes("/") &&
      !segment.includes("\\"),
  );

  if (clean.length !== segments.length) notFound();
  if (clean[0] && RESERVED_TOP_LEVEL.has(clean[0])) notFound();

  const root = path.resolve(FILES_ROOT);
  const target = clean.length === 0 ? root : path.resolve(root, ...clean);

  if (target !== root && !target.startsWith(root + path.sep)) notFound();

  let realRoot: string;
  let realTarget: string;
  try {
    [realRoot, realTarget] = await Promise.all([realpath(root), realpath(target)]);
  } catch {
    notFound();
  }

  if (realTarget !== realRoot && !realTarget.startsWith(realRoot + path.sep)) {
    notFound();
  }

  let info;
  try {
    info = await stat(realTarget);
  } catch {
    notFound();
  }

  if (!info.isDirectory()) notFound();

  const indexPath = path.join(realTarget, "index.html");
  let hasIndex = false;
  try {
    hasIndex = (await stat(indexPath)).isFile();
  } catch {
    hasIndex = false;
  }

  if (hasIndex) {
    redirect(
      `/files/${[...clean, "index.html"].map(encodeURIComponent).join("/")}`,
    );
  }

  let entries;
  try {
    entries = await readdir(realTarget, { withFileTypes: true });
  } catch {
    notFound();
  }

  const items: DirectoryEntry[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;

    const entryPath = path.join(realTarget, entry.name);
    let targetPath = entryPath;
    let isDir = entry.isDirectory();

    if (entry.isSymbolicLink()) {
      try {
        const real = await realpath(entryPath);
        if (real !== realRoot && !real.startsWith(realRoot + path.sep)) continue;
        targetPath = real;
        isDir = (await stat(real)).isDirectory();
      } catch {
        continue;
      }
    } else if (!entry.isDirectory() && !entry.isFile()) {
      continue;
    }

    let entryInfo;
    try {
      entryInfo = await stat(targetPath);
    } catch {
      continue;
    }

    if (!entryInfo.isDirectory() && !entryInfo.isFile()) continue;

    items.push({
      name: entry.name,
      isDir,
      kind: kindFor(entry.name, isDir),
      kindLabel: kindLabelFor(entry.name, isDir),
      size: isDir ? 0 : entryInfo.size,
      sizeLabel: isDir ? "" : formatSize(entryInfo.size),
      modified: entryInfo.mtimeMs,
      modifiedLabel: dateFormatter.format(entryInfo.mtime),
    });
  }

  items.sort((a, b) => {
    if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
    return nameCollator.compare(a.name, b.name);
  });

  return (
    <FilesDirectory
      segments={clean}
      entries={items}
      summary={summarize(items)}
    />
  );
}
