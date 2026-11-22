/* Feedback pop-up and the optional 1-minute survey.
   Loaded on demand by astro-shell.js when the footer's Feedback link is clicked
   (the link stays a mailto, so it still works if this file never loads).
   Posts to /api/feedback. Nothing about the visitor is sent unless they tick
   "Contact me back" and type an address — see privacy.html. */
(() => {
  const RATINGS = [[1, "😞", "Not good"], [2, "😐", "Okay"], [3, "🙂", "Good"], [4, "😍", "Love it"]];
  const STEPS = [
    { key: "brings", q: "What brings you here?", opts: ["Stargazing", "Astrophotography", "Space news", "Learning", "Teaching / kids", "Just curious"] },
    { key: "observes", q: "What do you observe with?", opts: ["Naked eye", "Binoculars", "Telescope", "Camera / smart scope", "Armchair only 🛋️"] },
    { key: "missing", q: "What would you like more of?", opts: ["Tonight's sky tips", "Alerts", "Launch coverage", "Beginner guides", "Photos", "Data & charts"], other: true },
  ];

  let dlg, page;

  const el = (tag, attrs = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === "text" ? (n.textContent = v) : n.setAttribute(k, v);
    for (const c of [].concat(kids)) n.append(c);
    return n;
  };
  const chip = (label, group, multi = true) => {
    const b = el("button", { type: "button", class: "fb-chip", "aria-pressed": "false", text: label });
    b.addEventListener("click", () => {
      if (!multi) group.querySelectorAll(".fb-chip").forEach((x) => x !== b && x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
    });
    return b;
  };
  const picked = (group) => [...group.querySelectorAll('.fb-chip[aria-pressed="true"]')];

  async function post(body) {
    const r = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(r.status === 503 ? "busy" : await r.text());
    return r.json();
  }

  function frame(title, body) {
    const close = el("button", { type: "button", class: "fb-x", "aria-label": "Close", text: "✕" });
    close.addEventListener("click", () => dlg.close());
    dlg.replaceChildren(el("div", { class: "fb-head" }, [el("h2", { text: title }), close]), body);
  }

  function noteForm() {
    const faces = el("div", { class: "fb-faces", role: "group", "aria-label": "How's this page?" });
    RATINGS.forEach(([v, face, label]) => {
      const b = chip(face, faces, false);
      b.dataset.v = v;
      b.setAttribute("aria-label", label);
      b.title = label;
      faces.append(b);
    });
    const text = el("textarea", { rows: "4", maxlength: "2000", placeholder: "Tell us anything: what works, what's broken, what's missing…", "aria-label": "Your feedback" });
    const want = el("input", { type: "checkbox", id: "fbWant" });
    const email = el("input", { type: "email", placeholder: "you@example.com", "aria-label": "Your email", autocomplete: "email", maxlength: "200" });
    const name = el("input", { type: "text", placeholder: "Name (optional)", "aria-label": "Your name", autocomplete: "name", maxlength: "100" });
    const contact = el("div", { class: "fb-contact", hidden: "" }, [email, name]);
    want.addEventListener("change", () => { contact.hidden = !want.checked; if (want.checked) email.focus(); });
    const trap = el("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off", class: "fb-trap", "aria-hidden": "true" });
    const msg = el("p", { class: "fb-msg", role: "status" });
    const send = el("button", { type: "submit", class: "fb-go", text: "Send" });
    const form = el("form", {}, [
      el("p", { class: "fb-sub", text: "How's this page?" }), faces, text,
      el("label", { class: "fb-want", for: "fbWant" }, [want, " Contact me back"]), contact, trap,
      el("p", { class: "fb-fine", text: "We don't collect anything about you. Your email is only sent if you tick the box." }),
      msg, send,
    ]);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const rating = Number(picked(faces)[0]?.dataset.v) || null;
      if (!rating && !text.value.trim()) { msg.textContent = "Pick a face or write a few words first."; return; }
      if (want.checked && (!email.value || !email.checkValidity())) { msg.textContent = "That email doesn't look right."; email.focus(); return; }
      send.disabled = true; msg.textContent = "Sending…";
      try {
        const { id } = await post({ page, rating, text: text.value, website: trap.value, contact: want.checked ? { email: email.value, name: name.value } : null });
        thanks(id);
      } catch (err) {
        send.disabled = false;
        msg.textContent = err.message === "busy" ? "We're swamped right now. Please try again later." : "Couldn't send. Check your connection and try again.";
      }
    });
    frame(`Feedback on: ${page}`, form);
  }

  function thanks(id) {
    const go = el("button", { type: "button", class: "fb-go", text: "Sure, 1 minute →" });
    const no = el("button", { type: "button", class: "fb-skip", text: "No thanks" });
    go.addEventListener("click", () => survey(id, 0, {}));
    no.addEventListener("click", () => dlg.close());
    frame("Thanks! 🌟", el("div", {}, [el("p", { text: "Got a minute more? Three quick taps help shape what comes next." }), el("div", { class: "fb-row" }, [no, go])]));
  }

  function survey(id, i, answers) {
    const step = STEPS[i];
    const group = el("div", { class: "fb-chips", role: "group", "aria-label": step.q });
    step.opts.forEach((o) => group.append(chip(o, group)));
    const other = step.other ? el("input", { type: "text", maxlength: "500", placeholder: "Anything else?", "aria-label": "Anything else" }) : null;
    const dots = el("p", { class: "fb-dots", "aria-label": `Step ${i + 1} of ${STEPS.length}`, text: STEPS.map((_, j) => (j <= i ? "●" : "○")).join(" ") });
    const msg = el("p", { class: "fb-msg", role: "status" });
    const next = el("button", { type: "button", class: "fb-go", text: i < STEPS.length - 1 ? "Next →" : "Finish" });
    const skip = el("button", { type: "button", class: "fb-skip", text: "Skip" });
    const advance = async (keep) => {
      if (keep) answers[step.key] = picked(group).map((b) => b.textContent);
      if (keep && other) answers.other = other.value;
      if (i < STEPS.length - 1) return survey(id, i + 1, answers);
      next.disabled = skip.disabled = true; msg.textContent = "Sending…";
      try { await post({ id, survey: answers }); } catch { /* the note itself is already saved */ }
      frame("Thank you! 🔭", el("p", { text: "That really helps. Clear skies!" }));
    };
    next.addEventListener("click", () => advance(true));
    skip.addEventListener("click", () => advance(false));
    frame(`Step ${i + 1} of ${STEPS.length}`, el("div", {}, [dots, el("p", { class: "fb-sub", text: step.q }), group, ...(other ? [other] : []), msg, el("div", { class: "fb-row" }, [skip, next])]));
  }

  window.AstroFeedback = {
    open(pageName) {
      page = pageName;
      if (!dlg) {
        dlg = el("dialog", { class: "fb-dialog", "aria-label": "Feedback" });
        dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });   // tap the backdrop to close
        document.body.append(dlg);
      }
      noteForm();
      dlg.showModal();
    },
  };
})();
