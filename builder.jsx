// builder.jsx — the hero invoice drafting flow with preview rail
const { useState: _useStateB, useMemo: _useMemoB, useRef: _useRefB } = React;

/* ── Track slider: click / drag anywhere on the track ─────────────── */
function TrackSlider({ value, min, max, step = 1, onChange, renderBefore, renderOverlay, renderMarker, handleAt, absoluteRange }) {
  const trackRef = _useRefB(null);
  const [dragging, setDragging] = _useStateB(false);

  // If absoluteRange is set, the handle & pointer both operate in 0..absoluteRange coords;
  // values outside [min,max] are clamped. Used when the visual track spans a wider range than
  // the editable value range (e.g. slider edits claim% inside [billed..100] but handle sits
  // at its absolute % on a 0..100 track).
  const lo = absoluteRange ? 0 : min;
  const hi = absoluteRange ? absoluteRange : max;

  function posToValue(clientX) {
    const el = trackRef.current;
    if (!el) return value;
    const rect = el.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const raw = lo + t * (hi - lo);
    const clamped = Math.min(max, Math.max(min, raw));
    return Math.round(clamped / step) * step;
  }
  function onPointerDown(e) {
    setDragging(true);
    onChange(posToValue(e.clientX));
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    if (!dragging) return;
    onChange(posToValue(e.clientX));
  }
  function onPointerUp(e) {
    setDragging(false);
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch(_) {}
  }

  const pct = typeof handleAt === "number"
    ? handleAt
    : ((value - min) / Math.max(1, (max - min))) * 100;

  return (
    <div
      ref={trackRef}
      className={`tslider ${dragging ? "is-drag" : ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {renderBefore && renderBefore()}
      {renderOverlay && renderOverlay(pct)}
      <div className="tslider-handle" style={{ left: `${pct}%` }} />
      {renderMarker && renderMarker()}
    </div>
  );
}

function Builder({ project, draft, setDraft }) {
  const { TplAtelier, TplSchedule, TplColumn, TplVisual, sampleLines, totals } = window;

  function setPick(code, patch) {
    setDraft((d) => ({ ...d, picks: { ...d.picks, [code]: { ...d.picks[code], ...patch } } }));
  }

  const lines = sampleLines(project, draft);
  const t = totals(lines);

  const Template = draft.template === "atelier" ? TplAtelier
                 : draft.template === "schedule" ? TplSchedule
                 : draft.template === "visual" ? TplVisual
                 : TplColumn;

  // Summary metrics
  const selectedCount = Object.values(draft.picks).filter(p => p.on).length;
  const totalPhases = project.phases.length;
  const agreedFee = project.phases.reduce((s, p) => s + (p.method === "fixed" ? p.fee : (p.hours_budget * p.rate)), 0);
  const previouslyBilled = project.phases.reduce((s, p) => s + (p.previously_billed || 0), 0);
  const thisInvoiceSub = t.sub;
  const afterThis = previouslyBilled + thisInvoiceSub;

  // Date helpers
  const issueDate = draft.issue_date ? new Date(draft.issue_date) : new Date();
  const dueDate = draft.due_date ? new Date(draft.due_date) : new Date();
  const daysTerm = Math.round((dueDate - issueDate) / 86400000);

  return (
    <div className="fade-in">
      <div className="builder">
        {/* Editor column */}
        <div className="builder-editor">
          {/* ── Summary strip ─────────────────────────────────────── */}
          <div className="draft-summary">
            <div className="ds-row">
              <div className="ds-cell">
                <div className="mono-label">Draft</div>
                <div className="ds-val num">{draft.invoice_no}</div>
              </div>
              <div className="ds-cell">
                <div className="mono-label">To</div>
                <div className="ds-val">{project.client}</div>
              </div>
              <div className="ds-cell">
                <div className="mono-label">This invoice</div>
                <div className="ds-val num is-lead">{window.fmtMoney(t.total, { pennies:false })}</div>
              </div>
            </div>

            {/* Composition bar vs agreed fee */}
            <div className="ds-bar" title={`Previously billed ${window.fmtMoney(previouslyBilled,{pennies:false})} · this invoice ${window.fmtMoney(thisInvoiceSub,{pennies:false})} · remaining ${window.fmtMoney(Math.max(0, agreedFee-afterThis),{pennies:false})}`}>
              <div className="ds-seg ds-seg--prev" style={{ width: `${(previouslyBilled / agreedFee) * 100}%` }} />
              <div className="ds-seg ds-seg--this" style={{ width: `${Math.min(100 - (previouslyBilled/agreedFee)*100, (thisInvoiceSub/agreedFee)*100)}%` }} />
            </div>
            <div className="ds-legend">
              <span><span className="sw sw-prev" /> Previously billed <b className="num">{window.fmtMoney(previouslyBilled,{pennies:false})}</b></span>
              <span><span className="sw sw-this" /> This invoice <b className="num">{window.fmtMoney(thisInvoiceSub,{pennies:false})}</b></span>
              <span className="ds-muted">of <b className="num">{window.fmtMoney(agreedFee,{pennies:false})}</b> agreed · {Math.round((afterThis/agreedFee)*100)}% after send</span>
            </div>
          </div>

          {/* ── Dates row (compact, not a full section) ──────────── */}
          <div className="meta-row">
            <div className="field">
              <label>Invoice no.</label>
              <input value={draft.invoice_no} onChange={(e) => setDraft(d => ({ ...d, invoice_no: e.target.value }))} />
            </div>
            <div className="field">
              <label>Issue date</label>
              <input type="date" value={draft.issue_date} onChange={(e) => setDraft(d => ({ ...d, issue_date: e.target.value }))} />
            </div>
            <div className="field">
              <label>Due date <span style={{ color:"var(--faint)" }}>· Net {Math.max(0, daysTerm)}</span></label>
              <input type="date" value={draft.due_date} onChange={(e) => setDraft(d => ({ ...d, due_date: e.target.value }))} />
            </div>
          </div>

          {/* Phase picker */}
          <window.SectionHead n="01" title="Phases to bill" meta={`${selectedCount} of ${totalPhases} selected`} />

          {selectedCount === 0 && (
            <div className="empty-phases">
              <div className="ep-mark">+</div>
              <div>
                <div className="ep-title">Pick a phase to start</div>
                <div className="ep-meta">Tick a phase below, then drag the claim bar to set how much to bill. Previously billed amounts are shaded; your claim extends from there.</div>
              </div>
            </div>
          )}

          <div className="phase-picker">
            {project.phases.map((ph) => {
              const pick = draft.picks[ph.code] || { on: false };
              const isHourly = ph.method === "hourly";
              const billedPct = isHourly ? 0 : Math.round((ph.previously_billed / ph.fee) * 100);
              const amount = pick.on
                ? (isHourly
                    ? (pick.hours ?? ph.hours_used ?? 0) * ph.rate
                    : ph.fee * ((pick.claim ?? billedPct) - billedPct) / 100)
                : 0;
              return (
                <div key={ph.code} className={`phase-card ${pick.on ? "is-on" : "is-off"}`}>
                  <button className="check" aria-label="Toggle" onClick={() => setPick(ph.code, { on: !pick.on, claim: pick.claim ?? (isHourly ? 0 : Math.min(100, billedPct + 20)), hours: pick.hours ?? (isHourly ? (ph.hours_used || 0) : 0), mode: pick.mode ?? (isHourly ? "amount" : "percent") })} />
                  <div className="name">
                    <div className="title">{ph.code} · {ph.name}</div>
                    <div className="meta">
                      {isHourly
                        ? `Hourly · ${window.fmtMoney(ph.rate)}/hr · ${ph.hours_used}/${ph.hours_budget}h used`
                        : `Fixed ${window.fmtMoney(ph.fee, { pennies:false })} · ${billedPct}% previously billed`}
                    </div>
                  </div>

                  {!isHourly && pick.on && (
                    <div className="phase-slider">
                      <TrackSlider
                        value={pick.claim ?? billedPct}
                        min={billedPct}
                        max={100}
                        step={1}
                        absoluteRange={100}
                        onChange={(v) => setPick(ph.code, { claim: v })}
                        handleAt={pick.claim ?? billedPct}
                        renderBefore={() => (
                          <>
                            <div className="done" style={{ width: `${billedPct}%` }} />
                            <div className="claim" style={{ left: `${billedPct}%`, width: `${Math.max(0, (pick.claim ?? billedPct) - billedPct)}%` }} />
                            <div className="marker" style={{ left: `${ph.progress}%` }} title={`Actual progress ${ph.progress}%`} />
                          </>
                        )}
                      />
                      <div className="range">
                        <span>Billed {billedPct}%</span>
                        <span style={{ color: "var(--faint)" }}>Progress {ph.progress}%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  )}
                  {isHourly && pick.on && (
                    <div className="phase-slider">
                      <TrackSlider
                        value={pick.hours ?? ph.hours_used ?? 0}
                        min={0}
                        max={ph.hours_budget}
                        step={0.5}
                        onChange={(v) => setPick(ph.code, { hours: v })}
                        handleAt={Math.min(100, ((pick.hours ?? ph.hours_used ?? 0) / ph.hours_budget) * 100)}
                        renderBefore={() => (
                          <div className="claim" style={{ left: 0, width: `${Math.min(100, ((pick.hours ?? ph.hours_used ?? 0) / ph.hours_budget) * 100)}%` }} />
                        )}
                      />
                      <div className="range">
                        <span>0h</span>
                        <span className="active">{pick.hours ?? ph.hours_used ?? 0}h to bill</span>
                        <span>{ph.hours_budget}h budget</span>
                      </div>
                    </div>
                  )}
                  {!pick.on && <div />}

                  {/* Editable amount with $/% toggle */}
                  {pick.on ? (
                    <div className="amount-edit">
                      {!isHourly && (
                        <div className="unit-toggle" role="tablist">
                          <button className={(pick.mode ?? "percent") === "percent" ? "on" : ""} onClick={() => setPick(ph.code, { mode: "percent" })}>%</button>
                          <button className={(pick.mode ?? "percent") === "amount" ? "on" : ""} onClick={() => setPick(ph.code, { mode: "amount" })}>$</button>
                        </div>
                      )}
                      <div className="amount-row">
                        {(isHourly || (pick.mode ?? "percent") === "amount") && <span className="amount-pre">$</span>}
                        <input
                          type="number"
                          className="amount-input num"
                          value={
                            isHourly
                              ? Math.round(((pick.hours ?? ph.hours_used ?? 0) * ph.rate) * 100) / 100
                              : (pick.mode ?? "percent") === "percent"
                                ? Math.max(0, (pick.claim ?? billedPct) - billedPct)
                                : Math.round(amount * 100) / 100
                          }
                          step={isHourly ? 1 : (pick.mode ?? "percent") === "percent" ? 1 : 100}
                          min={0}
                          onChange={(e) => {
                            const v = Number(e.target.value) || 0;
                            if (isHourly) {
                              setPick(ph.code, { hours: ph.rate > 0 ? Math.max(0, v / ph.rate) : 0 });
                            } else if ((pick.mode ?? "percent") === "percent") {
                              setPick(ph.code, { claim: Math.min(100, billedPct + Math.max(0, v)) });
                            } else {
                              const pct = ph.fee > 0 ? (v / ph.fee) * 100 : 0;
                              setPick(ph.code, { claim: Math.min(100, billedPct + Math.max(0, pct)) });
                            }
                          }}
                        />
                        {!isHourly && (pick.mode ?? "percent") === "percent" && <span className="amount-post">%</span>}
                      </div>
                      <div className="amount-sub num">{isHourly ? `${(pick.hours ?? ph.hours_used ?? 0)}h` : window.fmtMoney(amount, { pennies:false })}</div>
                    </div>
                  ) : (
                    <div className="amount num" style={{ color:"var(--faint)" }}>—</div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick actions: select common flows */}
          <div className="quick-actions">
            <button className="qa" onClick={() => {
              const nextPicks = {};
              project.phases.forEach(ph => {
                if (ph.method === "fixed" && ph.progress > Math.round((ph.previously_billed/ph.fee)*100)) {
                  nextPicks[ph.code] = { on: true, claim: ph.progress, mode: "percent" };
                } else if (ph.method === "hourly" && ph.hours_used > 0) {
                  nextPicks[ph.code] = { on: true, hours: ph.hours_used, mode: "amount" };
                } else {
                  nextPicks[ph.code] = { on: false };
                }
              });
              setDraft(d => ({ ...d, picks: nextPicks }));
            }}>Claim all work to date</button>
            <button className="qa" onClick={() => {
              const nextPicks = {};
              project.phases.forEach(ph => { nextPicks[ph.code] = { on: false }; });
              setDraft(d => ({ ...d, picks: nextPicks }));
            }}>Clear</button>
          </div>

          {/* Extras */}
          <window.SectionHead n="02" title="Extras" meta="variations & expenses" />
          <div className="extras">
            <div className={`phase-card extras-row ${draft.include_variations ? "is-on" : "is-off"}`}>
              <button className="check" aria-label="Toggle"
                onClick={() => setDraft(d => ({ ...d, include_variations: !d.include_variations }))} />
              <div className="name">
                <div className="title">Variations</div>
                <div className="meta">V1 · Council RFI · 3.5 hrs @ $220/hr</div>
              </div>
              <div className="extras-count">1 item</div>
              <div className="amount num" style={{ color: draft.include_variations ? "var(--ink)" : "var(--faint)" }}>
                {draft.include_variations ? window.fmtMoney(3.5 * 220, { pennies:false }) : "—"}
              </div>
            </div>

            <div className={`phase-card extras-row ${draft.include_expenses ? "is-on" : "is-off"}`}>
              <button className="check" aria-label="Toggle"
                onClick={() => setDraft(d => ({ ...d, include_expenses: !d.include_expenses }))} />
              <div className="name">
                <div className="title">Reimbursable expenses</div>
                <div className="meta">2 uninvoiced · Council fees, survey</div>
              </div>
              <div className="extras-count">2 items</div>
              <div className="amount num" style={{ color: draft.include_expenses ? "var(--ink)" : "var(--faint)" }}>
                {draft.include_expenses ? window.fmtMoney(1830, { pennies:false }) : "—"}
              </div>
            </div>

            <div className="phase-card extras-row is-on" style={{ opacity: 0.75 }}>
              <div className="check-auto" title="Auto-attached" />
              <div className="name">
                <div className="title">Outstanding time entries</div>
                <div className="meta">5 entries · 12 hrs · auto-attached to F and C</div>
              </div>
              <div className="extras-count">auto</div>
              <div className="amount num" style={{ color: "var(--muted)", fontSize: 13, fontFamily: "var(--ff-mono)", letterSpacing: "0.04em" }}>included</div>
            </div>
          </div>

          {/* Totals */}
          <div className="totals">
            <div className="totals-row"><div className="lbl">Subtotal</div><div className="val num">{window.fmtMoney(t.sub)}</div></div>
            <div className="totals-row"><div className="lbl">GST 10%</div><div className="val num">{window.fmtMoney(t.gst)}</div></div>
            <div className="totals-row total"><div className="lbl">Total due</div><div className="val num">{window.fmtMoney(t.total)}</div></div>
          </div>

          {/* Notes */}
          <div style={{ marginTop: 56 }}>
            <div className="mono-label" style={{ marginBottom: 10 }}>Notes to client</div>
            <textarea
              rows={3}
              placeholder="Thanks for the continued work on the Studio Renovation. Next milestone: 50% Design Development review on 2 May."
              style={{ width: "100%", border: 0, borderBottom: "1px solid var(--rule)", padding: "8px 0", background:"transparent", fontFamily:"inherit", fontSize: 14, outline:"none", resize:"vertical", color:"var(--ink)" }}
            />
          </div>

          <div className="send-block">
            <div className="send-left">
              <div className="mono-label" style={{ marginBottom: 8 }}>Review before sending</div>
              <div className="send-list">
                <div><span className="dot" />Issues <b>{draft.invoice_no}</b> to <b>{project.client}</b></div>
                <div><span className="dot" />{selectedCount} phase{selectedCount===1?"":"s"} · {window.fmtMoney(t.total)} total incl. GST</div>
                <div><span className="dot" />Marks 12h of time entries as billed</div>
                <div><span className="dot" />Due {window.fmtDate(draft.due_date)} · Net {Math.max(0, daysTerm)} terms</div>
              </div>
            </div>
            <div className="actions">
              <button className="btn btn-ghost">Save draft</button>
              <button className="btn">Schedule</button>
              <button className="btn btn-accent">Issue invoice</button>
            </div>
          </div>
        </div>

        {/* Preview rail */}
        <div className="preview">
          <div className="preview-head">
            <div className="mono-label">03 · Template</div>
            <div style={{ fontFamily:"var(--ff-mono)", fontSize: 10, color:"var(--faint)", letterSpacing:"0.1em" }}>A4 · Live</div>
          </div>
          <div className="tpl-switch">
            <button className={draft.template==="atelier" ? "on" : ""} onClick={() => setDraft(d => ({ ...d, template: "atelier" }))}>Atelier</button>
            <button className={draft.template==="schedule" ? "on" : ""} onClick={() => setDraft(d => ({ ...d, template: "schedule" }))}>Schedule</button>
            <button className={draft.template==="column" ? "on" : ""} onClick={() => setDraft(d => ({ ...d, template: "column" }))}>Column</button>
            <button className={draft.template==="visual" ? "on" : ""} onClick={() => setDraft(d => ({ ...d, template: "visual" }))}>Visual</button>
          </div>
          <Template project={project} draft={draft} />
          <div className="preview-meta">
            <span>{lines.length} line{lines.length===1?"":"s"} · {window.fmtMoney(t.total)}</span>
            <span>Updates live</span>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Builder });
