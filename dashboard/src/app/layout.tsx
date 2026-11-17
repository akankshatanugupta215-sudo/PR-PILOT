import type { Metadata } from "next";
import "./output.css";

export const metadata: Metadata = {
  title: "PR Pilot — Automated Pull Request Reviewer",
  description:
    "Enterprise-grade code review dashboard with automated bug detection, inline patch diffs, and architectural telemetry.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
