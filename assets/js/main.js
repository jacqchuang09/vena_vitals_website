/* Vēna Vitals interactions */
(function () {
  "use strict";

  /* QA capture mode: ?qa collapses hero height + reveals all sections
     so a full-page screenshot can be taken in one pass. No effect on
     normal visits. */
  const QA = location.search.indexOf("qa") !== -1;
  if (QA) document.documentElement.classList.add("qa-capture");

  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  const pills = document.querySelector(".nav__pills");

  /* --- shrink/blur nav on scroll --- */
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* --- mobile menu --- */
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    pills.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  pills.addEventListener("click", (e) => {
    if (e.target.closest(".pill")) {
      nav.classList.remove("is-open");
      pills.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  /* --- single-open FAQ accordion with smooth height animation --- */
  const faqItems = Array.from(document.querySelectorAll(".faq__item"));
  const setHeight = (item, open) => {
    const panel = item.querySelector(".faq__a");
    if (!panel) return;
    panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
  };
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq__q");
    const panel = item.querySelector(".faq__a");
    if (!btn || !panel) return;
    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      // close every item first (single-open)
      faqItems.forEach((other) => {
        other.classList.remove("is-open");
        const ob = other.querySelector(".faq__q");
        if (ob) ob.setAttribute("aria-expanded", "false");
        setHeight(other, false);
      });
      if (willOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        setHeight(item, true);
      }
    });
    // after the expand transition, let an open panel grow with its content
    panel.addEventListener("transitionend", (e) => {
      if (e.propertyName === "max-height" && item.classList.contains("is-open")) {
        panel.style.maxHeight = "none";
      }
    });
  });
  // keep an open panel sized correctly on resize
  window.addEventListener("resize", () => {
    const open = document.querySelector(".faq__item.is-open .faq__a");
    if (open) {
      open.style.maxHeight = "none";
      const h = open.scrollHeight;
      open.style.maxHeight = h + "px";
    }
  });

  /* --- scroll reveal --- */
  const revealEls = document.querySelectorAll(
    ".reveal, .card, .gallery__item, .split-feature__media, .split-feature__body, .stat, .faq__item"
  );
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => {
      el.classList.add("reveal");
      if (QA) el.classList.add("is-visible");
      else io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* --- subtle parallax on hero product --- */
  const product = document.querySelector(".hero__product");
  if (product && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        if (y < window.innerHeight) {
          product.style.transform = `translateY(${y * 0.12}px)`;
        }
      },
      { passive: true }
    );
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* --- page-wide cursor-following glow (eased trailing lag) --- */
  const glow = document.querySelector(".cursor-glow");
  if (glow && finePointer) {
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2; // cursor target
    let gx = tx, gy = ty;                                        // glow position
    let started = false;
    document.addEventListener(
      "mousemove",
      (e) => {
        tx = e.clientX; ty = e.clientY;
        glow.classList.add("is-active");
        if (!started) { started = true; requestAnimationFrame(follow); }
      },
      { passive: true }
    );
    document.addEventListener("mouseleave", () => glow.classList.remove("is-active"));
    const EASE = reduceMotion ? 1 : 0.062; // lower = more lag/trailing
    function follow() {
      gx += (tx - gx) * EASE;
      gy += (ty - gy) * EASE;
      glow.style.setProperty("--cx", `${gx.toFixed(1)}px`);
      glow.style.setProperty("--cy", `${gy.toFixed(1)}px`);
      requestAnimationFrame(follow);
    }
  }

  /* --- feature cards: 3D tilt + cursor glow --- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".card").forEach((card) => {
      const MAX = 9; // deg
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * MAX * 2;
        const ry = (px - 0.5) * MAX * 2;
        card.style.transition = "transform 0.05s linear";
        card.style.transform = `translateY(-6px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        card.style.setProperty("--gx", `${px * 100}%`);
        card.style.setProperty("--gy", `${py * 100}%`);
        card.classList.add("is-tilting");
      });
      card.addEventListener("mouseleave", () => {
        card.style.transition = "transform 0.4s ease, background 0.3s ease, border-color 0.3s ease";
        card.style.transform = "";
        card.classList.remove("is-tilting");
      });
    });
  }

  /* --- magnetic buttons --- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".btn--solid, .pill--solid").forEach((el) => {
      const PULL = 0.3;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - (r.left + r.width / 2);
        const my = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${mx * PULL}px, ${my * PULL}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* --- scrollspy: highlight active nav pill --- */
  const navLinks = Array.from(document.querySelectorAll(".nav__pills .pill"));
  const sections = navLinks
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((l) =>
              l.classList.toggle("is-active", l.getAttribute("href") === `#${id}`)
            );
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* --- live BPM ticker (gentle wander 60-72) --- */
  const bpm = document.getElementById("heroBpm");
  if (bpm && !reduceMotion) {
    let v = 64;
    setInterval(() => {
      v += Math.round((Math.random() - 0.5) * 4);
      if (v < 60) v = 60;
      if (v > 72) v = 72;
      bpm.textContent = v;
    }, 1400);
  }

  /* ==========================================================
     Interactive devices: iPad monitor + iPhone app
     ========================================================== */
  const rnd = (min, max) => min + Math.random() * (max - min);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // build a repeating waveform path (0..1200, pattern every `period`)
  const buildWave = (period, pts, total = 1200) => {
    let d = "";
    for (let x = 0; x <= total; x += period) {
      pts.forEach(([dx, y], i) => {
        const X = (x + dx).toFixed(1);
        d += (x === 0 && i === 0 ? "M" : "L") + X + " " + y + " ";
      });
    }
    return d.trim();
  };

  const BP_CYCLE = [[0,90],[6,82],[12,26],[20,46],[30,42],[38,60],[46,54],[58,68],[82,84],[120,90]];
  const PLETH_CYCLE = [[0,92],[16,34],[32,30],[48,50],[72,72],[100,86],[150,92]];
  const ECG_CYCLE = [[0,18],[9,18],[13,14],[17,18],[19,7],[21,2],[23,25],[25,16],[31,12],[37,18],[40,18]];

  const setPath = (id, d) => { const el = document.getElementById(id); if (el) el.setAttribute("d", d); };
  setPath("bpWave", buildWave(120, BP_CYCLE));
  setPath("plethWave", buildWave(150, PLETH_CYCLE));
  setPath("miniEcg", buildWave(40, ECG_CYCLE.map(([x, y]) => [x, y])));

  // history trend (static)
  (() => {
    const line = document.getElementById("histLine");
    const area = document.getElementById("histArea");
    if (!line) return;
    const vals = [86, 74, 90, 70, 82, 66, 78];
    const W = 300, H = 130;
    const step = W / (vals.length - 1);
    const pts = vals.map((v, i) => [i * step, v]);
    const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    line.setAttribute("d", d);
    area.setAttribute("d", d + ` L${W} ${H} L0 ${H} Z`);
  })();

  // rAF scroll for the three live waves
  const waves = [];
  const registerWave = (selector, speed, group) => {
    const g = document.querySelector(selector);
    if (g) waves.push({ g, speed, group, x: 0 });
  };
  registerWave(".wave--art .wave__scroll", 200, "monitor");
  registerWave(".wave--track .wave__scroll", 150, "monitor");
  registerWave(".pulsebar__ecg .wave__scroll", 110, "phone");

  let monitorPaused = false;
  let lastT = 0;
  const tick = (t) => {
    const dt = lastT ? (t - lastT) / 1000 : 0;
    lastT = t;
    waves.forEach((w) => {
      if (w.group === "monitor" && monitorPaused) return;
      w.x -= w.speed * dt;
      if (w.x <= -600) w.x += 600;
      w.g.setAttribute("transform", `translate(${w.x.toFixed(1)} 0)`);
    });
    requestAnimationFrame(tick);
  };
  if (waves.length && !reduceMotion) requestAnimationFrame(tick);

  // live readout values shared by monitor + phone
  const vitals = { sys: 119, dia: 80, pulse: 73 };
  const wander = () => {
    vitals.sys = Math.round(clamp(vitals.sys + rnd(-3, 3), 112, 126));
    vitals.dia = Math.round(clamp(vitals.dia + rnd(-2, 2), 74, 86));
    vitals.pulse = Math.round(clamp(vitals.pulse + rnd(-3, 3), 66, 80));
  };
  const map = () => Math.round(vitals.dia + (vitals.sys - vitals.dia) / 3);
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

  // phone gauge geometry
  const sysEl = document.querySelector(".gauge__sys");
  const diaEl = document.querySelector(".gauge__dia");
  const CIRC = 2 * Math.PI * 84;
  const setGauge = () => {
    if (!sysEl) return;
    const sysFrac = clamp((vitals.sys - 70) / 90, 0.05, 0.95);
    const diaFrac = clamp((vitals.dia - 50) / 90, 0.05, 0.9) * 0.55;
    sysEl.setAttribute("stroke-dasharray", `${(sysFrac * CIRC).toFixed(1)} ${CIRC.toFixed(1)}`);
    diaEl.setAttribute("stroke-dasharray", `${(diaFrac * CIRC).toFixed(1)} ${CIRC.toFixed(1)}`);
    diaEl.setAttribute("stroke-dashoffset", `${(-sysFrac * CIRC - 18).toFixed(1)}`);
  };
  const renderMonitor = () => {
    if (monitorPaused) return;
    setText("moSys", vitals.sys); setText("moDia", vitals.dia);
    setText("moMap", `(${map()})`); setText("moPulse", vitals.pulse);
  };
  const renderPhone = () => {
    setText("appSys", vitals.sys); setText("appDia", vitals.dia); setText("appBpm", vitals.pulse);
    setGauge();
  };
  renderMonitor();
  renderPhone();
  if (!reduceMotion) {
    // clinical monitor stays lively; the phone samples slowly so its
    // big readout doesn't flicker and feel overwhelming
    setInterval(() => { wander(); renderMonitor(); }, 2000);
    setInterval(renderPhone, 6000);
  }

  // monitor Live / Pause toggle
  const monToggle = document.getElementById("monToggle");
  const monitor = document.getElementById("monitor");
  const monState = document.getElementById("monState");
  const monAlarm = document.getElementById("monAlarm");
  if (monToggle && monitor) {
    monToggle.addEventListener("click", () => {
      monitorPaused = !monitorPaused;
      monitor.classList.toggle("is-paused", monitorPaused);
      monToggle.setAttribute("aria-pressed", String(monitorPaused));
      if (monState) monState.textContent = monitorPaused ? "PAUSED" : "LIVE";
      if (monAlarm) monAlarm.textContent = monitorPaused ? "Resume" : "Pause Alarms";
    });
  }

  // phone Realtime / History tabs
  const tabsWrap = document.querySelector(".appphone__tabs");
  if (tabsWrap) {
    const tabs = tabsWrap.querySelectorAll(".apptab");
    const views = document.querySelectorAll(".appview");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const view = tab.dataset.view;
        tabsWrap.setAttribute("data-active", view);
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", String(on));
        });
        views.forEach((v) => v.classList.toggle("is-hidden", v.dataset.view !== view));
      });
    });
  }

  /* ==========================================================
     Clinical-evidence charts (deterministic, seeded)
     ========================================================== */
  (() => {
    let seed = 20260612;
    const srnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const path = (id, d) => { const el = document.getElementById(id); if (el) el.setAttribute("d", d); };

    // Operating room: A-line vs VeriTrack tracking over a 5h session
    const aEl = document.getElementById("orAline");
    if (aEl) {
      const W = 600, N = 260, y = (v) => 205 - ((v - 40) / 120) * 175;
      let dA = "", dB = "";
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * W, t = i / N;
        const drift = 96 + 17 * Math.sin(t * 6.3) + 9 * Math.sin(t * 2.0 + 1) + 7 * Math.sin(t * 12.5);
        const beat = 7 * Math.sin(t * 190);
        const aVal = drift + beat + (srnd() - 0.5) * 6;
        const bVal = drift + beat * 0.9 + 2 + (srnd() - 0.5) * 7; // tracks closely
        dA += (i ? "L" : "M") + x.toFixed(1) + " " + y(aVal).toFixed(1) + " ";
        dB += (i ? "L" : "M") + x.toFixed(1) + " " + y(bVal).toFixed(1) + " ";
      }
      path("orAline", dA.trim());
      path("orTrack", dB.trim());
    }

    // Sleep: nighttime systolic, with/without apnea surges (threshold at y=46)
    const buildSleep = (id, spiky) => {
      if (!document.getElementById(id)) return;
      const W = 300, N = 230;
      let d = "";
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * W;
        let yv = 100 + (srnd() - 0.5) * 12 + 6 * Math.sin(i * 0.28);
        if (spiky) {
          if (i % 9 === 0 && srnd() > 0.22) yv = 16 + srnd() * 24;      // surge above threshold
          else if (i % 9 === 1) yv = 64 + srnd() * 18;                  // recovery dip
        }
        yv = Math.max(12, Math.min(142, yv));
        d += (i ? "L" : "M") + x.toFixed(1) + " " + yv.toFixed(1) + " ";
      }
      path(id, d.trim());
    };
    buildSleep("sleepHealthy", false);
    buildSleep("sleepOSA", true);
  })();

  /* --- evidence interactions: draw-in, count-up, cursor scrubber --- */
  (() => {
    const cases = document.querySelectorAll(".ev-case");
    if (!cases.length) return;

    // measure each line so it can "draw in" via stroke-dashoffset
    document.querySelectorAll(".ev-line").forEach((p) => {
      try { p.style.setProperty("--len", p.getTotalLength().toFixed(1)); } catch (e) {}
    });

    const countUp = (el) => {
      const to = parseInt(el.dataset.to, 10) || 0;
      if (reduceMotion || to === 0) { el.textContent = to; return; }
      const dur = 1100, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-drawn");
          e.target.querySelectorAll(".ev-num").forEach(countUp);
          io.unobserve(e.target);
        });
      }, { threshold: 0.3 });
      cases.forEach((c) => io.observe(c));
    } else {
      cases.forEach((c) => { c.classList.add("is-drawn"); c.querySelectorAll(".ev-num").forEach(countUp); });
    }

    // OR chart: vertical scrubber + live mmHg readout following the cursor
    const chart = document.getElementById("orChart");
    const track = document.getElementById("orTrack");
    const plot = chart && chart.querySelector(".ev-plot");
    const scrub = chart && chart.querySelector(".ev-scrub");
    const readout = document.getElementById("orReadout");
    if (chart && track && plot && scrub && finePointer) {
      let samples = [];
      try {
        const L = track.getTotalLength();
        for (let i = 0; i <= 120; i++) samples.push(track.getPointAtLength((i / 120) * L));
      } catch (e) {}
      const yAtX = (vx) => {
        let best = samples[0];
        for (const s of samples) if (Math.abs(s.x - vx) < Math.abs(best.x - vx)) best = s;
        return best ? best.y : 115;
      };
      plot.addEventListener("mousemove", (ev) => {
        const r = plot.getBoundingClientRect();
        const px = ev.clientX - r.left;
        const vy = yAtX((px / r.width) * 600);
        scrub.style.setProperty("--sx", px.toFixed(1) + "px");
        scrub.style.setProperty("--sy", ((vy / 230) * r.height).toFixed(1) + "px");
        if (readout) readout.textContent = "≈ " + Math.round(40 + ((205 - vy) / 175) * 120) + " mmHg";
      }, { passive: true });
    }
  })();

  /* --- demo form (client-side only) --- */
  const form = document.getElementById("demoForm");
  const note = document.getElementById("formNote");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get("name") || "").toString().trim();
      const email = (data.get("email") || "").toString().trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !validEmail) {
        note.style.color = "#e8615c";
        note.textContent = "Please enter your name and a valid work email.";
        return;
      }
      note.style.color = "#9adf9a";
      note.textContent = `Thanks, ${name.split(" ")[0]}. We'll be in touch shortly.`;
      form.reset();
    });
  }
})();
