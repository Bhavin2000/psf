import Link from "next/link";
import type { ComponentProps } from "react";
import { buttonClass, type ButtonStyle } from "../ui/button";

/** Button-shaped link inside /admin. (The one in ui/button adds the language to the address.) */
export const ButtonLink = ({ variant, size = "sm", className, ...p }: ComponentProps<typeof Link> & ButtonStyle) => <Link className={buttonClass({ variant, size, className })} {...p} />;
