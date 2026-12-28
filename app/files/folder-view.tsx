"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { Icon, IconSprite } from "./icons";
import type { DirectoryEntry } from "./types";

const SORT_OPTIONS = [
  { value: "name-asc", label: "Name A → Z" },
  { value: "name-desc", label: "Name Z → A" },
  { value: "date-desc", label: "Newest first" },
  { value: "date-asc", label: "Oldest first" },
  { value: "size-desc", label: "Largest first" },
  { value: "size-asc", label: "Smallest first" },
] as const;

type SortKey = (typeof SORT_OPTIONS)[number]["value"];
type ViewMode = "grid" | "list";

const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

const comparators: Record<SortKey, (a: DirectoryEntry, b: DirectoryEntry) => number> = {
  "name-asc": (a, b) => collator.compare(a.name, b.name),
  "name-desc": (a, b) => collator.compare(b.name, a.name),
  "date-desc": (a, b) => b.modified - a.modified,
  "date-asc": (a, b) => a.modified - b.modified,
  "size-desc": (a, b) => b.size - a.size,
  "size-asc": (a, b) => a.size - b.size,
};

function hrefFor(segments: string[], entry: DirectoryEntry): string {
  const encoded = [...segments, entry.name].map(encodeURIComponent).join("/");
  return entry.isDir ? `/files/${encoded}/` : `/files/${encoded}`;
}

function isSortKey(value: string): value is SortKey {
  return SORT_OPTIONS.some((option) => option.value === value);
}

/**
 * Directories are Next.js pages, so they can use client-side navigation.
 * Files live in `public/` and are served as static assets, so they need a
 * plain anchor - the router would try to fetch a page that does not exist.
 */
function EntryCard({
  href,
  isDir,
  children,
}: {
  href: string;
  isDir: boolean;
  children: ReactNode;
}) {
  if (isDir) {
    return (
      <Link href={href} className="card" prefetch={false}>
        {children}
      </Link>
    );
  }

  return (
    <a className="card" href={href}>
      {children}
    </a>
  );
}

