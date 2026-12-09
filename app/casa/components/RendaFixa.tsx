"use client";

import { useState } from "react";
import { formatBRL, formatDate, parseBRL, todayISO } from "@/app/management/lib/format";
import { Empty, SectionHead } from "@/app/management/components/ui";
import type { Store, Who } from "../lib/data";
import { FIXED_KINDS, isExempt, project, timeLeft, type FixedIncome, type FixedKind } from "../lib/fixed";
import { uid, type Update } from "../lib/store";
import { MaturityColumns } from "./charts";

const pct = (v: number) => `${v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 })}%`;
const short = (iso: string) => formatDate(iso, { day: "2-digit", month: "2-digit", year: "numeric" });

export function RendaFixa({ s, update }: { s: Store; update: Update }) {
  const today = todayISO();
  const all = s.fixed.map((f) => ({ f, p: project(f, today) }));
  const active = all.filter((x) => !x.f.redeemed).sort((a, b) => a.f.maturity.localeCompare(b.f.maturity));
  const redeemed = all.filter((x) => x.f.redeemed);
  const ahead = active.filter((x) => !x.p.matured);
  const sum = (k: "now" | "net" | "gain") => active.reduce((t, x) => t + x.p[k], 0);
  const invested = active.reduce((t, x) => t + x.f.invested, 0);
  const next = ahead[0];

  const byYear = new Map<string, { label: string; value: number; items: { name: string; net: number; date: string }[] }>();
  for (const { f, p } of ahead) {
    const y = f.maturity.slice(0, 4);
    const b = byYear.get(y) ?? { label: y, value: 0, items: [] };
    b.value += p.net;
    b.items.push({ name: f.name, net: p.net, date: f.maturity });
    byYear.set(y, b);
  }

  const patch = (id: string, p: Partial<FixedIncome>) => update((st) => ({ ...st, fixed: st.fixed.map((f) => (f.id === id ? { ...f, ...p } : f)) }));
  const remove = (id: string) => update((st) => ({ ...st, fixed: st.fixed.filter((f) => f.id !== id) }));

  return (
    <>
      <SectionHead title="Renda fixa" description="Títulos prefixados: quando aplicaram, a taxa e quanto vão resgatar no vencimento." />

      <div className="mg-sheet cs-stats">
        <div><span>Aplicado</span><strong className="num">{formatBRL(invested)}</strong></div>
        <div><span>Vale hoje, na taxa</span><strong className="num">{formatBRL(sum("now"))}</strong></div>
        <div><span>Vão resgatar, líquido</span><strong className="num">{formatBRL(sum("net"))}</strong></div>
        <div><span>Vão ganhar, líquido</span><strong className="num mg-in">+ {formatBRL(sum("gain"))}</strong></div>
      </div>
      {next && (
        <p className="cs-hint num">
          Próximo vencimento: <b>{next.f.name}</b> em {short(next.f.maturity)}, {formatBRL(next.p.net)} líquido ({timeLeft(next.p.daysLeft)}).
        </p>
      )}

      <section className="mg-sheet cs-card" style={{ marginBottom: 24 }}>
        <h2>Quanto cai em cada ano</h2>
        <MaturityColumns data={[...byYear.values()].sort((a, b) => a.label.localeCompare(b.label))} />
      </section>

      <NewFixed s={s} update={update} />

      <div className="mg-group">
        <h2>Aplicações ({active.length})</h2>
        {active.length ? (
          <div className="cs-fixed">
            {active.map(({ f, p }) => (
              <article key={f.id} className={`mg-sheet cs-card ${p.matured ? "cs-fixed--due" : ""}`}>
                <div className="cs-fixed-top">
                  <div>
                    <strong>{f.name}</strong>
                    <div className="cs-who">
                      {f.kind}{f.issuer ? ` · ${f.issuer}` : ""} · em nome de {s.names[f.who]}
                      {f.reserveId && ` · conta para ${s.reserves.find((r) => r.id === f.reserveId)?.name ?? "uma reserva"}`}
                    </div>
                  </div>
                  <span className="cs-badge">{pct(f.rate)} a.a.</span>
                </div>

                <dl className="cs-fixed-grid num">
                  <div><dt>Aplicou</dt><dd>{formatBRL(f.invested)}<small>em {short(f.start)}</small></dd></div>
                  <div><dt>Resgata, líquido</dt><dd><b>{formatBRL(p.net)}</b><small>em {short(f.maturity)}</small></dd></div>
                  <div><dt>Bruto no vencimento</dt><dd>{formatBRL(p.gross)}</dd></div>
                  <div>
                    <dt>Imposto de renda</dt>
                    <dd>{p.ir ? <>− {formatBRL(p.tax)}<small>{pct(p.ir * 100)} do ganho</small></> : <>Isento<small>{f.kind} não paga IR</small></>}</dd>
                  </div>
                  <div><dt>Ganho líquido</dt><dd className="mg-in">+ {formatBRL(p.gain)}<small>{pct(p.netYear)} ao ano, já sem IR</small></dd></div>
                  <div><dt>Vale hoje, na taxa</dt><dd>{formatBRL(p.now)}</dd></div>
                </dl>

                <div className="mg-track" aria-hidden="true"><i style={{ width: `${p.progress * 100}%` }} /></div>
                <div className="cs-fixed-foot">
                  <span className="mg-sub" style={{ margin: 0 }}>
                    {p.matured ? `Venceu em ${short(f.maturity)}. O dinheiro já deve estar na conta.` : `${Math.round(p.progress * 100)}% do prazo · ${timeLeft(p.daysLeft)}`}
                  </span>
                  {p.matured ? (
                    <button type="button" className="mg-btn mg-btn--quiet" onClick={() => patch(f.id, { redeemed: true })}>Marcar como resgatado</button>
                  ) : (
                    <button type="button" className="mg-link" onClick={() => remove(f.id)} aria-label={`Remover ${f.name}`}>Remover</button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mg-sheet"><Empty>Nenhuma aplicação ainda. Use o formulário acima para lançar a primeira.</Empty></div>
        )}
      </div>

      {redeemed.length > 0 && (
        <div className="mg-group">
          <h2>Já resgatadas</h2>
          <div className="mg-sheet">
            <ul className="mg-list">
              {redeemed.map(({ f, p }) => (
                <li key={f.id}>
                  <span className="mg-grow">{f.name}<div className="cs-who">{formatBRL(f.invested)} → {formatBRL(p.net)} · venceu em {short(f.maturity)}</div></span>
                  <button type="button" className="mg-link" onClick={() => patch(f.id, { redeemed: false })}>Desfazer</button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <p className="cs-hint" style={{ maxWidth: 680 }}>
        Como a conta é feita: taxa ao ano sobre 252 dias úteis (descontando fins de semana e feriados nacionais), imposto de renda pela
        tabela regressiva sobre o ganho, LCI e LCA isentas. O valor vale para quem leva o título até o vencimento: no Tesouro Prefixado,
        vender antes sai pelo preço do dia, que pode ser maior ou menor. A taxa de custódia da B3 no Tesouro ainda não entra na conta.
      </p>
    </>
  );
}

function NewFixed({ s, update }: { s: Store; update: Update }) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<FixedKind>("CDB");
  const [issuer, setIssuer] = useState("");
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [start, setStart] = useState(todayISO());
  const [maturity, setMaturity] = useState("");
  const [who, setWho] = useState<Who>("a");
  const [reserveId, setReserveId] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const v = parseBRL(amount);
    const r = Number(rate.replace(",", ".").replace(/[^\d.]/g, ""));
    if (v === null) return setError("Digite quanto aplicou, por exemplo 5.000,00.");
    if (!r || r <= 0 || r > 100) return setError("Digite a taxa ao ano, por exemplo 13,5.");
    if (!maturity) return setError("Escolha a data de vencimento.");
    if (maturity <= start) return setError("O vencimento precisa ser depois da data da aplicação.");
    const f: FixedIncome = {
      id: uid(),
      name: name.trim() || `${kind}${issuer.trim() ? ` ${issuer.trim()}` : ""} ${maturity.slice(0, 4)}`,
      kind,
      issuer: issuer.trim() || undefined,
      who,
      invested: v,
      rate: r,
      start,
      maturity,
      reserveId: reserveId || undefined,
    };
    update((st) => ({ ...st, fixed: [...st.fixed, f] }));
    setName(""); setIssuer(""); setAmount(""); setRate(""); setMaturity(""); setError("");
  };

  return (
    <form className="mg-sheet mg-newgoal" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <h2 style={{ margin: "0 0 10px", fontSize: 15 }}>Nova aplicação</h2>
      <div className="mg-form" style={{ margin: 0 }}>
        <select className="mg-input mg-input--short" value={kind} onChange={(e) => setKind(e.target.value as FixedKind)} aria-label="Tipo de título">
          {FIXED_KINDS.map((k) => <option key={k}>{k}</option>)}
        </select>
        <input className="mg-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome (opcional), ex.: CDB 2 anos" aria-label="Nome" />
        {kind !== "Tesouro Prefixado" && (
          <input className="mg-input mg-input--short" value={issuer} onChange={(e) => setIssuer(e.target.value)} placeholder="Banco emissor" aria-label="Banco emissor" />
        )}
        <input className="mg-input mg-input--short num" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Aplicou R$" inputMode="decimal" aria-label="Valor aplicado" />
        <input className="mg-input mg-input--short num" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="Taxa % a.a." inputMode="decimal" aria-label="Taxa ao ano em %" />
      </div>
      <div className="mg-form" style={{ margin: "8px 0 0" }}>
        <label className="cs-field">Aplicou em<input type="date" className="mg-input" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label className="cs-field">Vence em<input type="date" className="mg-input" value={maturity} onChange={(e) => setMaturity(e.target.value)} /></label>
        <label className="cs-field">Em nome de
          <select className="mg-input" value={who} onChange={(e) => setWho(e.target.value as Who)}>
            <option value="a">{s.names.a}</option>
            <option value="b">{s.names.b}</option>
          </select>
        </label>
        <label className="cs-field">Conta para a reserva
          <select className="mg-input" value={reserveId} onChange={(e) => setReserveId(e.target.value)}>
            <option value="">Nenhuma</option>
            {s.reserves.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        <button type="submit" className="mg-btn" style={{ alignSelf: "flex-end" }}>Adicionar aplicação</button>
      </div>
      {isExempt(kind) && <p className="mg-sub" style={{ margin: "8px 0 0" }}>{kind} é isenta de imposto de renda.</p>}
      {error && <p role="alert" className="mg-out" style={{ margin: "8px 0 0", fontSize: 14 }}>{error}</p>}
    </form>
  );
}
