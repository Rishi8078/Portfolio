import type { CSSProperties, ReactNode } from 'react';

export interface GridMotionProps {
  items?: Array<string | ReactNode | { src: string; alt?: string }>;
  rows?: number;
  aspectRatio?: number;
  gap?: number;
  radius?: number;
  angle?: number;
  tilt?: number;
  speed?: number;
  direction?: 'alternate' | 'left' | 'right';
  parallax?: number;
  spotlight?: number;
  dim?: number;
  grayscale?: boolean;
  fade?: number;
  tileColor?: string;
  textColor?: string;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

declare const GridMotion: (props: GridMotionProps) => JSX.Element;
export default GridMotion;
