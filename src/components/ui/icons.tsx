import type { SVGProps } from "react";

const make = (path: React.ReactNode, defaults: SVGProps<SVGSVGElement> = {}) =>
  function Icon({ size = 20, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
    return (
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="shrink-0" {...defaults} {...props}>
        {path}
      </svg>
    );
  };

export const Check = make(<path d="M20 6 9 17l-5-5" />, { strokeWidth: 2.4 });
export const ChevronLeft = make(<path d="m15 18-6-6 6-6" />, { strokeWidth: 2.4 });
export const ChevronRight = make(<path d="m9 18 6-6-6-6" />);
export const ChevronDown = make(<path d="m6 9 6 6 6-6" />, { strokeWidth: 2.6 });
export const Close = make(<path d="M18 6 6 18M6 6l12 12" />);
export const Globe = make(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" /></>);
export const User = make(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>);
export const Heart = make(<path d="M12 21 4.2 13.5a5.5 5.5 0 0 1 7.8-7.8 5.5 5.5 0 0 1 7.8 7.8z" />, { fill: "currentColor", stroke: "none" });
export const Rupee = make(<path d="M6 4h12M6 9h12M14 4c3 0 4 2 4 4.5S16 13 13 13H6l8 7" />);
export const Box = make(<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8" />);
export const UserCheck = make(<><circle cx="9" cy="8" r="4" /><path d="M2 21c1-4 4-6 7-6s6 2 7 6M16 11l2 2 4-4" /></>);
export const Gift = make(<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9c-5 0-5-6-2-6 2 0 2 3 2 6 0-3 0-6 2-6 3 0 3 6-2 6" />);
export const File = make(<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" />);
export const Download = make(<path d="M12 4v11M7 11l5 5 5-5M5 20h14" />);
export const Chat = make(<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.4A8.5 8.5 0 1 1 21 12z" />);
export const Search = make(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>);
export const Minus = make(<path d="M5 12h14" />, { strokeWidth: 2.4 });
export const Plus = make(<path d="M5 12h14M12 5v14" />, { strokeWidth: 2.4 });
