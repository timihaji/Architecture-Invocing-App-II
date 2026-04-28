// templates.jsx — three invoice PDF preview templates (rendered in the preview rail)
const { useMemo: _useMemoTpl } = React;

function moneyLine(n) { return window.fmtMoney(n); }

function sampleLines(project, draft) {
  // build lines from phase picks
  const lines = [];
  project.phases.forEach((ph) => {
    const pick = draft.picks[ph.code];
    if (!pick || !pick.on) return;
    if (ph.method === "fixed") {
      const amount = ph.fee * (pick.claim - (ph.previously_billed / ph.fee * 100)) / 100;
      if (amount <= 0.005) return;
      const billedFrac = ph.previously_billed / ph.fee;
      const thisFrac = amount / ph.fee;
      lines.push({
        phase: `${ph.code} — ${ph.name}`,
        desc: `${ph.name} (${pick.claim}% total, ${Math.round((ph.previously_billed / ph.fee) * 100)}% previously)`,
        qty: `${pick.claim - Math.round((ph.previously_billed / ph.fee) * 100)}%`,
        rate: window.fmtMoney(ph.fee),
        amount,
        billingBar: { billedFrac, thisFrac, remainFrac: Math.max(0, 1 - billedFrac - thisFrac) },
      });
    } else {
      const hours = pick.hours ?? ph.hours_used ?? 0;
      if (hours <= 0) return;
      lines.push({
        phase: `${ph.code} — ${ph.name}`,
        desc: `${ph.name} · ${hours} hrs @ ${window.fmtMoney(ph.rate)}/hr`,
        qty: `${hours} hr`,
        rate: window.fmtMoney(ph.rate),
        amount: hours * ph.rate,
        billingBar: null,
      });
    }
  });
  if (draft.include_variations) {
    project.variations.forEach((v) => {
      const hours = v.hours_used || 0;
      lines.push({
        phase: `${v.code} — ${v.name}`,
        desc: `${v.name} · variation · ${hours} hrs`,
        qty: `${hours} hr`,
        rate: window.fmtMoney(v.rate),
        amount: hours * v.rate,
      });
    });
  }
  if (draft.include_expenses) {
    project.expenses.filter((e) => !e.invoiced).forEach((e) => {
      lines.push({
        phase: "Disbursements",
        desc: e.description,
        qty: "—",
        rate: window.fmtMoney(e.amount),
        amount: e.amount,
      });
    });
  }
  return lines;
}

function totals(lines) {
  const sub = lines.reduce((s, l) => s + l.amount, 0);
  const gst = sub * 0.10;
  return { sub, gst, total: sub + gst };
}

