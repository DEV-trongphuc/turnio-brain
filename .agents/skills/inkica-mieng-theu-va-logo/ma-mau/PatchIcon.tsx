import React, { useId, useSyncExternalStore } from 'react';
import { UI_ART, type UiPatchName } from './patchUiArt';

/**
 * An embroidered patch as an icon: cloth, a wound edge, and every piece of the drawing with the lines of its thread.
 * Plain SVG, so a menu or a list can hold many; the drawings come from scripts/patches/ui-drawings.mjs and are of one
 * family with the patches of the news map and the Trend Clock.
 *
 * Where it belongs: at 24 px and larger, where it says what a thing IS (a screen, a kind, a step, a product). Small
 * actions (close, search, arrows, sort) stay line icons.
 */
const LOW = -17;
const SPAN = 134;
const EDGE = 6.4;
const CLOTH = '#fffaf0';
/** Below this size the lines of thread and the shade cannot be seen: they are left out, and the edge is a little heavier. */
const FINE_FROM = 28;

const lay = (angle: string): string => (angle === 'r' ? 'pt-r' : `pt-${(Math.round(Number(angle) / 15) * 15) % 180}`);
const SHARED = `${Array.from({ length: 12 }, (_, i) => `<pattern id="pt-${i * 15}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(${i * 15})"><rect width="2.4" height="1.1" fill="#fff" fill-opacity=".26"/><rect y="1.7" width="2.4" height=".6" fill="#000" fill-opacity=".14"/></pattern>`).join('')}`
  + '<radialGradient id="pt-r" r="7%" spreadMethod="repeat"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient>'
  + '<pattern id="pt-w" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 .6H3M.6 0V3" stroke="#a8905f" stroke-width=".4" stroke-opacity=".3"/></pattern>'
  + '<filter id="pt-up" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1"/><feOffset dy="1.3" result="s"/><feFlood flood-color="#2a1c00" flood-opacity=".42"/><feComposite in2="s" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';

/** What every patch shares stands in the page once, put there by the first patch that is shown. */
let shared = false;
function share(): void {
  if (shared || typeof document === 'undefined') return;
  shared = true;
  const holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  holder.setAttribute('width', '0');
  holder.setAttribute('height', '0');
  holder.setAttribute('aria-hidden', 'true');
  holder.style.position = 'absolute';
  holder.innerHTML = `<defs>${SHARED}</defs>`;
  document.body.appendChild(holder);
}

/** The patches outside the first load come in one piece, when the first of them is asked for. */
let more: Readonly<Record<string, string>> | null = null;
let asked = false;
const waiting = new Set<() => void>();
function fetchMore(): void {
  if (asked) return;
  asked = true;
  import('./patchUiArtMore')
    .then((m) => { more = m.UI_ART_MORE; waiting.forEach((tell) => tell()); })
    // Not reached: the place stays empty at its size, and the next patch that is shown asks again.
    .catch(() => { asked = false; });
}
const subscribe = (tell: () => void): (() => void) => { waiting.add(tell); return () => { waiting.delete(tell); }; };

interface Piece { colour: string; hatch: string; wide: string; grow: string; d: string; within: string }
interface Art { line: string; pieces: Piece[] }
const read = new Map<string, Art>();
function artOf(name: UiPatchName): Art | null {
  const known = read.get(name);
  if (known) return known;
  const text = UI_ART[name] ?? more?.[name];
  if (!text) return null;
  const [line, ...rows] = text.split('|') as [string, ...string[]];
  const art = { line, pieces: rows.map((row): Piece => { const [colour, angle, wide = '', grow = '', d = '', within = ''] = row.split(';'); return { colour: `#${colour}`, hatch: `url(#${lay(angle ?? '0')})`, wide, grow, d, within }; }) };
  read.set(name, art);
  return art;
}

export interface PatchIconProps {
  name: UiPatchName;
  /** Side in px. 24 and up; 40 and up where it is the picture of a card or an empty state. */
  size?: number;
  /** The thread around it. By default the colour of the text it stands in. */
  edge?: string;
  /** Said to a screen reader. Without it the patch is decoration beside its label. */
  title?: string;
  className?: string;
}

export const PatchIcon = React.memo(function PatchIcon({ name, size = 28, edge = 'currentColor', title, className }: PatchIconProps) {
  const id = useId().replace(/:/g, '');
  const fine = size >= FINE_FROM;
  const art = useSyncExternalStore(subscribe, () => artOf(name), () => artOf(name));
  React.useEffect(() => { if (fine) share(); if (!art) fetchMore(); }, [art, fine]);
  if (!art) return <span className={className ? `inline-block shrink-0 ${className}` : 'inline-block shrink-0'} style={{ width: size, height: size }} aria-hidden="true" />;
  const { line, pieces } = art;
  return (
    <svg className={className ? `shrink-0 ${className}` : 'shrink-0'} width={size} height={size} viewBox={`${LOW} ${LOW} ${SPAN} ${SPAN}`} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <path id={`${id}e`} d={line} strokeWidth={fine ? EDGE : EDGE + 1.6} strokeLinejoin="round" />
        {pieces.map((p, i) => (p.wide
          ? <path key={i} id={`${id}s${i}`} d={p.d} fill="none" strokeWidth={p.wide} />
          : <path key={i} id={`${id}s${i}`} d={p.d} strokeWidth={p.grow ? Number(p.grow) * 2 : undefined} strokeLinejoin={p.grow ? 'round' : undefined} />))}
        {pieces.map((p, i) => (p.within ? <clipPath key={i} id={`${id}c${i}`}><path d={p.within} /></clipPath> : null))}
      </defs>
      <use href={`#${id}e`} fill={CLOTH} stroke={edge} />
      {fine && <use href={`#${id}e`} fill="url(#pt-w)" stroke="#fff" strokeOpacity={0.34} strokeDasharray="1 1.25" />}
      <g filter={fine ? 'url(#pt-up)' : undefined}>
        {pieces.map((p, i) => {
          const at = `#${id}s${i}`;
          const both = p.wide
            ? <><use href={at} stroke={p.colour} />{fine && <use href={at} stroke={p.hatch} />}</>
            : <><use href={at} fill={p.colour} stroke={p.grow ? p.colour : undefined} />{fine && <use href={at} fill={p.hatch} />}</>;
          return p.within ? <g key={i} clipPath={`url(#${id}c${i})`}>{both}</g> : <React.Fragment key={i}>{both}</React.Fragment>;
        })}
      </g>
    </svg>
  );
});
