import type { JSX } from "react";

/**
 * One inline SVG sprite for the whole directory browser. `<use href="#id">`
 * keeps the card markup tiny compared with repeating full icon paths.
 */

export type IconName =
  | "brand"
  | "folder"
  | "file"
  | "doc"
  | "image"
  | "video"
  | "audio"
  | "archive"
  | "pdf"
  | "code"
  | "search"
  | "grid"
  | "list"
  | "up"
  | "chevron"
  | "external";

export function Icon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}): JSX.Element {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href={`#i-${name}`} />
    </svg>
  );
}

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function IconSprite(): JSX.Element {
  return (
    <svg className="sprite" aria-hidden="true" focusable="false">
      <defs>
        <symbol id="i-brand" viewBox="0 0 24 24" {...strokeProps}>
          <rect x="8" y="3" width="11" height="13" rx="2" />
          <path d="M5.5 7.5V18A3 3 0 0 0 8.5 21H16" />
          <path d="M11.5 8h4.5M11.5 12h3.5" />
        </symbol>
        <symbol id="i-folder" viewBox="0 0 24 24" {...strokeProps}>
          <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.1a2 2 0 0 1 1.6.8l.9 1.2h7.4A2.5 2.5 0 0 1 21 9.5v8A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" />
        </symbol>
        <symbol id="i-file" viewBox="0 0 24 24" {...strokeProps}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5" />
        </symbol>
        <symbol id="i-doc" viewBox="0 0 24 24" {...strokeProps}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M9 13h6M9 17h4" />
        </symbol>
        <symbol id="i-image" viewBox="0 0 24 24" {...strokeProps}>
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <circle cx="8.5" cy="9.5" r="1.4" />
          <path d="m3.5 16 4.7-4 3.8 3 3-2 5.5 4.8" />
        </symbol>
        <symbol id="i-video" viewBox="0 0 24 24" {...strokeProps}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m10.5 9 4.5 3-4.5 3z" />
        </symbol>
        <symbol id="i-audio" viewBox="0 0 24 24" {...strokeProps}>
          <path d="M9 17.5V6l10-2v11.5" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="16.5" cy="16" r="2.5" />
        </symbol>
        <symbol id="i-archive" viewBox="0 0 24 24" {...strokeProps}>
          <rect x="3" y="3.5" width="18" height="4.5" rx="1.2" />
          <path d="M5 8v11a1.2 1.2 0 0 0 1.2 1.2h11.6A1.2 1.2 0 0 0 19 19V8" />
          <path d="M10 12h4" />
        </symbol>
        <symbol id="i-pdf" viewBox="0 0 24 24" {...strokeProps}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5" />
          <path d="M9 17v-4h1.4a1.3 1.3 0 0 1 0 2.6H9" />
        </symbol>
        <symbol id="i-code" viewBox="0 0 24 24" {...strokeProps}>
          <path d="m9 8-5 4 5 4M15 8l5 4-5 4" />
        </symbol>
        <symbol id="i-search" viewBox="0 0 24 24" {...strokeProps}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.6-3.6" />
        </symbol>
        <symbol id="i-grid" viewBox="0 0 24 24" {...strokeProps}>
          <rect x="3" y="3" width="7" height="7" rx="2" />
          <rect x="14" y="3" width="7" height="7" rx="2" />
          <rect x="3" y="14" width="7" height="7" rx="2" />
          <rect x="14" y="14" width="7" height="7" rx="2" />
        </symbol>
        <symbol id="i-list" viewBox="0 0 24 24" {...strokeProps}>
          <path d="M9 6h12M9 12h12M9 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
        </symbol>
        <symbol id="i-up" viewBox="0 0 24 24" {...strokeProps}>
          <path d="M12 19V5M6 11l6-6 6 6" />
        </symbol>
        <symbol id="i-chevron" viewBox="0 0 24 24" {...strokeProps} strokeWidth={1.8}>
          <path d="m9 6 6 6-6 6" />
        </symbol>
        <symbol id="i-external" viewBox="0 0 24 24" {...strokeProps}>
          <path d="M7 17 17 7M9 7h8v8" />
        </symbol>
      </defs>
    </svg>
  );
}