/* ── Template 1: "Atelier" — serif, editorial ───────────────────── */
function TplAtelier({ project, draft }) {
  const lines = sampleLines(project, draft);
  const t = totals(lines);
  return (
    <div className="paper" style={{ fontFamily: "'Fraunces', Georgia, serif", padding: "42px 36px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", marginBottom: 28, gap: 16 }}>
        <div>
          <div style={{ fontSize: 20, lineHeight: 1, fontWeight: 300, letterSpacing: "-0.02em" }}>Hajnady</div>
          <div style={{ fontSize: 7.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "#777", marginTop: 4, fontFamily: "Inter, sans-serif" }}>Architects</div>
          <div style={{ fontSize: 8, color: "#555", marginTop: 10, lineHeight: 1.5, fontFamily: "Inter, sans-serif" }}>
            Studio 4, 21 Enmore Rd<br/>Newtown NSW 2042<br/>ABN 45 123 456 789
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 26, fontWeight: 300, letterSpacing: "-0.02em", lineHeight: 1 }}>Tax Invoice</div>
          <div style={{ fontSize: 9, color: "#444", marginTop: 8, fontFamily: "Inter, sans-serif" }}>{draft.invoice_no}</div>
          <div style={{ fontSize: 8, color: "#888", marginTop: 4, fontFamily: "Inter, sans-serif" }}>Issued {window.fmtDate(draft.issue_date)} · Due {window.fmtDate(draft.due_date)}</div>
        </div>
      </div>

      <div style={{ borderTop: "0.5px solid #bbb", paddingTop: 16, marginBottom: 16, fontFamily: "Inter, sans-serif" }}>
        <div style={{ fontSize: 7.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "#888", marginBottom: 6 }}>To</div>
        <div style={{ fontSize: 10, fontWeight: 500, color: "#222" }}>{project.client}</div>
        <div style={{ fontSize: 9, color: "#555" }}>{project.site}</div>
      </div>
      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 9, color: "#555", marginBottom: 14 }}>
        <span style={{ color: "#888" }}>Re </span>
        <span style={{ color: "#222" }}>{project.job_number} · {project.name}</span>
      </div>

      <table style={{ width: "100%", fontSize: 8.5, borderCollapse: "collapse", fontFamily: "Inter, sans-serif" }}>
        <thead>
          <tr style={{ borderBottom: "0.5px solid #bbb" }}>
            <th style={{ textAlign:"left", padding:"8px 6px 8px 0", fontWeight:400, fontSize:7, letterSpacing:"0.12em", textTransform:"uppercase", color:"#888" }}>Description</th>
            <th style={{ textAlign:"right", padding:"8px 0", fontWeight:400, fontSize:7, letterSpacing:"0.12em", textTransform:"uppercase", color:"#888" }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i} style={{ borderBottom: "0.5px solid #eee" }}>
              <td style={{ padding: "10px 6px 10px 0", color: "#222", verticalAlign: "top" }}>
                <div style={{ fontSize: 9, color: "#222" }}>{l.phase}</div>
                <div style={{ fontSize: 8, color: "#777", marginTop: 2 }}>{l.desc}</div>
              </td>
              <td style={{ padding: "10px 0", textAlign: "right", verticalAlign: "top", fontVariantNumeric: "tabular-nums" }}>{moneyLine(l.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 16, display:"grid", gridTemplateColumns:"1fr auto", gap:8, fontFamily:"Inter, sans-serif", fontSize:9 }}>
        <div style={{ color: "#888" }}>Subtotal</div>
        <div style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.sub)}</div>
        <div style={{ color: "#888" }}>GST 10%</div>
        <div style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.gst)}</div>
      </div>
      <div style={{ marginTop: 14, paddingTop: 14, borderTop: "0.5px solid #bbb", display:"grid", gridTemplateColumns:"1fr auto", alignItems:"baseline" }}>
        <div style={{ fontSize: 10, fontFamily:"Inter, sans-serif", color:"#555" }}>Total due (AUD)</div>
        <div style={{ fontSize: 24, fontWeight: 300, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.total)}</div>
      </div>

      <div style={{ marginTop: 22, borderTop: "0.5px solid #eee", paddingTop: 12, fontFamily:"Inter, sans-serif", fontSize:8, color:"#666", display:"grid", gridTemplateColumns:"1fr 1fr", gap: 12 }}>
        <div>
          <div style={{ fontSize: 7, letterSpacing:"0.14em", textTransform:"uppercase", color:"#999", marginBottom:4 }}>Payment</div>
          Macquarie Bank<br/>BSB 182-182 · Acc 7832330<br/>Ref {draft.invoice_no}
        </div>
        <div style={{ color:"#888", textAlign:"right" }}>
          Net 30. Thank you.
        </div>
      </div>
    </div>
  );
}

