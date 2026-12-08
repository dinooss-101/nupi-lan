import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

const baseProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'butt' as const,
  strokeLinejoin: 'miter' as const,
  'aria-hidden': true,
};

export function ArrowRightIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...baseProps} {...props}>
      <path d="M3 10H16" />
      <path d="M11 5L16 10L11 15" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...baseProps} {...props}>
      <path d="M17 10H4" />
      <path d="M9 5L4 10L9 15" />
    </svg>
  );
}

export function ExternalLinkIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...baseProps} {...props}>
      <path d="M11 4H16V9" />
      <path d="M16 4L9 11" />
      <path d="M14 12V16H4V6H8" />
    </svg>
  );
}

export function MenuIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} {...props}>
      <path d="M3 6H21" />
      <path d="M3 12H21" />
      <path d="M3 18H21" />
    </svg>
  );
}

export function CloseIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} {...props}>
      <path d="M5 5L19 19" />
      <path d="M19 5L5 19" />
    </svg>
  );
}

export function CalendarSquareIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...baseProps} {...props}>
      <rect x="3" y="4.5" width="14" height="12.5" />
      <path d="M3 8.5H17" />
      <path d="M6.5 2.5V5.5" />
      <path d="M13.5 2.5V5.5" />
    </svg>
  );
}

export function LocationMarkerAngularIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...baseProps} {...props}>
      <polygon points="10,2.5 16,8.5 10,17.5 4,8.5" />
      <rect x="8.5" y="7" width="3" height="3" />
    </svg>
  );
}

export function ChevronDownAngularIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...baseProps} {...props}>
      <path d="M4.5 7.5L10 13L15.5 7.5" />
    </svg>
  );
}

export function ExpandAngularIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...baseProps} {...props}>
      <path d="M4 8V4H8" />
      <path d="M12 4H16V8" />
      <path d="M16 12V16H12" />
      <path d="M8 16H4V12" />
    </svg>
  );
}

export function LockAngularIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...baseProps} {...props}>
      <rect x="4" y="9" width="12" height="8.5" />
      <path d="M6.5 9V4.5H13.5V9" />
    </svg>
  );
}