export function FilesDirectory({
  segments,
  entries,
  summary,
}: {
  segments: string[];
  entries: DirectoryEntry[];
  summary: string;
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name-asc");
  const [view, setView] = useState<ViewMode>("grid");
  const searchRef = useRef<HTMLInputElement>(null);

  // Restore the saved view after hydration: the server always renders the grid.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("files-view");
      if (saved === "grid" || saved === "list") setView(saved);
    } catch {
      // Private mode / disabled storage: keep the default.
    }
  }, []);

  // Press "/" anywhere outside a form control to jump into the search field.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function changeView(next: ViewMode) {
    setView(next);
    try {
      localStorage.setItem("files-view", next);
    } catch {
      // Storage is optional; the switch still works for this visit.
    }
  }

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = needle
      ? entries.filter((entry) => entry.name.toLowerCase().includes(needle))
      : entries;

    const sorted = [...filtered].sort(comparators[sortKey]);
    // Directories always float to the top, whatever the selected order is.
    sorted.sort((a, b) => Number(b.isDir) - Number(a.isDir));
    return sorted;
  }, [entries, query, sortKey]);

  const rootCrumbs = [{ label: "files", href: "/files/" }];
  const crumbs = [
    ...rootCrumbs,
    ...segments.map((segment, index) => ({
      label: segment,
      href: `/files/${segments
        .slice(0, index + 1)
        .map(encodeURIComponent)
        .join("/")}/`,
    })),
  ];
  const title = crumbs[crumbs.length - 1].label;

  const parentHref =
    segments.length > 1
      ? `/files/${segments.slice(0, -1).map(encodeURIComponent).join("/")}/`
      : "/files/";

  const empty = visible.length === 0;
  const directoryIsEmpty = entries.length === 0;

  return (
    <>
      <IconSprite />

      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" href="/files/" aria-label="kusokmedi.com/files — directory">
            <span className="brand-mark" aria-hidden="true">
              <Icon name="brand" />
            </span>
            <span>
              kusokmedi.com<span className="brand-section">/files</span>
            </span>
          </Link>
          <Link className="back-link" href="/">
            Main site
            <Icon name="external" />
          </Link>
        </div>
      </header>

      <main className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">home</Link>
          {crumbs.map((crumb, index) => {
            const current = index === crumbs.length - 1;
            return (
              <Fragment key={crumb.href}>
                <span className="sep" aria-hidden="true">
                  /
                </span>
                {current ? (
                  <span aria-current="page">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href}>{crumb.label}</Link>
                )}
              </Fragment>
            );
          })}
        </nav>

        <section className="head">
          <div className="head-tile" aria-hidden="true">
            <Icon name="folder" />
          </div>
          <div>
            <p className="eyebrow">Directory</p>
            <h1>{title}</h1>
            <p className="stats">{summary}</p>
          </div>
        </section>

        <div className="toolbar">
          <label className="search-field">
            <Icon name="search" />
            <span className="sr-only">Search files</span>
            <input
              ref={searchRef}
              type="search"
              placeholder="Search files and folders…"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setQuery("");
                  event.currentTarget.blur();
                }
              }}
            />
            <kbd aria-hidden="true">/</kbd>
          </label>

          <div className="select-field">
            <label className="sr-only" htmlFor="files-sort">
              Sort by
            </label>
            <select
              id="files-sort"
              value={sortKey}
              onChange={(event) => {
                if (isSortKey(event.target.value)) setSortKey(event.target.value);
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Icon name="chevron" />
          </div>

          <div className="view-switch" role="group" aria-label="View">
            <button
              type="button"
              onClick={() => changeView("grid")}
              aria-pressed={view === "grid"}
              title="Grid view"
            >
              <Icon name="grid" />
              <span className="sr-only">Grid view</span>
            </button>
            <button
              type="button"
              onClick={() => changeView("list")}
              aria-pressed={view === "list"}
              title="List view"
            >
              <Icon name="list" />
              <span className="sr-only">List view</span>
            </button>
          </div>
        </div>

        <p className="sr-only" role="status">
          {visible.length} of {entries.length} items shown
        </p>

        <ul className={`files${view === "list" ? " is-list" : ""}`} id="files">
          {segments.length > 0 && (
            <li className="item up">
              <Link className="card" href={parentHref}>
                <span className="tile" aria-hidden="true">
                  <Icon name="up" />
                </span>
                <span className="info">
                  <span className="name">Parent directory</span>
                </span>
                <Icon name="chevron" className="chev" />
              </Link>
            </li>
          )}

          {visible.map((entry, index) => (
            <li
              key={entry.name}
              className="item"
              data-type={entry.kind}
              style={{ "--i": index } as CSSProperties}
            >
              <EntryCard href={hrefFor(segments, entry)} isDir={entry.isDir}>
                <span className="tile" aria-hidden="true">
                  <Icon name={entry.kind} />
                </span>
                <span className="info">
                  <span className="name">{entry.name}</span>
                  <span className="sub">
                    <span className="kind">{entry.kindLabel}</span>
                    {!entry.isDir && (
                      <>
                        {entry.sizeLabel && <span>{entry.sizeLabel}</span>}
                        <span>{entry.modifiedLabel}</span>
                      </>
                    )}
                  </span>
                </span>
                <Icon name="chevron" className="chev" />
              </EntryCard>
            </li>
          ))}
        </ul>

        {empty && (
          <div className="empty">
            <Icon name="search" />
            <h2>{directoryIsEmpty ? "This directory is empty" : "Nothing found"}</h2>
            <p>
              {directoryIsEmpty
                ? "There are no files here yet."
                : "No files or folders match your search."}
            </p>
            {!directoryIsEmpty && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </main>
    </>
  );
}
