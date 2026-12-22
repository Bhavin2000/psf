import Link from "next/link";
export default function NotFound() { return <div className="flex flex-col items-start gap-3 py-10"><h1 className="text-2xl font-extrabold">Not found</h1><p className="text-soft">It may have been deleted.</p><Link href="/admin" className="font-bold text-brand">Back to the dashboard</Link></div>; }
