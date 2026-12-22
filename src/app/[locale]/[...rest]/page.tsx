import { notFound } from "next/navigation";

/** Unknown addresses inside a language get the designed "not found" page. */
export const generateStaticParams = () => [{ rest: ["404"] }];
export default function CatchAll() { notFound(); }
