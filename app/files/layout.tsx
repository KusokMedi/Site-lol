import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./files.css";

export const metadata: Metadata = {
  title: "Files",
  robots: { index: false, follow: false },
};

export default function FilesLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
