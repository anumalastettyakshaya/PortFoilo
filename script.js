document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* 1. Split hero name into letters (runs the page-load rise) */
  let letterIdx = 0;
  $$("[data-split]").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-hidden", "true");
    [...text].forEach((c) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--i", letterIdx++);
      s.textContent = c;
      el.appendChild(s);
    });
  });

  /* 2. Typing roles */
  const roles = ["scalable web apps.", "DSA & algorithmic solutions.", "AI & RAG platforms.", "full-stack products."];
  const typedEl = $("#typedRole");
  if (typedEl && !reduce) {
    let roleIdx = 0, charIdx = roles[0].length, deleting = true;
    const tick = () => {
      const cur = roles[roleIdx];
      if (deleting) {
        typedEl.textContent = cur.slice(0, --charIdx);
        if (charIdx === 0) { deleting = false; roleIdx = (roleIdx + 1) % roles.length; return setTimeout(tick, 320); }
        return setTimeout(tick, 38);
      }
      typedEl.textContent = cur.slice(0, ++charIdx);
      if (charIdx === cur.length) { deleting = true; return setTimeout(tick, 1800); }
      setTimeout(tick, 65);
    };
    setTimeout(tick, 2200);
  }

  /* 3. About statement: one span per word */
  const statement = $("#statement");
  const words = [];
  if (statement) {
    const text = statement.textContent.trim().split(/\s+/);
    statement.setAttribute("aria-label", text.join(" "));
    statement.textContent = "";
    text.forEach((t, i) => {
      const w = document.createElement("span");
      w.className = "w";
      w.setAttribute("aria-hidden", "true");
      w.textContent = t;
      statement.append(w, i < text.length - 1 ? " " : "");
      words.push(w);
    });
  }

  /* 4. Scroll-linked effects: progress bar, words, timeline, active nav */
  const progress = $("#progress");
  const timeline = $("#timeline");
  const tlItems = $$("li", timeline);
  const navAnchors = $$(".nav-links a:not(.nav-cta)");
  const sections = navAnchors.map((a) => $(a.getAttribute("href")));
  let ticking = false;

  const onScroll = () => {
    ticking = false;
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

    if (words.length) {
      const r = statement.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.45 + r.height));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    }

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      timeline.style.setProperty("--p", clamp((vh * 0.72 - r.top) / r.height).toFixed(3));
      tlItems.forEach((li) => li.classList.toggle("on", li.getBoundingClientRect().top < vh * 0.72));
    }

    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= vh * 0.4) current = i; });
    navAnchors.forEach((a, i) => a.classList.toggle("active", i === current));
  };
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener("scroll", requestTick, { passive: true });
  addEventListener("resize", requestTick);
  onScroll();

  /* 5. Count-up stats */
  const stats = $(".stats");
  const countUp = () => {
    $$("[data-to]").forEach((el) => {
      const to = +el.dataset.to, dec = +(el.dataset.dec || 0);
      const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
      const show = (v) => (el.textContent = pre + v.toFixed(dec) + suf);
      if (reduce) return show(to);
      const t0 = performance.now(), dur = 1700;
      const step = (now) => {
        const k = clamp((now - t0) / dur);
        show(to * (k === 1 ? 1 : 1 - Math.pow(2, -10 * k)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { countUp(); o.disconnect(); } }, { threshold: 0.4 }).observe(stats);

  /* 6. Project rows: staggered entrance + one-open-at-a-time accordion */
  const rows = $(".rows");
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { rows.classList.add("in"); o.disconnect(); } }, { threshold: 0.12 }).observe(rows);
  $$(".row").forEach((row) => {
    const head = $(".row-head", row);
    head.addEventListener("click", () => {
      const open = !row.classList.contains("open");
      $$(".row.open").forEach((r) => { r.classList.remove("open"); $(".row-head", r).setAttribute("aria-expanded", "false"); });
      if (open) { row.classList.add("open"); head.setAttribute("aria-expanded", "true"); }
    });
  });

  /* 7. Marquee: repeat the chips so the loop is seamless */
  $$(".track").forEach((t) => {
    const items = [...t.children];
    for (let i = 0; i < 3; i++) items.forEach((c) => { const n = c.cloneNode(true); n.setAttribute("aria-hidden", "true"); t.appendChild(n); });
  });

  /* 8. Cursor ring + magnetic buttons (mouse only) */
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const ring = $("#cursorRing");
  if (fine && !reduce) {
    let tx = 0, ty = 0, x = 0, y = 0;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      ring.classList.add("on");
      ring.classList.toggle("big", !!e.target.closest("a, button, .track span"));
    });
    document.addEventListener("mouseleave", () => ring.classList.remove("on"));
    (function loop() {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      ring.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(loop);
    })();

    $$(".magnetic").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
      });
      b.addEventListener("mouseleave", () => (b.style.transform = ""));
    });
  }

  /* 9. Mobile menu */
  const toggle = $("#menuToggle"), links = $("#navLinks");
  const setMenu = (open) => { links.classList.toggle("open", open); toggle.setAttribute("aria-expanded", open); };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  $$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* 10. Copy email */
  const copyBtn = $("#copyEmailBtn");
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy email"), 1800);
    } catch {
      location.href = `mailto:${email}`;
    }
  });

  /* 11. Halftone portrait: dots sized by the photo, they swell and scatter near the pointer.
     Grid data is baked in (not read from the image) so it also works when opened from a local file. */
  const COLS = 84, ROWS = 110;
  const DATA = "355454331321000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010050000000000000000000000000000000000000000000000000000000000000000000000000000fmpuytvzsla10000000000000000000000000000000000000000000000000000000000000000000000mxzzzzzzzzzzzzn5600000000000000000000000000000000000000000000000000000000000000000eqwzzzzzzzzzzzzzzzzp000000000000000000000000000000000000000000000000000000000000001lxzzzzzzzzzzzzzzzzzzzt0000000000000000000000000000000000000000000000000000000000007pxzzzzzzzzzzzzzzzzzzzzzzq0000000000000000000000000000000000000000000000000000000009pxzzzzzzzzzzzzzzzzzzzzzzzzy0000000000000000000000000000000000000000000000000000000btyzzzzzzzzzzzzzzzzzzzzzzzzzzu000000000000000000000000000000000000000000000000000003szzzzzzzzzzzzzzzzzzzzzzzzzzzzzr0000000000000000000000000000000000000000000000000000szzzzzzzzzzzzzyzzzzzzzzzzzzzzzzz900000000000000000000000000000000000000000000000000nzzzzzzzzzzzzyvplnryzzzzzzzzzzzzzr0000000000000000000000000000000000000000000000000czzzzzzzzzzzwpidc8aekouzzzzzzzzzzzzc000000000000000000000000000000000000000000000000szzzzzzzzzyofc76666abdhpzzzzzzzzzzzr000000000000000000000000000000000000000000000005zzzzzzzzzse532100133379dozzzzzzzzzzz70000000000000000000000000000000000000000000000gzzzzzzzzsa20000000001258dpzzzzzzzzzzs0000000000000000000000000000000000000000000000vzzzzzzzxe600000000000016bjuzzzzzzzzzz5000000000000000000000000000000000000000000000zzzzzzzzla300000000000005bgnyzzzzzzzzzm000000000000000000000000000000000000000000007zzzzzzzqf93000000000000039fipzzzzzzzzzv00000000000000000000000000000000000000000000lzzzzzzwic71000000000000017cgkszzzzzzzzz00000000000000000000000000000000000000000000wzzzzzzqea60000000000000016bfhowzzzzzzzzc0000000000000000000000000000000000000000000zzzzzzwhb9400000000000000048cfioxzzzzzzzn0000000000000000000000000000000000000000008zzzzzzkb9610000000000000000259dipzzzzzzzr000000000000000000000000000000000000000000gzzzzzrc850000000000000000000038ekuzzzzzzw000000000000000000000000000000000000000000jzzzzzg840000000000000000018caabcgnzzzzzzu000000000000000000000000000000000000000000izzzzq97359ec5000000000008gknjhijghpzzzzzr000000000000000000000000000000000000000000azzzzd9bejkkkf70000000004bd8336bilhguzzzzq0000000000000000000000000000000000000000000zzzn3aea7007de900000005cd9334587cedkzzzzg0000000000000000000000000000000000000000000nzzb0445566binkc000002cgmopmnhba9acfzzzwg0000000000000000000000000000000000000000000qzz4027dpwzyxoni900008fnmxzzxzsebbbbwzzvr0000000000000000000000000000000000000000000yzv005dvzawzw0eca2000abg1kzz9vzndcc9tzzyo0000000000000000000000000000000000000000000vzs005gpobfuh867920029b8bcklimlidcdanzzte0000000000000000000000000000000000000000000jzo001568ba55416400017a88a9cdcba99bahzrp400000000000000000000000000000000000000000000ig000000003000300000454336665555789ernpb0000000000000000000000000000000000000000000028000000000000000000331000000124679cnjtz0000000000000000000000000000000000000000000003000000000000200000350000000003567cniyzw000000000000000000000000000000000000000000000000000000000200000352000000003578diozzzs0000000000000000000000000000000000000000000500000000000000000000600000000357adhvzzzzf000000000000000000000000000000000000000008l00000000000000000000340000000368bfcrzzzzr20000000000000000000000000000000000000000h90000000000017f700bf771000000258acgfjzzzzzf0000000000000000000000000000000000000000p50000000000008539a68c50000123579bdgdrzzzzzv3000000000000000000000000000000000000008st000000003641030002333255355679bbdiozzzzzzza00000000000000000000000000000000000000auug0000016dd854300002678ab76779bbddrzzzzzzzz900000000000000000000000000000000000000cruq2112226hrlda842068beknea689bbbdeyzzzzzzzza00000000000000000000000000000000000000jsoyg055311cntplkhiijklmstka79abbcdjzzzzzzzzzi00000000000000000000000000000000000000ouuzr67640056deab8998abeddg979bbbddqzzzzzzzzzu50000000000000000000000000000000000000uwzyxi99731335bb6000148a88db9bbbbefzzzzzzzzzztd0000000000000000000000000000000000003vvzzzvgdb8553337a9a9988536cdcddcddmzzzzzzzzzzz5140000000000000000000000000000000000gyxzzzzuhfda864325799963257bdeeeefevzzzzzzzzzzzb051000000000000000000000000000000000pzzzzzzzrihfa74200011100359bcffggfjttojitzzzzzzp000000000000000000000000000000000000uzzzzzzzzojie84100000000259bdfggfhpxvb094mzzzzzz10000000000000000000000000000000000byzzzzzzzzzplkc5100000000358cfgffgptzzzpq60vzzzzzk0100000000000000000000000000000000ezzzzzzzzzzzsola41000000257aeggfhptvzzzzv002zzzzzz7000000000000000000000000000000000fzzzzzzzzzzzzvsla6543333579dhggkrtvwzzzz90009kpwzzzi00000000000000000000000000000000izzzzzzzzzzzzzzwpfb9888899dhikpttvvtzxyk0000000006ipd0000000000000000000000000000000nzzzzzzzzzzzzzzzzvojhhhggiknsvutvtqsyts000000000000000000000000000000000000000000000szzzzzzzzzzzzzzzzzzzyxvttvwyxutspnptyr8000000000000000000000000000000000000000000006zzzzzzzzzzzzzwwyzzzzzzzzzzzwuspkknotyc000000000000000000000000000000000000000000000jzzzzzzzzzzzzzzronquwvvuuvutqjgfhmnoxr00000000000000000000000000000000000000000000aatzzzzzzzzzzzzzzxmeaegijjkjifb8aeknnqw100000000000000000000000000000000000000000000d7rzzzzzzzzzzzzzzztia64345544569eilmnq8000000000000000000000000000000000000000000000b9uzzzzzzzzzzzzzzzwpgb642112579eillmod00000000000000000000000000000000000000000000005czzzzzzzzzzzzzzzzwrlhd986568adikllnd000000000000000000000000000000000000000000000047kzzzzzzzzzzzzzyeyztnjhfba9aceghjklb000000000000000000000000000000000000000000000005aqzzzzzzzzzzzzzz80hsrlhfedcceefhij80000000000000000000000000000000000000000000000009gzzzzzzzzzzzzzzzn000elkigeedeefhh60000000000000000000000000000000000000000000000000dpzzzzzzzzzzzzzzzu000005afdccddfd000000000000000000000000000000000000000000000000000guzzzzzzzzzzzzzzzy1000000jc899840000000000000000000000000000000000000000000000000000kzzzzzzzzzzzzzzzzz500000cqb557000000000000000000000000000000000000000000000000000000nzzzzzzzzzzzzzzzzze00000pm7447800000000000000000000000000000000000000000000000000006tzzzzzzzzzzzzzzzzzn0000erh6446d4000000000000000000000000000000000000000000000000000ctzzzzzzzzzzzzzzzzzs0000nnc5557b6000000000000000000000000000000000000000000000000000kxzzzzzzzzzzzzzzzzxf0000ok95557b0000000000000000000000000000000000000000000000000000nzzzzzzzzzzzzzzzzzp00000lk9554690000000000000000000000000000000000000000000000000000pzzzzzzzzzzzzzzzzyl00000al9544870000000000000000000000000000000000000000000000000000rzzzzzzzzzzzzzzzzqj700000hb650000000000000000000000000000000000000000000000000000000tzzzzzzzzzzzzzzzzykg000007e540000000000000000000000000000000000000000000000000000000rzzzzzzzzzzzzzzzzzvnf00000d413500000000000000000000000000000000000000000000000000000tzzzzzzzzzzzzzzzzzyspd00008611000000000000000000000000000000000000000000000000000000uzzzzzzzzzzzzzzzzzzqok70000711000000000000000000000000000000000000000000000000000001tzzzzzzzzzzzzzzzzzzxlg80000341000000000000000000000000000000000000000000000000000008tzzzzzzzzzzzzzzzzzzzqd8300003000000000000000000000000000000000000000000000000000000fvzzzzzzzzzzzzzzzzzzzxeb100000000000000000000000000000000000000000000000000000000000mzzzzzzzzzzzzzzzzzzzzweh000000000000000000000000000000000000000000000000000000000000pzzzzzzzzzzzzzzzzzzzzvim000000000000000000000000000000000000000000000000000000000005tzzzzzzzzzzzzzzzzzzzztlk000000000000000000000000000000000000000000000000000000000008yzzzzzzzzzzzzzzzzzzzzslh00000000000000000000000000000000000000000000000000000000000bzzzzzzzzzzzzzzzzzzzzzyii00000000000000000000000000000000000000000000000000000000000hzzzzzzzzzzzzzzzzzzzzzzcc90000000000000000000000000000000000000000000000000000000000nxzzzzzzzzzzzzzzzzzzzzzb14000000e000000000000000000000000000000000000000000000000000qvzzzzzzzzzzzzzzzzzzzzzc0000000ol000000000000000000000000000000000000000000000000000pvzzzzzzzzzzzzzzzzzzzzzn0000000f5000000000000000000000000000000000000000000000000000ouzzzzzzzzzzzzzzzzzzzzzy100000000000000000000000000000000000000000000000000000000000mtzzzzzzzzzzzzzzzzzzzzzza00000000000000000000000000000000000000000000000000000000004nszzzzzzzzzzzzzzzzzzzzzzg0000000000000000000000000000000000000000000000000000000000botzzzzzzzzzzzzzzzzzzzzzzk0000000000000000000000000000000000000000000000000000000000clrzzzzzzzzzzzzzzzzzzzzzzl0000000000000000000000000000000000000000000000000000000000grrzzzzzzzzzzzzzzzzzzzzzzn0000000000000000000000000000000000000000000000000000000000hrszzzzzzzzzzzzzzzzzzzzzwm0000000000000000000000000000000000000000000000000000000001onryzzzzzzzzzzzzzzzzzzzzwe0000000000000000000000000000000000000000000000000000000005qltvzzzzzzzzzzzzzzzzzzzvh90000000000000000000000000000000000000000000000000000000003kjvxzzzzzzzzzzzzzzzzzzzl8b0000000000000000000000000000000000000000000000000000000003jlwzzzzzzzzzzzzzzzzzzzzl794000000000000000000000000000000000000000000000000000000000iozzzzzzzzzzzzzzzzzzzzzu82b000000000000000000000000000000000000000000000000000000000gwzzzzzzzzzzzzzzzzzzzzzzu51700000000000000000000000000000000000000000000000000000000izzzzzzzzzzzzzzzzzzzzzzzzp0300000000000000000000000000000000000000000000000000000000izwzzzzzzzzzzzzzzzzzzzzzzzc400000000000000000000000000000000000000000000000000000000hzwzzyzzzzzzzzzzzzzvzzzzzzn900000000000000000000000000000000000000000000000000000000hzxzzxzzzzzzzzzzzzzqyzzzzzl80000000000000000013466799abaabbcbbeddeedecbd";
  const box = $("#portrait"), cv = $("#halftone");
  const ctx = cv.getContext && cv.getContext("2d");
  if (ctx) {
    const LILAC = [184, 164, 255], CORAL = [255, 122, 102];
    const dots = [];
    for (let r = 2; r < ROWS - 2; r++) {
      for (let c = 2; c < COLS - 2; c++) {
        dots.push({ c, r, d: parseInt(DATA[r * COLS + c], 36) / 35 });
      }
    }
    let w = 0, h = 0, cell = 1, px = -999, py = -999, sx = -999, sy = -999;
    let lastMove = 0, start = performance.now(), running = false, visible = false;

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = box.clientWidth; h = box.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = w / COLS;
      dots.forEach((o) => {
        o.x = (o.c + (o.r % 2 ? 0.5 : 0)) * cell;
        o.y = o.r * (h / ROWS);
        o.k = Math.hypot(o.x / w - 0.5, o.y / h - 0.45); // distance from centre, for the intro ripple
      });
    };

    const draw = (now) => {
      ctx.clearRect(0, 0, w, h);
      const intro = reduce ? 3 : (now - start) / 1500;
      const roam = !reduce && now - lastMove > 2500;
      const tx = roam ? w * (0.5 + 0.38 * Math.sin(now * 0.0007)) : px;
      const ty = roam ? h * (0.5 + 0.42 * Math.sin(now * 0.001 + 1.3)) : py;
      sx += (tx - sx) * 0.12; sy += (ty - sy) * 0.12;
      const R = w * 0.17, maxR = cell * 0.5;

      ctx.fillStyle = "rgb(184,164,255)";
      ctx.beginPath();
      const hot = [];
      for (const o of dots) {
        const dx = o.x - sx, dy = o.y - sy, dist = Math.hypot(dx, dy);
        const f = reduce ? 0 : Math.exp(-((dist / R) ** 2));
        const g = clamp(intro * 1.5 - o.k * 1.6);
        const grow = g * g * (3 - 2 * g);
        const wave = reduce ? 1 : 1 + 0.07 * Math.sin(now * 0.002 + o.x * 0.05 + o.y * 0.04);
        const rad = (o.d * maxR * grow * (1 + f * 0.8) + f * cell * 0.16 * grow) * wave;
        if (rad < 0.3) continue;
        const push = dist > 0.1 ? (f * cell * 1.5) / dist : 0;
        const x = o.x + dx * push, y = o.y + dy * push;
        if (f > 0.1) hot.push([x, y, rad, f]);
        else { ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, 6.2832); }
      }
      ctx.fill();
      for (const [x, y, rad, f] of hot) {
        const m = clamp(f * 1.4);
        ctx.fillStyle = `rgb(${LILAC.map((v, i) => Math.round(v + (CORAL[i] - v) * m)).join(",")})`;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
      }
    };

    const loop = (now) => { if (!running) return; draw(now); requestAnimationFrame(loop); };
    const run = () => { if (!running && visible && !reduce) { running = true; requestAnimationFrame(loop); } };

    resize();
    box.classList.add("ready");
    resize();
    draw(performance.now());
    addEventListener("resize", () => { resize(); draw(performance.now()); });
    addEventListener("pointermove", (e) => {
      const r = box.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top; lastMove = performance.now();
    }, { passive: true });
    new IntersectionObserver((e) => {
      visible = e[0].isIntersecting;
      if (visible) { start = start || performance.now(); run(); } else running = false;
    }).observe(box);
  }
});