/* ── Template 2: "Schedule" — precise, drafting-inspired ────────── */
function TplSchedule({ project, draft }) {
  const lines = sampleLines(project, draft);
  const t = totals(lines);
  return (
    <div className="paper" style={{ fontFamily: "'JetBrains Mono', monospace", padding: "34px 30px", fontSize: 8, color: "#222" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", paddingBottom: 12, borderBottom: "1px solid #222", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 7, letterSpacing: "0.2em", textTransform: "uppercase" }}>Hajnady Architects</div>
          <div style={{ fontSize: 14, letterSpacing: "-0.01em", marginTop: 10, fontFamily: "Inter, sans-serif", fontWeight: 500 }}>Invoice</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 8 }}>
          <div>No. {draft.invoice_no}</div>
          <div style={{ color: "#888", marginTop: 2 }}>Date {window.fmtDate(draft.issue_date)}</div>
          <div style={{ color: "#888" }}>Due {window.fmtDate(draft.due_date)}</div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, fontSize: 7.5, marginBottom: 16 }}>
        <div>
          <div style={{ color: "#888", letterSpacing: "0.14em", textTransform: "uppercase" }}>Client</div>
          <div style={{ marginTop: 4, fontFamily: "Inter, sans-serif", fontSize: 9 }}>{project.client}</div>
          <div style={{ color: "#666", fontFamily: "Inter, sans-serif", fontSize: 8.5 }}>{project.site}</div>
        </div>
        <div>
          <div style={{ color: "#888", letterSpacing: "0.14em", textTransform: "uppercase" }}>Project</div>
          <div style={{ marginTop: 4, fontFamily: "Inter, sans-serif", fontSize: 9 }}>{project.job_number}</div>
          <div style={{ color: "#666", fontFamily: "Inter, sans-serif", fontSize: 8.5 }}>{project.name}</div>
        </div>
        <div>
          <div style={{ color: "#888", letterSpacing: "0.14em", textTransform: "uppercase" }}>Period</div>
          <div style={{ marginTop: 4, fontFamily: "Inter, sans-serif", fontSize: 9 }}>Apr 2026</div>
          <div style={{ color: "#666", fontFamily: "Inter, sans-serif", fontSize: 8.5 }}>01.04 → 15.04</div>
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 8 }}>
        <thead>
          <tr style={{ borderTop: "1px solid #222", borderBottom: "1px solid #222" }}>
            <th style={{ textAlign:"left", padding:"6px 4px 6px 0", width: 18, fontWeight: 400, color:"#888" }}>#</th>
            <th style={{ textAlign:"left", padding:"6px 4px", fontWeight: 400, color:"#888" }}>Phase</th>
            <th style={{ textAlign:"left", padding:"6px 4px", fontWeight: 400, color:"#888", fontFamily: "Inter, sans-serif" }}>Description</th>
            <th style={{ textAlign:"right", padding:"6px 4px", fontWeight: 400, color:"#888" }}>Qty</th>
            <th style={{ textAlign:"right", padding:"6px 0 6px 4px", fontWeight: 400, color:"#888" }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i} style={{ borderBottom: "1px dashed #ccc" }}>
              <td style={{ padding: "8px 4px 8px 0", color: "#999" }}>{String(i+1).padStart(2,"0")}</td>
              <td style={{ padding: "8px 4px", verticalAlign:"top", whiteSpace: "nowrap" }}>{l.phase.split(" — ")[0]}</td>
              <td style={{ padding: "8px 4px", verticalAlign:"top", fontFamily: "Inter, sans-serif", fontSize: 8.5 }}>
                <div>{l.phase.split(" — ")[1] || l.phase}</div>
                <div style={{ color:"#888", fontSize: 7.5, marginTop: 2 }}>{l.desc}</div>
              </td>
              <td style={{ padding: "8px 4px", textAlign: "right", verticalAlign:"top" }}>{l.qty}</td>
              <td style={{ padding: "8px 0 8px 4px", textAlign: "right", verticalAlign:"top" }}>{moneyLine(l.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan={3}></td>
            <td style={{ padding: "10px 4px", textAlign:"right", color:"#888" }}>Subtotal</td>
            <td style={{ padding: "10px 0 10px 4px", textAlign:"right" }}>{moneyLine(t.sub)}</td>
          </tr>
          <tr><td colSpan={3}></td>
            <td style={{ padding: "0 4px 10px", textAlign:"right", color:"#888" }}>GST 10%</td>
            <td style={{ padding: "0 0 10px 4px", textAlign:"right" }}>{moneyLine(t.gst)}</td>
          </tr>
          <tr style={{ borderTop: "2px solid #222" }}>
            <td colSpan={3}></td>
            <td style={{ padding: "10px 4px 0", textAlign:"right", fontFamily:"Inter, sans-serif", fontSize: 10 }}>Total AUD</td>
            <td style={{ padding: "10px 0 0 4px", textAlign:"right", fontSize: 13, fontFamily: "Inter, sans-serif", fontWeight: 500 }}>{moneyLine(t.total)}</td>
          </tr>
        </tfoot>
      </table>

      <div style={{ marginTop: 20, paddingTop: 12, borderTop: "1px solid #ddd", fontSize: 7.5, color:"#777" }}>
        EFT · Macquarie · BSB 182-182 · Acc 7832330 · Ref {draft.invoice_no} · Net 30 days.
      </div>
    </div>
  );
}

