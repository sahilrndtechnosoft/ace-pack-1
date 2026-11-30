import React from 'react';

export interface ContactToken {
  type: 'text' | 'email' | 'phone';
  text: string;
}

export function parseContactTokens(text: string): ContactToken[] {
  if (!text) return [];

  const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const PHONE_RE = /(?:(?:\+?\d{1,4}|\(\+?\d{1,4}\))[\s.-]*)?(?:\(?\d{2,5}\)?[\s.-]*)?\d{3,5}[\s.-]*\d{4,5}/g;

  interface MatchedItem {
    type: 'email' | 'phone';
    text: string;
    start: number;
    end: number;
  }

  const matches: MatchedItem[] = [];

  let em: RegExpExecArray | null;
  while ((em = EMAIL_RE.exec(text)) !== null) {
    matches.push({
      type: 'email',
      text: em[0],
      start: em.index,
      end: em.index + em[0].length,
    });
  }

  let ph: RegExpExecArray | null;
  while ((ph = PHONE_RE.exec(text)) !== null) {
    const digits = ph[0].replace(/\D/g, '');
    if (digits.length >= 8 && digits.length <= 15) {
      const matchStart = ph.index;
      const matchEnd = ph.index + ph[0].length;
      const overlaps = matches.some((item) => matchStart < item.end && matchEnd > item.start);
      if (!overlaps) {
        matches.push({
          type: 'phone',
          text: ph[0],
          start: matchStart,
          end: matchEnd,
        });
      }
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const tokens: ContactToken[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start > cursor) {
      tokens.push({ type: 'text', text: text.slice(cursor, match.start) });
    }
    tokens.push({ type: match.type, text: match.text });
    cursor = match.end;
  }

  if (cursor < text.length) {
    tokens.push({ type: 'text', text: text.slice(cursor) });
  }

  return tokens;
}

interface ContactTextProps {
  children?: React.ReactNode;
  text?: string;
  className?: string;
  linkClassName?: string;
  emailClassName?: string;
  phoneClassName?: string;
}

export function ContactText({
  children,
  text,
  className,
  linkClassName = 'hover:text-[#b99750] transition-colors',
  emailClassName,
  phoneClassName,
}: ContactTextProps) {
  const content = typeof children === 'string' ? children : text || '';
  if (!content) return children ? <>{children}</> : null;

  const tokens = parseContactTokens(content);

  return (
    <span className={className}>
      {tokens.map((token, index) => {
        if (token.type === 'email') {
          return (
            <a
              key={index}
              href={`mailto:${token.text}`}
              className={`${linkClassName} ${emailClassName || ''}`.trim()}
            >
              {token.text}
            </a>
          );
        }
        if (token.type === 'phone') {
          const dial = token.text.replace(/[^0-9+]/g, '');
          return (
            <a
              key={index}
              href={`tel:${dial}`}
              className={`${linkClassName} ${phoneClassName || ''}`.trim()}
            >
              {token.text}
            </a>
          );
        }
        return <React.Fragment key={index}>{token.text}</React.Fragment>;
      })}
    </span>
  );
}
