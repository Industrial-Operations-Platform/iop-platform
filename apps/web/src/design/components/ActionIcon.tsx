import type { ReactNode } from "react";

const shapes = {
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </>
  ),
  logout: <path d="M9 4H4v16h5M14 8l4 4-4 4M9 12h11" />,
  chevron: <path d="m8 10 4 4 4-4" />,
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  appearance: <path d="M20.6 13.2A9 9 0 0 1 10.8 3.4 9 9 0 1 0 20.6 13.2Z" />,
  save: <><path d="M5 3h12l4 4v14H3V3h2M7 3v6h10V3M7 21v-8h10v8"/><path d="M14 3v4"/></>,
  discard: <><path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  copy: <><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/></>,
  upload: <path d="M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5"/>,
  check: <path d="m5 12 4 4L19 6"/>,
} satisfies Record<string, ReactNode>;
export function ActionIcon({
  name,
}: {
  name: keyof typeof shapes;
}) {
  return (
    <svg
      className="iop-toolbar-glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  );
}
