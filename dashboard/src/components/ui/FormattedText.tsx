"use client";

import React from "react";

interface FormattedTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders inline `code` and **bold** spans without raw markdown characters.
 */
export function FormattedText({ text, className = "" }: FormattedTextProps) {
  if (!text) return null;

  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.startsWith("`") && token.endsWith("`") && token.length >= 2) {
          return (
            <code
              key={idx}
              className="font-mono text-[0.88em] px-1.5 py-0.5 mx-0.5 rounded-md border"
              style={{
                background: "var(--surface-1)",
                borderColor: "var(--border-ghost)",
                color: "var(--ink)",
              }}
            >
              {token.slice(1, -1)}
            </code>
          );
        }
        if (token.startsWith("**") && token.endsWith("**") && token.length >= 4) {
          return (
            <strong key={idx} className="font-semibold" style={{ color: "var(--text-primary)" }}>
              {token.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      })}
    </span>
  );
}
