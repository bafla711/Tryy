import type { JSX } from "react";

export type IconName =
  | "download" | "image" | "dice" | "reset" | "palette" | "sparkles"
  | "frame" | "eye" | "plus" | "minus" | "fit" | "star" | "check"
  | "alert" | "sliders" | "ruler" | "gift" | "play" | "info";

const PATHS: Record<IconName, JSX.Element> = {
  download: (
    <>
      <path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5" />
      <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="M4.5 18.5l5-5 3.5 3.5 3-3 3.5 3.5" />
    </>
  ),
  dice: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <circle cx="8.6" cy="8.6" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="8.6" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="8.6" cy="15.4" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="15.4" r="1.15" fill="currentColor" stroke="none" />
    </>
  ),
  reset: (
    <>
      <path d="M3.5 8a9 9 0 11-1 6.5" />
      <path d="M3 3v5h5" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3a9 9 0 100 18c1.6 0 2.3-1 1.7-2.2-.8-1.6.2-3.3 2-3.3H18a3.5 3.5 0 003.5-3.5C21.5 7 17.2 3 12 3z" />
      <circle cx="7.8" cy="10.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="7.6" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="16.2" cy="10.5" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7z" />
      <path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9zM5 16l.7 1.8L7.5 18.5l-1.8.7L5 21l-.7-1.8-1.8-.7 1.8-.7z" />
    </>
  ),
  frame: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <rect x="8" y="8" width="8" height="8" rx="1.2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  fit: (
    <>
      <path d="M9 3.5H5.5A2 2 0 003.5 5.5V9M15 3.5h3.5a2 2 0 012 2V9M9 20.5H5.5a2 2 0 01-2-2V15M15 20.5h3.5a2 2 0 002-2V15" />
    </>
  ),
  star: <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9L3.5 9.2l5.9-.9z" />,
  check: <path d="M4.5 12.5l5 5 10-11" />,
  alert: (
    <>
      <path d="M12 3.5l9.5 16.5H2.5z" />
      <path d="M12 10v4.5" />
      <circle cx="12" cy="17.2" r="0.4" fill="currentColor" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 8h9M17 8h3M4 16h3M11 16h9" />
      <circle cx="15" cy="8" r="2.2" />
      <circle cx="9" cy="16" r="2.2" />
    </>
  ),
  ruler: (
    <>
      <rect x="2.5" y="9" width="19" height="6" rx="1.5" transform="rotate(-20 12 12)" />
      <path d="M8 13.5l1-2.7M12 12l1-2.7M16 10.5l1-2.7" transform="rotate(0)" />
    </>
  ),
  gift: (
    <>
      <rect x="4" y="10" width="16" height="10.5" rx="1.5" />
      <path d="M12 10v10.5M4 14h16M12 10s-4.5.2-5.8-1.6C5.2 7 6.4 4.8 8.3 5c2 .3 3.7 5 3.7 5zm0 0s4.5.2 5.8-1.6c1-1.4-.2-3.6-2.1-3.4-2 .3-3.7 5-3.7 5z" />
    </>
  ),
  play: <path d="M7 5l12 7-12 7z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <circle cx="12" cy="7.8" r="0.5" fill="currentColor" />
    </>
  ),
};

export function Icon({
  name,
  size = 18,
  className = "",
  strokeWidth = 1.9,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}