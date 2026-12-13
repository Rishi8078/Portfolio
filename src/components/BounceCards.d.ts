import type { CSSProperties, FC } from 'react';

export interface BounceCardsProps {
  images?: (string | { src: string; alt?: string })[];
  className?: string;
  style?: CSSProperties;
  containerWidth?: number | string;
  containerHeight?: number | string;
  cardSize?: number;
  spread?: number;
  rotation?: number;
  arc?: number;
  animationDelay?: number;
  animationStagger?: number;
  bounciness?: number;
  enableHover?: boolean;
  pushDistance?: number;
  hoverScale?: number;
  borderWidth?: number;
  borderColor?: string;
  radius?: number;
  shadow?: boolean;
  transformStyles?: string[];
  onCardClick?: (index: number) => void;
  /** Index of a card that starts larger and on top until the first hover. */
  featured?: number;
  featuredScale?: number;
}

declare const BounceCards: FC<BounceCardsProps>;
export default BounceCards;
