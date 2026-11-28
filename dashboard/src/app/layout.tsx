import type { Metadata } from "next";
import "./output.css";

export const metadata: Metadata = {
  title: "PRPilot — AI Pull Request Code Review & Telemetry",
  description:
    "Live GitHub Pull Request review dashboard powered by Gemini 3.8 Flash, line-validated diff suggestions, audit timestamps, and ecosystem flashcards.",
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
