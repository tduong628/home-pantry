/* Home Pantry — React app (Babel standalone). Warm Hearth / Kitchen Bento / Soft Kitchen Physics. */
const { useState, useEffect, useRef, useCallback } = React;

/* ---- Framer Motion shim: use it if present, else degrade to plain elements ---- */
const FM = window.Motion || window.FramerMotion || {};
const AnimatePresence = FM.AnimatePresence || (({ children }) => children);
const MotionConfig = FM.MotionConfig || (({ children }) => children);
const useReducedMotion = FM.useReducedMotion || (() => false);
const MOTION_ONLY = new Set(["initial","animate","exit","whileHover","whileTap","whileInView",
  "whileFocus","whileDrag","transition","variants","layout","layoutId","drag","dragConstraints",
  "dragElastic","dragMomentum","onDragEnd","custom","viewport","transformTemplate"]);
function stripMotion(props) { const o = {}; for (const k in props) if (!MOTION_ONLY.has(k)) o[k] = props[k]; return o; }
const motion = FM.motion || new Proxy({}, { get: (_, tag) => (props) =>
  React.createElement(tag, stripMotion(props), props.children) });

const spring = {
  soft:   { type: "spring", stiffness: 260, damping: 22, mass: 0.9 },
  bouncy: { type: "spring", stiffness: 420, damping: 15, mass: 0.8 },
  gentle: { type: "spring", stiffness: 180, damping: 26 },
  snappy: { type: "spring", stiffness: 600, damping: 30 },
};
const tween = { fade: { duration: 0.28, ease: [0.16, 1, 0.3, 1] }, quick: { duration: 0.16, ease: [0.16, 1, 0.3, 1] } };

const CFG = window.PANTRY_CONFIG || { execUrl: "", submittedBy: "Home" };
const CATALOG = window.PANTRY_CATALOG || [];
const I18N = window.I18N;
const S = window.PantrySound;
const LS_ITEMS = "pantry.items";
const LS_LANG = "pantry.lang";
const LS_MUTE = "pantry.muted";
const URGENCIES = ["Urgent", "Normal", "Low"];
const URG_META = {
  Urgent: { key: "urgent", dot: "🔴", color: "var(--c-urgent)", soft: "var(--c-urgent-soft)" },
  Normal: { key: "normal", dot: "🟡", color: "var(--c-normal)", soft: "var(--c-normal-soft)" },
  Low:    { key: "low",    dot: "🟢", color: "var(--c-low)",    soft: "var(--c-low-soft)" },
};

function catByKey(k) { return CATALOG.find((c) => c.key === k) || CATALOG[0]; }
function uid() { return "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function fileToDataURL(file, maxDim = 1400, quality = 0.72) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      let w = img.naturalWidth, h = img.naturalHeight;
      const s = Math.min(1, maxDim / Math.max(w, h));
      w = Math.round(w * s); h = Math.round(h * s);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      try { res(c.toDataURL("image/jpeg", quality)); } catch (e) { rej(e); }
    };
    img.onerror = rej; img.src = url;
  });
}

/* ---- Persistence (backend GAS if execUrl set, else localStorage) ---- */
const hasBackend = !!CFG.execUrl;
async function apiList() {
  if (!hasBackend) {
    try { return JSON.parse(localStorage.getItem(LS_ITEMS) || "[]"); } catch (e) { return []; }
  }
  const r = await fetch(CFG.execUrl + "?action=list&_=" + Date.now());
  const j = await r.json();
  return (j.items || []).map((it) => ({ ...it, id: it.row }));
}
async function apiAdd(payload) {
  if (!hasBackend) {
    const items = await apiList();
    const rec = { ...payload, id: uid(), status: "Need to reorder", ts: new Date().toISOString() };
    items.unshift(rec);
    localStorage.setItem(LS_ITEMS, JSON.stringify(items));
    return rec;
  }
  await fetch(CFG.execUrl, { method: "POST", body: JSON.stringify(payload) }); // no-cors optimistic
  return payload;
}
async function apiMark(id, done) {
  if (!hasBackend) {
    const items = await apiList();
    const next = items.map((it) => (it.id === id ? { ...it, status: done ? "Ordered" : "Need to reorder" } : it));
    localStorage.setItem(LS_ITEMS, JSON.stringify(next));
    return;
  }
  const action = done ? "markOrdered" : "unorder";
  await fetch(CFG.execUrl + "?action=" + action + "&row=" + id + "&_=" + Date.now());
}

