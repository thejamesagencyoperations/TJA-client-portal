/* ============================================================
   TEXT SIZE — a per-person reading-size preference (Cameron 2026-09-29).

   The − / % / + control at the bottom of the left nav changes the portal's base text size for
   THIS PERSON ONLY: the choice lives in this browser's localStorage, is never synced, and
   never changes what anyone else sees. Default (100%) is exactly the portal's normal size.

   It works by scaling the root font size (styles.css `html { font-size: 18px }`) — nearly
   every size in the portal is rem, so one value scales the whole type scale in proportion.
   Loaded in <head> on every page so the saved size applies before first paint (no flash).
   ============================================================ */
(function () {
  const KEY = "tja_text_scale";
  const BASE_PX = 18;                                   // must match styles.css html { font-size }
  const STEPS = [0.85, 0.92, 1, 1.1, 1.2, 1.35, 1.5];   // 1 = the normal size
  function read() {
    try { const v = parseFloat(localStorage.getItem(KEY)); return STEPS.indexOf(v) > -1 ? v : 1; }
    catch (e) { return 1; }
  }
  function apply(v) {
    // 100% clears the override entirely, so the stylesheet's own value is what applies
    document.documentElement.style.fontSize = v === 1 ? "" : (BASE_PX * v) + "px";
    document.documentElement.dataset.textScale = String(v);
  }
  function set(v) {
    v = STEPS.indexOf(v) > -1 ? v : 1;
    try { if (v === 1) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(v)); } catch (e) {}
    apply(v);
    // layouts that measure text (the Exec Summary canvas) re-fit on resize
    try { window.dispatchEvent(new Event("resize")); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("tja-textscale", { detail: v })); } catch (e) {}
    return v;
  }
  function step(dir) {
    const cur = read(); const i = STEPS.indexOf(cur);
    return set(STEPS[Math.max(0, Math.min(STEPS.length - 1, (i < 0 ? 2 : i) + dir))]);
  }
  apply(read());

  /* The control lives at the bottom of the left nav (#textSizeCtl) so it never takes a row
     above the page content. Pages without that slot simply don't show it. */
  function paint() {
    const host = document.getElementById("textSizeCtl"); if (!host) return;
    const v = read(), pct = Math.round(v * 100);
    host.innerHTML = `<span class="ts-lbl">Text size</span>
      <div class="exec-textsize" role="group" aria-label="Text size">
        <button type="button" class="exec-ts-btn" data-textsize="-1" title="Smaller text" aria-label="Smaller text"${v === STEPS[0] ? " disabled" : ""}>−</button>
        <button type="button" class="exec-ts-btn exec-ts-reset" data-textsize="0" title="Reset to the normal size">${pct}%</button>
        <button type="button" class="exec-ts-btn" data-textsize="1" title="Larger text" aria-label="Larger text"${v === STEPS[STEPS.length - 1] ? " disabled" : ""}>+</button>
      </div>`;
  }
  function mount() {
    const host = document.getElementById("textSizeCtl"); if (!host) return;
    paint();
    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-textsize]"); if (!b) return;
      const dir = +b.dataset.textsize;
      if (dir === 0) set(1); else step(dir);
      paint();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();

  window.TJA_TEXTSIZE = { get: read, set, step, STEPS,
    atMin: () => read() === STEPS[0], atMax: () => read() === STEPS[STEPS.length - 1] };
})();
