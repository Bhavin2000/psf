"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import useSWR from "swr";
import { castVote } from "@/lib/actions/community";
import { fetcher } from "@/lib/client/use-event-stats";
import { percent } from "@/lib/format";
import type { PollResult } from "@/lib/types";
import { useLogin } from "../auth/auth-provider";
import { ButtonLink } from "../ui/button";
import { FormError } from "../ui/form";
import { Card, Pill, Progress } from "../ui/primitives";
import { authClient } from "@/lib/client/auth";

type Props = { id: string; question: string; closes: string; options: { key: string; label: string; votes: number }[] };

export function PollCard({ id, question, closes, options }: Props) {
  const t = useTranslations("poll");
  const e = useTranslations("events");
  const login = useLogin();
  const { data: session } = authClient.useSession();
  const start0: PollResult = { votes: Object.fromEntries(options.map((o) => [o.key, o.votes])), mine: null, open: true };
  // Keyed by person, so a vote shows up as "yours" right after logging in.
  const { data = start0, mutate } = useSWR<PollResult>([`/api/polls/${id}`, session?.user.id], ([url]: [string]) => fetcher<PollResult>(url), { fallbackData: start0, revalidateOnFocus: false });
  const [shown, voteNow] = useOptimistic(data, (s: PollResult, key: string) => ({ ...s, mine: key, votes: { ...s.votes, [key]: s.votes[key] + 1 } }));
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const total = Object.values(shown.votes).reduce((a, b) => a + b, 0);

  const vote = (key: string) => start(async () => {
    if (session) voteNow(key);
    try {
      const r = await castVote(id, key);
      if (r.ok) await mutate(r.result, { revalidate: false });
      else if (r.error === "login") login(() => vote(key));
      else setError(r.error);
    } catch { setError("network"); }
  });

  return (
    <Card className="flex flex-col gap-3 p-4.5 lg:p-6">
      <span className="flex items-center gap-2 text-xs font-extrabold text-[#6b3a0c]"><Pill tone="warm">{e("poll")}</Pill>{shown.open ? t("closes", { date: closes }) : t("closed")}</span>
      <b className="text-lg font-extrabold leading-snug">{question}</b>
      {shown.open && !shown.mine ? (
        <div className="flex flex-col gap-2">
          {options.map((o) => (
            <button key={o.key} type="button" disabled={busy} onClick={() => vote(o.key)} className="min-h-12 rounded-xl border-[1.5px] border-field px-4 text-left text-[15px] font-semibold hover:border-brand hover:bg-brand-tint">{o.label}</button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {options.map((o) => {
            const pct = percent(shown.votes[o.key], total);
            const mine = shown.mine === o.key;
            return (
              <div key={o.key} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-sm"><span className={mine ? "font-extrabold" : undefined}>{o.label}{mine && ` · ${t("yours")}`}</span><b>{pct}%</b></div>
                <Progress value={pct} className={mine ? undefined : "[&>div]:bg-[#9dbfa9]"} />
              </div>
            );
          })}
          <ButtonLink href="/donate?drive=general" variant="secondary" size="sm">{t("chipIn")}</ButtonLink>
        </div>
      )}
      <FormError error={error} />
      <span className="text-xs text-mute">{t("votes", { n: total })}</span>
    </Card>
  );
}
