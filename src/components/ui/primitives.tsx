import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Link } from "@/i18n/navigation";
import { Check, ChevronLeft } from "./icons";

export const Card = ({ className, ...p }: ComponentProps<"div">) => <div className={cn("rounded-[18px] border border-line bg-white", className)} {...p} />;

const pills = { green: "bg-brand-soft text-brand-ink", warm: "bg-warm text-warm-ink", sand: "bg-canvas text-ink" };
export const Pill = ({ tone = "green", className, children }: { tone?: keyof typeof pills; className?: string; children: ReactNode }) => (
  <span className={cn("inline-block w-fit whitespace-nowrap rounded-full px-2.75 py-1.25 text-xs font-bold", pills[tone], className)}>{children}</span>
);

export const Eyebrow = ({ className, children }: { className?: string; children: ReactNode }) => <span className={cn("eyebrow", className ?? "text-brand")}>{children}</span>;

export const H2 = ({ className, ...p }: ComponentProps<"h2">) => <h2 className={cn("text-xl font-extrabold leading-tight tracking-tight lg:text-[22px]", className)} {...p} />;

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("h-2 overflow-hidden rounded-full bg-track", className)}>
      <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

/** A real photo when there is one, a labelled box until then. Give it an aspect ratio with className. */
export function Photo({ src, alt, label, className, sizes = "(width >= 64rem) 50vw, 100vw", priority }: { src?: string | null; alt: string; label?: string; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <div className={cn("relative flex w-full items-center justify-center overflow-hidden bg-photo p-2 text-center text-[13px] font-semibold text-mute", className)}>
      {src ? <Image src={src} alt={alt} fill sizes={sizes} preload={priority} className="object-cover" /> : (label ?? alt)}
    </div>
  );
}

const tones = ["bg-[#fbe3cc] text-[#4a2e12]", "bg-[#dce7f5] text-[#1c2f4a]", "bg-brand-soft text-brand-ink", "bg-[#f1e1ec] text-[#4a1f3b]"];
export function Avatar({ text, index = 0, className }: { text: string; index?: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full font-extrabold", text === "?" ? "bg-[#ece9e2] text-[#4a504b]" : tones[index % tones.length], className)}>
      {text}
    </span>
  );
}
export const AvatarStack = ({ people, className = "size-7 text-[9px]" }: { people: string[]; className?: string }) => (
  <span className="flex shrink-0">
    {people.map((p, i) => <Avatar key={i} text={p} index={i} className={cn("border-2 border-white", i > 0 && "-ml-2", className)} />)}
  </span>
);

export const IconTile = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", className ?? "bg-brand-soft text-brand")}>{children}</span>
);

export const StatTile = ({ value, label, className }: { value: ReactNode; label: string; className?: string }) => (
  <div className={cn("flex flex-col gap-1 rounded-[18px] p-3.5 lg:p-5.5", className ?? "border border-line bg-white")}>
    <b className="text-[22px] font-extrabold tracking-tight text-brand lg:text-[34px] lg:leading-tight">{value}</b>
    <span className="text-xs text-mute lg:text-sm">{label}</span>
  </div>
);

export const Row = ({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) => (
  <div className={cn("flex justify-between gap-4 border-b border-hair py-2.75 text-[15px] last:border-0", className)}>
    <span>{label}</span>
    <span className="text-right">{children}</span>
  </div>
);

export const BackLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark">
    <ChevronLeft size={16} />{children}
  </Link>
);

export const SuccessMark = ({ className = "size-18" }: { className?: string }) => (
  <span className={cn("flex items-center justify-center rounded-full bg-brand-soft text-brand", className)}><Check size={34} /></span>
);

export const CheckLine = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("flex items-center gap-2.5", className)}><Check size={18} className="shrink-0 text-brand" />{children}</span>
);

/** White band at the top of a page: eyebrow, title, intro. */
export function PageHero({ eyebrow, title, intro, tone = "white", children }: { eyebrow: string; title: string; intro?: ReactNode; tone?: "white" | "cream"; children?: ReactNode }) {
  return (
    <section className={tone === "cream" ? "bg-cream" : "bg-white"}>
      <div className="wrap flex flex-col gap-3 py-6 lg:gap-3.5 lg:py-11">
        <Eyebrow className={tone === "cream" ? "text-warm-ink" : undefined}>{eyebrow}</Eyebrow>
        <h1 className="text-[30px] font-extrabold leading-[1.15] tracking-tight lg:text-[44px]">{title}</h1>
        {intro && <p className="max-w-160 text-[15px] leading-relaxed text-soft lg:text-lg">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export const Skeleton = ({ className }: { className?: string }) => <div aria-hidden="true" className={cn("animate-pulse rounded-[18px] bg-track/70 motion-reduce:animate-none", className)} />;