/* ============================ Components ============================ */

function LangToggle({ lang, setLang, t }) {
  return (
    <div className="lang" role="tablist" aria-label={t.langLabel}>
      {["en", "vi"].map((l) => {
        const on = lang === l;
        return (
          <button key={l} role="tab" aria-selected={on} className={"lang-seg" + (on ? " on" : "")}
            onClick={() => { if (!on) { setLang(l); S && S.play("toggle"); } }}>
            {on && <motion.span layoutId="lang-thumb" className="lang-thumb" transition={spring.snappy} />}
            {l.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}

function Header({ lang, setLang, t, muted, setMuted, scrolled }) {
  return (
    <header className={"hdr" + (scrolled ? " scrolled" : "")}>
      <div className="hdr-brand">
        <div className="hdr-icon" aria-hidden="true">🍚</div>
        <div className="hdr-titles">
          <AnimatePresence mode="wait">
            <motion.div key={lang} className="hdr-title"
              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={tween.quick}>
              {t.appTitle}
            </motion.div>
          </AnimatePresence>
          <div className="hdr-sub">{t.appSub}</div>
        </div>
      </div>
      <div className="hdr-actions">
        <LangToggle lang={lang} setLang={setLang} t={t} />
        <button className={"icon-btn" + (!muted ? " on" : "")} aria-pressed={!muted}
          aria-label={muted ? t.soundOff : t.soundOn}
          onClick={() => { const n = !muted; setMuted(n); S && S.setMuted(n); if (!n) S && S.play("toggle"); }}>
          {muted ? "🔇" : "🔊"}
        </button>
      </div>
    </header>
  );
}

function Tile({ cat, lang, count, onOpen }) {
  return (
    <motion.button className="tile" style={{ "--tile": "var(--tile-" + cat.key + ")" }}
      initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -4, scale: 1.03 }} whileTap={{ scale: 0.94 }} transition={spring.soft}
      onClick={() => { S && S.play("tap"); onOpen(cat.key); }}>
      {count > 0 && <span className="tile-badge">{count}</span>}
      <span className="tile-emoji" aria-hidden="true">{cat.emoji}</span>
      <span className="tile-label">{lang === "vi" ? cat.vi : cat.en}</span>
    </motion.button>
  );
}

function Home({ lang, t, counts, onOpen }) {
  return (
    <div className="screen">
      <motion.div className="hero" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} transition={tween.fade}>
        <img src="assets/hero.jpg" alt="" loading="eager" onError={(e) => (e.target.parentNode.style.display = "none")} />
      </motion.div>
      <h1 className="h-title">{t.homeHeading}</h1>
      <p className="h-sub">{t.homeSub}</p>
      <motion.div className="bento" initial="h" animate="s"
        variants={{ s: { transition: { staggerChildren: 0.04 } } }}>
        {CATALOG.map((cat) => (
          <Tile key={cat.key} cat={cat} lang={lang} count={counts[cat.key] || 0} onOpen={onOpen} />
        ))}
      </motion.div>
    </div>
  );
}

function Confetti() {
  const bits = ["🌾", "🌿", "🌶️", "✨", "🍚", "⭐"];
  const parts = Array.from({ length: 16 }, (_, i) => i);
  return (
    <div className="confetti" aria-hidden="true">
      {parts.map((i) => {
        const ang = (i / parts.length) * Math.PI * 2;
        const dist = 60 + (i % 4) * 16;
        return (
          <motion.span key={i} initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
            animate={{ opacity: 0, x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 10, scale: 1, rotate: (i % 2 ? 1 : -1) * 180 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            {bits[i % bits.length]}
          </motion.span>
        );
      })}
    </div>
  );
}

function Success({ item, lang, t, onAnother, onList }) {
  const reduce = useReducedMotion();
  const cat = catByKey(item.category);
  const um = URG_META[item.urgency] || URG_META.Normal;
  return (
    <div className="success">
      {!reduce && <Confetti />}
      <motion.div className="success-ring" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.bouncy}>
        <span style={{ fontSize: "2.4rem" }} aria-hidden="true">✓</span>
      </motion.div>
      <p className="success-title" role="status">{t.added}</p>
      <p className="success-meta">
        {(lang === "vi" ? item.itemVi : item.itemEn) || (lang === "vi" ? cat.vi : cat.en)}
        {item.qty ? " · x" + item.qty : ""}{"  "}
        <span className="urg-chip" style={{ background: um.soft, color: "var(--c-text)" }}>{um.dot} {t[um.key]}</span>
      </p>
      <div className="success-btns">
        <button className="btn-ghost" onClick={onAnother}>{t.addAnother}</button>
        <button className="btn-primary" style={{ width: "auto", marginTop: 0, padding: "0 var(--space-5)", minHeight: 46 }} onClick={onList}>{t.goToList}</button>
      </div>
    </div>
  );
}

function AddSheet({ catKey, lang, t, onClose, onSubmit }) {
  const cat = catByKey(catKey);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(null); // {en,vi,store}
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [urg, setUrg] = useState("Normal");
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const q = window.stripTones(query);
  const matches = cat.items.filter((it) =>
    !q || window.stripTones(it.en).includes(q) || window.stripTones(it.vi).includes(q)).slice(0, 12);

  function choose(it) { setPicked(it); setQuery(lang === "vi" ? it.vi : it.en); S && S.play("tap"); }
  async function onPhoto(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try { const d = await fileToDataURL(f); setPhoto(d); S && S.play("tap"); } catch (err) {}
  }
  async function submit() {
    const name = query.trim();
    if (!name && !picked) return;
    setBusy(true);
    const itemEn = picked ? picked.en : name;
    const itemVi = picked ? picked.vi : name;
    const store = picked ? picked.store : "";
    const payload = { category: cat.key, itemEn, itemVi, qty: String(qty), notes: note.trim(),
      urgency: urg, storage: store, submittedBy: CFG.submittedBy };
    if (photo) { payload.imageBase64 = photo; payload.mimeType = "image/jpeg"; payload._photo = photo; }
    try { await onSubmit(payload); } finally { setBusy(false); }
  }

  return (
    <>
      <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="sheet" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={spring.gentle}
        drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.2}
        onDragEnd={(e, info) => { if (info.offset.y > 120) onClose(); }}>
        <div className="sheet-handle" />
        <div className="sheet-head" style={{ "--tile": "var(--tile-" + cat.key + ")" }}>
          <div className="sheet-head-l"><span className="em">{cat.emoji}</span>{lang === "vi" ? cat.vi : cat.en}</div>
          <button className="icon-btn" aria-label={t.cancel} onClick={onClose}>✕</button>
        </div>

        <div className="field-label">{t.item}</div>
        <input className="input" value={query} placeholder={t.searchPlaceholder} autoComplete="off"
          onChange={(e) => { setQuery(e.target.value); setPicked(null); }} />
        <div className="chips">
          {matches.map((it, i) => (
            <button key={i} className={"chip" + (picked === it ? " sel" : "")} onClick={() => choose(it)}>
              {lang === "vi" ? it.vi : it.en}<span className="st">{t[it.store] || it.store}</span>
            </button>
          ))}
        </div>

        <div className="field-label">{t.qtyNote}</div>
        <div className="qty-row">
          <div className="stepper">
            <button aria-label="minus" onClick={() => { setQty(Math.max(1, qty - 1)); S && S.play("tap"); }}>–</button>
            <span className="val">{qty}</span>
            <button aria-label="plus" onClick={() => { setQty(qty + 1); S && S.play("tap"); }}>+</button>
          </div>
          <input className="input qty-note" value={note} placeholder={t.notePlaceholder} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="field-label">{t.urgency}</div>
        <div className="urg-row">
          {URGENCIES.map((u) => {
            const on = urg === u; const m = URG_META[u];
            return (
              <button key={u} className={"urg-seg" + (on ? " on" : "")} onClick={() => { setUrg(u); S && S.play("tap"); }}>
                {on && <motion.span layoutId="urg-thumb" className="urg-thumb" style={{ background: m.soft }} transition={spring.snappy} />}
                <span className="urg-dot" style={{ background: m.color }} />{t[m.key]}
              </button>
            );
          })}
        </div>

        <div className="field-label">{t.addPhoto}</div>
        <div className="photo-row">
          <button className="photo-btn" onClick={() => fileRef.current && fileRef.current.click()}>📷 {photo ? t.photoAdded : t.addPhoto}</button>
          {photo && (
            <div className="photo-thumb"><img src={photo} alt="" />
              <button className="photo-x" aria-label={t.removePhoto} onClick={() => setPhoto(null)}>✕</button></div>
          )}
          <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={onPhoto} />
        </div>

        <motion.button className="btn-primary" whileTap={{ scale: 0.96 }} disabled={busy || (!query.trim() && !picked)} onClick={submit}>
          {busy ? t.adding : t.addToList + " →"}
        </motion.button>
      </motion.div>
    </>
  );
}

function ListRow({ it, lang, t, onDone }) {
  const cat = catByKey(it.category);
  const um = URG_META[it.urgency] || URG_META.Normal;
  return (
    <motion.div className="row" style={{ "--bar": um.color }} layout
      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }} transition={spring.soft}>
      <span className="row-em" aria-hidden="true">{cat.emoji}</span>
      <div className="row-body">
        <div className="row-name">{(lang === "vi" ? it.itemVi : it.itemEn) || (lang === "vi" ? cat.vi : cat.en)}
          {it.qty && Number(it.qty) > 1 ? " · x" + it.qty : ""}</div>
        <div className="row-meta">
          {it.notes ? it.notes + " · " : ""}
          <span className="urg-chip" style={{ background: um.soft, color: "var(--c-text)" }}>{um.dot} {t[um.key]}</span>
        </div>
      </div>
      {it._photo || it.photo ? <img className="row-thumb" src={it._photo || it.photo} alt="" /> : null}
      <button className="row-done" aria-label={t.gotIt} onClick={() => onDone(it)}>✓</button>
    </motion.div>
  );
}

function ListView({ items, lang, t, onDone, onBrowse, emptyAsset }) {
  const active = items.filter((it) => (it.status || "Need to reorder") !== "Ordered");
  if (!active.length) {
    return (
      <div className="empty">
        {emptyAsset ? <img src={emptyAsset} alt="" onError={(e) => (e.target.style.display = "none")} /> : <div className="empty-emoji">🧺</div>}
        <div className="empty-title">{t.empty}</div>
        <div className="empty-sub">{t.emptySub}</div>
        <button className="btn-primary" style={{ width: "auto", margin: "0 auto", padding: "0 var(--space-6)", minHeight: 50 }} onClick={onBrowse}>{t.browse}</button>
      </div>
    );
  }
  const groups = URGENCIES.map((u) => ({ u, list: active.filter((it) => (it.urgency || "Normal") === u) })).filter((g) => g.list.length);
  return (
    <div className="screen">
      <div className="list-head">
        <h1 className="h-title">{t.listHeading}</h1>
        <span className="h-sub" style={{ margin: 0 }}>{active.length} {active.length === 1 ? t.item1 : t.items}</span>
      </div>
      {groups.map((g) => {
        const m = URG_META[g.u];
        return (
          <div className="urg-section" key={g.u}>
            <div className="urg-section-head" style={{ "--bar": m.color }}>{m.dot} {t[m.key]} ({g.list.length})</div>
            <AnimatePresence>{g.list.map((it) => <ListRow key={it.id} it={it} lang={lang} t={t} onDone={onDone} />)}</AnimatePresence>
          </div>
        );
      })}
      {!hasBackend && <div className="mini-note">{t.localNote}</div>}
    </div>
  );
}

/* ============================ Root ============================ */
function App() {
  const initLang = localStorage.getItem(LS_LANG) || ((navigator.language || "").toLowerCase().startsWith("vi") ? "vi" : "en");
  const [lang, setLangState] = useState(initLang);
  const [muted, setMutedState] = useState(localStorage.getItem(LS_MUTE) === "1");
  const [view, setView] = useState("home");
  const [sheet, setSheet] = useState(null);
  const [success, setSuccess] = useState(null);
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const t = I18N[lang];

  const setLang = (l) => { setLangState(l); localStorage.setItem(LS_LANG, l); };
  const setMuted = (m) => { setMutedState(m); localStorage.setItem(LS_MUTE, m ? "1" : "0"); };

  const refresh = useCallback(async () => { try { setItems(await apiList()); } catch (e) {} }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (S) S.setMuted(muted);
    const el = document.getElementById("boot-splash");
    if (el) { el.classList.add("hide"); setTimeout(() => el.remove(), 450); }
    const onScroll = () => setScrolled(window.scrollY > 6);
    window.addEventListener("scroll", onScroll, { passive: true });
    const prime = () => S && S.prime();
    window.addEventListener("pointerdown", prime, { once: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []); // eslint-disable-line

  const counts = {};
  items.filter((it) => (it.status || "Need to reorder") !== "Ordered").forEach((it) => { counts[it.category] = (counts[it.category] || 0) + 1; });
  const activeCount = Object.values(counts).reduce((a, b) => a + b, 0);

  async function handleSubmit(payload) {
    try {
      const rec = await apiAdd(payload);
      S && S.play("success");
      setSuccess({ ...payload, ...rec });
      await refresh();
    } catch (e) { S && S.play("error"); setToast({ msg: t.errorSave }); setTimeout(() => setToast(null), 2600); }
  }
  async function handleDone(it) {
    setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, status: "Ordered" } : x)));
    S && S.play("done");
    try { await apiMark(it.id, true); } catch (e) {}
    setToast({ msg: t.gotToday, undo: it });
    setTimeout(() => setToast((tt) => (tt && tt.undo === it ? null : tt)), 6000);
  }
  async function undo(it) {
    setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, status: "Need to reorder" } : x)));
    try { await apiMark(it.id, false); } catch (e) {}
    setToast(null); await refresh();
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="app">
      <Header lang={lang} setLang={setLang} t={t} muted={muted} setMuted={setMuted} scrolled={scrolled} />
      {view === "home"
        ? <Home lang={lang} t={t} counts={counts} onOpen={(k) => setSheet(k)} />
        : <ListView items={items} lang={lang} t={t} onDone={handleDone} onBrowse={() => setView("home")} emptyAsset="assets/empty-state.jpg" />}

      <AnimatePresence>
        {view === "home" && activeCount > 0 && !sheet && !success && (
          <motion.button className="fab" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.bouncy}
            whileTap={{ scale: 0.94 }} onClick={() => { S && S.play("tap"); setView("list"); }}>
            🧺 {t.viewList} <span className="fab-count">{activeCount}</span>
          </motion.button>
        )}
        {view === "list" && (
          <motion.button className="fab" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.bouncy}
            whileTap={{ scale: 0.94 }} onClick={() => { S && S.play("tap"); setView("home"); }}>← {t.back}</motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sheet && !success && (
          <AddSheet key="sheet" catKey={sheet} lang={lang} t={t} onClose={() => setSheet(null)} onSubmit={handleSubmit} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {success && (
          <>
            <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { setSuccess(null); setSheet(null); }} />
            <motion.div className="sheet" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={spring.gentle}>
              <div className="sheet-handle" />
              <Success item={success} lang={lang} t={t}
                onAnother={() => { setSuccess(null); }} onList={() => { setSuccess(null); setSheet(null); setView("list"); }} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            {toast.msg}{toast.undo && <button onClick={() => undo(toast.undo)}>{t.undo}</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
