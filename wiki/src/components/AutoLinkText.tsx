import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import { tokenizeWithCrossLinks, type LinkMatcher } from '../lib/crosslink';
import { handleLinkClick, withBase } from '../lib/router';

interface CrossLinkContextValue {
  matcher: LinkMatcher;
  currentRoute: string;
}

const CrossLinkContext = createContext<CrossLinkContextValue>({
  matcher: { regex: null, lookup: new Map() },
  currentRoute: '/',
});

export const CrossLinkProvider = CrossLinkContext.Provider;

export function AutoLinkText({
  text,
  maxLinks = 8,
}: {
  text: string;
  maxLinks?: number;
}) {
  const { matcher, currentRoute } = useContext(CrossLinkContext);
  const segments = tokenizeWithCrossLinks(text, matcher, currentRoute, maxLinks);

  return (
    <>
      {segments.map((seg, idx) =>
        seg.kind === 'text' ? (
          <span key={idx}>{seg.text}</span>
        ) : (
          <a
            key={idx}
            href={withBase(seg.route)}
            class="wiki-crosslink"
            onClick={(e) => handleLinkClick(e, seg.route)}
            title={`View ${seg.text}`}
          >
            {seg.text}
          </a>
        ),
      )}
    </>
  );
}
