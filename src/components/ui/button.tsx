import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border-[1.5px] border-[#cfc9bc] bg-white text-ink hover:border-ink",
  inverse: "bg-white text-brand hover:bg-brand-tint",
};
const sizes = { sm: "min-h-10 px-4 text-sm", md: "min-h-12 px-5.5 text-[15px]", lg: "min-h-13.5 px-7 text-base" };

export type ButtonStyle = { variant?: keyof typeof variants; size?: keyof typeof sizes; className?: string };

export const buttonClass = ({ variant = "primary", size = "md", className }: ButtonStyle = {}) =>
  cn("inline-flex items-center justify-center gap-2 rounded-full py-2 text-center font-bold leading-tight transition-colors disabled:opacity-60", variants[variant], sizes[size], className);

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & ButtonStyle) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonStyle) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}
