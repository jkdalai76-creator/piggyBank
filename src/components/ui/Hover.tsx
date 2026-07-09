import { useState } from 'react';
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  ReactNode,
} from 'react';

interface HoverButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  baseStyle: CSSProperties;
  hoverStyle?: CSSProperties;
  children?: ReactNode;
}

/** A <button> that merges `hoverStyle` over `baseStyle` while hovered — the
 *  React equivalent of the design's `style-hover` attribute. */
export function HoverButton({ baseStyle, hoverStyle, children, ...rest }: HoverButtonProps) {
  const [h, setH] = useState(false);
  return (
    <button
      {...rest}
      style={h && hoverStyle ? { ...baseStyle, ...hoverStyle } : baseStyle}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
    >
      {children}
    </button>
  );
}

interface HoverBoxProps extends HTMLAttributes<HTMLDivElement> {
  baseStyle: CSSProperties;
  hoverStyle?: CSSProperties;
  children?: ReactNode;
}

/** A <div> variant of HoverButton for non-button hover rows. */
export function HoverBox({ baseStyle, hoverStyle, children, ...rest }: HoverBoxProps) {
  const [h, setH] = useState(false);
  return (
    <div
      {...rest}
      style={h && hoverStyle ? { ...baseStyle, ...hoverStyle } : baseStyle}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
    >
      {children}
    </div>
  );
}
