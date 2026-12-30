"use client";
import Card from "@/components/Card";
import { api } from "@/lib/api";
import { Guard, Loading, PageHead, Status, useAction, useData } from "@/components/ui";
import { day } from "@/lib/constants";

function Wallet() {
  const { data, error, reload } = useData("/api/wallet");
  const [run, busy] = useAction();
  if (!data) return <Loading error={error} />;
  const redeem = (r) => run(async () => { await api("POST", "/api/redemptions", { rewardId: r.id }); await reload(); }, "Request sent. An admin will handle it.");
  const onHold = data.balance - data.available;
  return (
    <>
      <PageHead eyebrow="Wallet and rewards" title={`${data.balance} points.`} sub={onHold ? `${data.available} available · ${onHold} held for pending requests.` : "Earned from verified actions. Points have no cash value."} />
      <h2 className="h2 mb-3">Rewards catalogue</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {data.rewards.map((r) => (
          <Card key={r.id} className="flex flex-col">
            <span className="pill pill-amber self-start">{r.cost} pts</span>
            <h3 className="mt-3 font-bold">{r.name}</h3>
            <p className="mb-4 mt-1 flex-1 text-[13px] text-muted">{r.description}</p>
            <button className="btn btn-primary" disabled={busy || data.available < r.cost} onClick={() => redeem(r)}>
              {data.available < r.cost ? `Need ${r.cost - data.available} more` : "Redeem"}
            </button>
          </Card>
        ))}
      </div>
      <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
        <Card>
          <h2 className="h2">Transaction history</h2>
          <ul className="mt-3 divide-y divide-line">
            {data.transactions.length === 0 && <li className="py-3 text-sm text-muted">No transactions yet.</li>}
            {data.transactions.map((t) => (
              <li key={t.id} className="flex justify-between gap-3 py-3 text-sm">
                <span>{t.reason}<span className="block text-xs text-muted">{day(t.date)}</span></span>
                <b className={t.delta > 0 ? "text-brand" : "text-danger"}>{t.delta > 0 ? "+" : ""}{t.delta}</b>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="h2">Redemption requests</h2>
          <ul className="mt-3 divide-y divide-line">
            {data.redemptions.length === 0 && <li className="py-3 text-sm text-muted">No requests yet.</li>}
            {data.redemptions.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span>{r.name}<span className="block text-xs text-muted">{day(r.createdAt)} · {r.cost} pts{r.reason && ` · ${r.reason}`}</span></span>
                <Status value={r.status} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
export default () => <Guard><Wallet /></Guard>;
