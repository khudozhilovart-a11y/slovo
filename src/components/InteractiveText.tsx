import React, { createContext, useContext } from 'react';
import { audioEngine } from '../lib/audioEngine';

interface WordLookupContextValue {
  openWordLookup: (word: string, contextSentence?: string) => void;
}

export const WordLookupContext = createContext<WordLookupContextValue>({
  openWordLookup: () => {},
});

export function useWordLookup() {
  return useContext(WordLookupContext);
}

interface InteractiveTextProps {
  text: string;
  className?: string;
  highlightPhrases?: string[];
}

const TOKEN_SPLIT_RE = /([A-Za-z][A-Za-z'-]*)/g;

/**
 * Wraps every single English word in an accessible interactive token.
 * Clicking any word lemmatizes it, plays taptic feedback, and opens GlobalWordDrawer.
 */
export const InteractiveText: React.FC<InteractiveTextProps> = ({
  text,
  className = '',
  highlightPhrases,
}) => {
  const { openWordLookup } = useWordLookup();
  const parts = text.split(TOKEN_SPLIT_RE);

  const lowerHighlights = (highlightPhrases ?? [])
    .filter(Boolean)
    .map((h) => h.toLowerCase());

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (/^[A-Za-z][A-Za-z'-]*$/.test(part)) {
          const isHighlighted =
            lowerHighlights.length > 0 &&
            lowerHighlights.some((h) => h.split(/\s+/).includes(part.toLowerCase()));

          return (
            <button
              key={`${idx}-${part}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                audioEngine.playTaptic('wordTap');
                openWordLookup(part, text);
              }}
              className={`slovo-word-token inline border-0 bg-transparent p-0 font-inherit text-inherit align-baseline ${
                isHighlighted ? 'underline decoration-[var(--slovo-gold)] decoration-2 underline-offset-4' : ''
              }`}
              title={part}
            >
              {part}
            </button>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};

/**
 * XSS-safe Markdown renderer (zero dangerouslySetInnerHTML) that wraps all English text
 * in InteractiveText so every word in Deep Research reports is clickable.
 */
export const SafeInteractiveMarkdown: React.FC<{ content: string; className?: string }> = ({
  content,
  className = '',
}) => {
  const lines = content.split(/\r?\n/);

  return (
    <div className={`space-y-2.5 text-sm leading-relaxed ${className}`}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ')) {
          return (
            <h4 key={idx} className="font-display text-base font-semibold text-[var(--slovo-ink)] pt-2">
              <InteractiveText text={line.slice(4)} />
            </h4>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h3 key={idx} className="font-display text-lg font-semibold text-[var(--slovo-ink)] pt-3">
              <InteractiveText text={line.slice(3)} />
            </h3>
          );
        }
        if (line.startsWith('# ')) {
          return (
            <h2 key={idx} className="font-display text-xl font-semibold text-[var(--slovo-ink)] pt-3">
              <InteractiveText text={line.slice(2)} />
            </h2>
          );
        }
        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={idx} className="flex gap-2 pl-2">
              <span className="text-[var(--slovo-emerald)] select-none">·</span>
              <p className="flex-1 text-[var(--slovo-ink)]">
                <InteractiveText text={line.replace(/^[-*•]\s+/, '').replace(/\*\*/g, '')} />
              </p>
            </div>
          );
        }

        // Extract safe http/https URLs if present
        const urlMatch = line.match(/https?:\/\/[^\s)]+/);
        if (urlMatch) {
          const safeUrl = urlMatch[0];
          const textWithoutUrl = line.replace(safeUrl, '').replace(/\*\*/g, '').trim();
          return (
            <p key={idx} className="text-[var(--slovo-ink)]">
              {textWithoutUrl && <InteractiveText text={textWithoutUrl + ' '} />}
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--slovo-emerald)] underline underline-offset-2 break-all"
              >
                {safeUrl}
              </a>
            </p>
          );
        }

        return (
          <p key={idx} className="text-[var(--slovo-ink)]">
            <InteractiveText text={line.replace(/\*\*/g, '')} />
          </p>
        );
      })}
    </div>
  );
};