/* ── Template 3: "Column" — editorial, bold headline ─────────────── */
function TplColumn({ project, draft }) {
  const lines = sampleLines(project, draft);
  const t = totals(lines);
  return (
    <div className="paper" style={{ fontFamily: "Inter, sans-serif", padding: "40px 32px", fontSize: 9, color: "#222" }}>
      <div style={{ fontSize: 7.5, letterSpacing: "0.2em", textTransform: "uppercase", color: "#888", marginBottom: 8 }}>Hajnady · Invoice {draft.invoice_no}</div>
      <div style={{ fontFamily: "'Instrument Serif', 'Fraunces', Georgia, serif", fontWeight: 400, fontSize: 34, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 2 }}>
        {window.fmtMoney(t.total)}
      </div>
      <div style={{ fontSize: 8, color: "#888", marginBottom: 24 }}>due to Hajnady by {window.fmtDate(draft.due_date)}</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, paddingTop: 14, borderTop: "1px solid #222", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 7, letterSpacing:"0.16em", textTransform:"uppercase", color:"#888" }}>Billed to</div>
          <div style={{ marginTop: 4 }}>{project.client}</div>
          <div style={{ color:"#666", fontSize: 8.5 }}>{project.site}</div>
        </div>
        <div>
          <div style={{ fontSize: 7, letterSpacing:"0.16em", textTransform:"uppercase", color:"#888" }}>Project</div>
          <div style={{ marginTop: 4 }}>{project.name}</div>
          <div style={{ color:"#666", fontSize: 8.5 }}>{project.job_number}</div>
        </div>
        <div>
          <div style={{ fontSize: 7, letterSpacing:"0.16em", textTransform:"uppercase", color:"#888" }}>From</div>
          <div style={{ marginTop: 4 }}>Hajnady Architects</div>
          <div style={{ color:"#666", fontSize: 8.5 }}>Newtown NSW · ABN 45 123 456 789</div>
        </div>
      </div>

      <div style={{ display: "grid", gap: 0 }}>
        <div style={{ display:"grid", gridTemplateColumns: "1.2fr 2fr 70px", gap: 12, padding: "0 0 8px", borderBottom: "1px solid #222", fontSize: 7, letterSpacing:"0.14em", textTransform:"uppercase", color:"#888" }}>
          <div>Phase</div><div>Description</div><div style={{ textAlign:"right" }}>Amount</div>
        </div>
        {lines.map((l, i) => (
          <div key={i} style={{ display:"grid", gridTemplateColumns: "1.2fr 2fr 70px", gap: 12, padding: "12px 0", borderBottom: "1px solid #eee", alignItems:"baseline" }}>
            <div>
              <div style={{ fontFamily:"'Instrument Serif', Georgia, serif", fontSize: 14, letterSpacing:"-0.01em" }}>{l.phase.split(" — ")[0]}</div>
              <div style={{ fontSize: 7.5, color:"#888", marginTop: 1 }}>{l.phase.split(" — ")[1] || ""}</div>
            </div>
            <div style={{ color:"#444", fontSize: 8.5 }}>{l.desc}</div>
            <div style={{ textAlign:"right", fontFamily:"'Instrument Serif', Georgia, serif", fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{moneyLine(l.amount)}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20, display:"grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
        <div style={{ color: "#888", fontSize: 8 }}>Subtotal</div>
        <div style={{ textAlign:"right", fontSize: 9, fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.sub)}</div>
        <div style={{ color: "#888", fontSize: 8 }}>GST 10%</div>
        <div style={{ textAlign:"right", fontSize: 9, fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.gst)}</div>
        <div style={{ color: "#222", fontSize: 8, borderTop: "1px solid #222", paddingTop: 8, marginTop: 4 }}>Total AUD</div>
        <div style={{ textAlign:"right", fontSize: 13, fontFamily:"'Instrument Serif', Georgia, serif", borderTop: "1px solid #222", paddingTop: 8, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.total)}</div>
      </div>

      <div style={{ marginTop: 20, fontSize: 7.5, color:"#888" }}>
        Pay by EFT · Macquarie · BSB 182-182 · Acc 7832330 · Ref {draft.invoice_no}
      </div>
    </div>
  );
}

/* ── Template 4: "Visual" — bar-based line items ────────────────── */
function TplVisual({ project, draft }) {
  const lines = sampleLines(project, draft);
  const t = totals(lines);

  return (
    <div className="paper" style={{ fontFamily: "Inter, sans-serif", padding: "40px 34px", color: "#1a1a1a" }}>
      {/* Header */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, paddingBottom: 16, borderBottom: "1px solid #111", marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 7, letterSpacing: "0.18em", textTransform: "uppercase", color: "#888" }}>Tax Invoice</div>
          <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Hajnady</div>
          <div style={{ fontSize: 8, color: "#666", marginTop: 8, lineHeight: 1.5 }}>
            Studio 4, 21 Enmore Rd, Newtown · ABN 45 123 456 789
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 9, fontWeight: 500 }}>{draft.invoice_no}</div>
          <div style={{ fontSize: 8, color: "#666", marginTop: 2 }}>Issued {window.fmtDate(draft.issue_date)}</div>
          <div style={{ fontSize: 8, color: "#666" }}>Due {window.fmtDate(draft.due_date)}</div>
        </div>
      </div>

      {/* Client strip */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24, fontSize: 8 }}>
        <div>
          <div style={{ fontSize: 7, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: 4 }}>Billed to</div>
          <div style={{ fontSize: 10, fontWeight: 500, color: "#111" }}>{project.client}</div>
          <div style={{ fontSize: 8, color: "#666", marginTop: 2 }}>{project.site}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 7, letterSpacing: "0.14em", textTransform: "uppercase", color: "#999", marginBottom: 4 }}>Project</div>
          <div style={{ fontSize: 10, fontWeight: 500, color: "#111" }}>{project.job_number}</div>
          <div style={{ fontSize: 8, color: "#666", marginTop: 2 }}>{project.name}</div>
        </div>
      </div>

      {/* Headline total + bar overview */}
      {(() => {
        const agreed = project.phases.reduce((s, p) => s + (p.method === "fixed" ? p.fee : (p.hours_budget * p.rate)), 0);
        const previously = project.phases.reduce((s, p) => s + (p.previously_billed || 0), 0);
        const thisInv = t.sub;
        const remaining = Math.max(0, agreed - previously - thisInv);
        const prevPct = (previously / agreed) * 100;
        const thisPct = (thisInv / agreed) * 100;
        const remPct = Math.max(0, 100 - prevPct - thisPct);
        return (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 7, letterSpacing: "0.16em", textTransform: "uppercase", color: "#888", marginBottom: 8 }}>This invoice</div>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.total)}</div>
              <div style={{ fontSize: 8, color: "#666" }}>incl. GST · AUD</div>
            </div>
            {/* Previously billed / This invoice / Remaining */}
            <div style={{ display: "flex", height: 10, border: "0.75px solid #111", background: "#fff" }}>
              <div style={{ width: `${prevPct}%`, background: "#bdbdbd" }} title={`Previously billed ${moneyLine(previously)}`} />
              <div style={{ width: `${thisPct}%`, background: "#111" }} title={`This invoice ${moneyLine(thisInv)}`} />
              <div style={{ width: `${remPct}%`, background: "transparent" }} title={`Remaining ${moneyLine(remaining)}`} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", fontSize: 7, color: "#666", marginTop: 6, gap: 8 }}>
              <div>
                <span style={{ display:"inline-block", width:8, height:8, background:"#bdbdbd", border:"0.5px solid #111", marginRight:5, verticalAlign:"-1px" }} />
                Previously billed <span style={{ fontVariantNumeric:"tabular-nums", color:"#111" }}>{moneyLine(previously)}</span>
              </div>
              <div>
                <span style={{ display:"inline-block", width:8, height:8, background:"#111", marginRight:5, verticalAlign:"-1px" }} />
                This invoice <span style={{ fontVariantNumeric:"tabular-nums", color:"#111" }}>{moneyLine(thisInv)}</span>
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={{ display:"inline-block", width:8, height:8, background:"#fff", border:"0.5px solid #111", marginRight:5, verticalAlign:"-1px" }} />
                Remaining <span style={{ fontVariantNumeric:"tabular-nums", color:"#111" }}>{moneyLine(remaining)}</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Line items as bars */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 7, letterSpacing: "0.16em", textTransform: "uppercase", color: "#888", marginBottom: 10, paddingBottom: 8, borderBottom: "0.5px solid #ccc" }}>
          Breakdown
        </div>
        {lines.map((l, i) => {
          const bb = l.billingBar;
          return (
            <div key={i} style={{ padding: "10px 0", borderBottom: i === lines.length - 1 ? "0" : "0.5px solid #eee" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "baseline", marginBottom: 6 }}>
                <div>
                  <div style={{ fontSize: 9, fontWeight: 500, color: "#111" }}>{l.phase}</div>
                  <div style={{ fontSize: 7.5, color: "#888", marginTop: 1 }}>{l.desc}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{moneyLine(l.amount)}</div>
                </div>
              </div>
              {bb ? (
                <div style={{ display: "flex", height: 6, border: "0.75px solid #111", background: "#fff" }}>
                  <div style={{ width: `${bb.billedFrac * 100}%`, background: "#bdbdbd", flexShrink: 0 }} title="Previously billed" />
                  <div style={{ width: `${bb.thisFrac * 100}%`, background: "#111", flexShrink: 0 }} title="This invoice" />
                  <div style={{ flex: 1, background: "#fff" }} title="Remaining" />
                </div>
              ) : (
                <div style={{ height: 6, border: "0.75px solid #111", background: "#111" }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Totals */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 6, paddingTop: 12, borderTop: "0.5px solid #ccc", fontSize: 8.5 }}>
        <div style={{ color: "#777" }}>Subtotal</div>
        <div style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.sub)}</div>
        <div style={{ color: "#777" }}>GST 10%</div>
        <div style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{moneyLine(t.gst)}</div>
        <div style={{ color: "#111", fontWeight: 600, paddingTop: 6, borderTop: "0.5px solid #ccc", marginTop: 4 }}>Total due</div>
        <div style={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums", paddingTop: 6, borderTop: "0.5px solid #ccc", marginTop: 4 }}>{moneyLine(t.total)}</div>
      </div>

      <div style={{ marginTop: 20, fontSize: 7.5, color: "#888", display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
        <div>EFT · Macquarie · BSB 182-182 · Acc 7832330 · Ref {draft.invoice_no}</div>
        <div>Net 30</div>
      </div>
    </div>
  );
}

Object.assign(window, { TplAtelier, TplSchedule, TplColumn, TplVisual, sampleLines, totals });
