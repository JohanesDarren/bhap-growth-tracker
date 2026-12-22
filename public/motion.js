// Lightweight 60fps Motion, 3D Projection Canvas & Micro-Interaction Engine
// Zero external dependencies; honors prefers-reduced-motion.

const reduced = () =>
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let activeCanvasStop = null;

/**
 * Real-time 3D projected glacier & burgundy polyhedron sculpture on Canvas2D.
 * Supports mouse parallax, hover acceleration, click impulse spin, and DPR scaling.
 */
export function mount3DCrystal(container, opts = {}) {
  if (!container) return () => {};
  const existing = container.querySelector(".crystal-canvas");
  if (existing) existing.remove();

  const canvas = document.createElement("canvas");
  canvas.className = "crystal-canvas";
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(180, Math.floor(rect.width));
    height = Math.max(160, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  // Outer Icosahedron vertices & faces
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const outerFaces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  // Inner Octahedron (Burgundy Core)
  const innerVerts = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
  ];
  const innerFaces = [
    [0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0],
    [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5],
  ];

  // Orbiting stardust particles
  const particles = Array.from({ length: 28 }, (_, i) => ({
    angle: (i / 28) * Math.PI * 2,
    radius: 1.28 + (i % 4) * 0.14,
    y: (Math.sin(i * 1.9) * 0.45),
    speed: 0.2 + (i % 5) * 0.045,
    size: 1.2 + (i % 3) * 0.65,
    glacier: i % 3 !== 0,
  }));

  let rotX = 0.35;
  let rotY = 0;
  let targetX = 0.35;
  let targetY = 0;
  let spinBoost = 0;
  let hover = false;
  let rafId = 0;
  let last = performance.now();

  const onMove = (e) => {
    const r = container.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    targetX = 0.35 + ny * 0.9;
    targetY = nx * 1.1;
    hover = true;
  };
  const onLeave = () => {
    hover = false;
  };
  const onClick = () => {
    spinBoost = Math.min(spinBoost + 0.08, 0.18);
  };

  container.addEventListener("pointermove", onMove, { passive: true });
  container.addEventListener("pointerleave", onLeave, { passive: true });
  container.addEventListener("pointerdown", onClick, { passive: true });
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  function transform(v, ax, ay, scale) {
    const cy = Math.cos(ay), sy = Math.sin(ay);
    const cx = Math.cos(ax), sx = Math.sin(ax);
    const x1 = v[0] * cy - v[2] * sy;
    const z1 = v[0] * sy + v[2] * cy;
    const y2 = v[1] * cx - z1 * sx;
    const z2 = v[1] * sx + z1 * cx;
    const fov = 3.2;
    const perspective = fov / (fov + z2 + 1.1);
    return {
      x: x1 * scale * perspective,
      y: y2 * scale * perspective,
      z: z2,
      rx: x1,
      ry: y2,
      rz: z2,
    };
  }

  function renderFrame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const isReduced = reduced();

    if (!isReduced) {
      rotY += dt * (hover ? 0.55 : 0.28) + spinBoost;
      spinBoost *= 0.92;
      rotX += (targetX - rotX) * 0.05;
      if (!hover) targetX = 0.35 + Math.sin(now * 0.0007) * 0.18;
      if (hover) rotY += (targetY - (rotY % (Math.PI * 2))) * 0.0015;
    }

    ctx.clearRect(0, 0, width, height);

    const cx = width * (opts.alignX ?? 0.5);
    const cy = height * (opts.alignY ?? 0.5);
    const baseScale = Math.min(width, height) * (opts.scale ?? 0.44);
    const breath = isReduced ? 1 : 1 + Math.sin(now * 0.0018) * 0.025;

    // Soft ambient glow halo behind crystal
    const halo = ctx.createRadialGradient(cx, cy, baseScale * 0.05, cx, cy, baseScale * 1.6);
    halo.addColorStop(0, "rgba(184, 223, 240, 0.26)");
    halo.addColorStop(0.5, "rgba(123, 30, 58, 0.14)");
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, baseScale * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Orbital ring lines (subtle tilted ellipse)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(now * 0.0005) * 0.08 - 0.28);
    ctx.strokeStyle = "rgba(200, 225, 237, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, baseScale * 1.28, baseScale * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Back particles
    const projectedParticles = particles.map((p) => {
      const a = p.angle + (isReduced ? 0 : now * 0.0005 * p.speed);
      const px = Math.cos(a) * p.radius;
      const pz = Math.sin(a) * p.radius;
      const t = transform([px, p.y, pz], rotX * 0.6, rotY * 0.2, baseScale);
      return { ...t, ...p };
    });

    const drawParticle = (p) => {
      const alpha = Math.max(0.15, Math.min(0.85, 0.55 - p.z * 0.25));
      ctx.fillStyle = p.glacier
        ? `rgba(200, 229, 242, ${alpha})`
        : `rgba(232, 165, 186, ${alpha})`;
      ctx.beginPath();
      ctx.arc(cx + p.x, cy + p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    };

    projectedParticles.filter((p) => p.z > 0).forEach(drawParticle);

    // Inner Burgundy Core (Octahedron)
    const iPts = innerVerts.map((v) =>
      transform(v, -rotX * 1.2, -rotY * 1.5, baseScale * 0.54 * breath),
    );
    const iFaces = innerFaces
      .map((f) => {
        const a = iPts[f[0]], b = iPts[f[1]], c = iPts[f[2]];
        return { a, b, c, z: (a.z + b.z + c.z) / 3 };
      })
      .sort((u, v) => v.z - u.z);

    iFaces.forEach(({ a, b, c }) => {
      const ux = b.rx - a.rx, uy = b.ry - a.ry, uz = b.rz - a.rz;
      const vx = c.rx - a.rx, vy = c.ry - a.ry, vz = c.rz - a.rz;
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      const light = Math.max(0, (nx * 0.4 - ny * 0.6 - nz * 0.7) / nLen);
      ctx.beginPath();
      ctx.moveTo(cx + a.x, cy + a.y);
      ctx.lineTo(cx + b.x, cy + b.y);
      ctx.lineTo(cx + c.x, cy + c.y);
      ctx.closePath();
      ctx.fillStyle = `rgba(${Math.round(130 + light * 90)}, ${Math.round(30 + light * 45)}, ${Math.round(62 + light * 55)}, ${0.52 + light * 0.3})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(248, 214, 224, 0.42)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });

    // Outer Glacier Crystal (Icosahedron)
    const oPts = rawVerts.map((v) =>
      transform(v, rotX, rotY, baseScale * breath),
    );
    const oFaces = outerFaces
      .map((f) => {
        const a = oPts[f[0]], b = oPts[f[1]], c = oPts[f[2]];
        return { a, b, c, z: (a.z + b.z + c.z) / 3 };
      })
      .sort((u, v) => v.z - u.z);

    oFaces.forEach(({ a, b, c }) => {
      const ux = b.rx - a.rx, uy = b.ry - a.ry, uz = b.rz - a.rz;
      const vx = c.rx - a.rx, vy = c.ry - a.ry, vz = c.rz - a.rz;
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      const light = Math.max(0, (nx * 0.45 - ny * 0.55 - nz * 0.65) / nLen);
      const facing = nz < 0 ? 1 : 0.4;
      ctx.beginPath();
      ctx.moveTo(cx + a.x, cy + a.y);
      ctx.lineTo(cx + b.x, cy + b.y);
      ctx.lineTo(cx + c.x, cy + c.y);
      ctx.closePath();
      ctx.fillStyle = `rgba(${Math.round(145 + light * 95)}, ${Math.round(205 + light * 45)}, ${Math.round(230 + light * 25)}, ${(0.08 + light * 0.16) * facing})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(218, 239, 249, ${0.22 + light * 0.44})`;
      ctx.lineWidth = facing === 1 ? 1.05 : 0.6;
      ctx.stroke();
    });

    // Vertex glints
    oPts.forEach((p) => {
      if (p.z < 0.2) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Front particles
    projectedParticles.filter((p) => p.z <= 0).forEach(drawParticle);

    if (!isReduced) rafId = requestAnimationFrame(renderFrame);
  }

  renderFrame(performance.now());

  return () => {
    cancelAnimationFrame(rafId);
    ro.disconnect();
    container.removeEventListener("pointermove", onMove);
    container.removeEventListener("pointerleave", onLeave);
    container.removeEventListener("pointerdown", onClick);
    canvas.remove();
  };
}

/**
 * Celebratory burgundy & glacier particle burst when saving entries.
 */
export function celebrate(originEl) {
  if (reduced()) return;
  const canvas = document.createElement("canvas");
  canvas.className = "confetti-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const rect = originEl?.getBoundingClientRect?.() || {
    left: w / 2,
    top: h / 2,
    width: 0,
    height: 0,
  };
  const sx = rect.left + rect.width / 2;
  const sy = rect.top + rect.height / 2;

  const palette = ["#6b1a34", "#9c2b4c", "#4e8faf", "#c8e1ed", "#1e526c", "#f3cad6"];
  const pieces = Array.from({ length: 34 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.25;
    const speed = 3.2 + Math.random() * 5.2;
    return {
      x: sx,
      y: sy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.24,
      size: 4 + Math.random() * 4.5,
      color: palette[i % palette.length],
      life: 1,
      circle: i % 3 === 0,
    };
  });

  let start = performance.now();
  function tick(now) {
    const t = now - start;
    ctx.clearRect(0, 0, w, h);
    let alive = false;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.985;
      p.rot += p.vr;
      p.life = Math.max(0, 1 - t / 1100);
      if (p.life <= 0) continue;
      alive = true;
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.circle) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      }
      ctx.restore();
    }
    if (alive && t < 1150) requestAnimationFrame(tick);
    else canvas.remove();
  }
  requestAnimationFrame(tick);
}

/**
 * Smooth animated count-up for numeric KPI values and ring labels.
 */
export function animateNumbers(root) {
  if (!root || reduced()) return;
  root.querySelectorAll("[data-count-to]").forEach((el) => {
    const target = Number(el.dataset.countTo);
    const suffix = el.dataset.countSuffix || "";
    if (!Number.isFinite(target)) return;
    const start = performance.now();
    const dur = 520;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/**
 * Smooth sliding underline indicator on the slim top navbar.
 */
export function syncNavIndicator(navEl) {
  if (!navEl) return;
  let line = navEl.querySelector(".nav-ink");
  if (!line) {
    line = document.createElement("span");
    line.className = "nav-ink";
    line.setAttribute("aria-hidden", "true");
    navEl.appendChild(line);
  }
  const active = navEl.querySelector("button.active");
  if (!active) {
    line.style.opacity = "0";
    return;
  }
  const navRect = navEl.getBoundingClientRect();
  const btnRect = active.getBoundingClientRect();
  const left = btnRect.left - navRect.left + navEl.scrollLeft + 10;
  const width = Math.max(12, btnRect.width - 20);
  line.style.opacity = "1";
  line.style.width = width + "px";
  line.style.transform = `translateX(${left}px)`;
}

/**
 * Smooth spring-sliding liquid glass bubble indicator on the bottom dock.
 */
export function syncDockIndicator(dockEl) {
  if (!dockEl) return;
  let bubble = dockEl.querySelector(".dock-bubble");
  if (!bubble) {
    bubble = document.createElement("span");
    bubble.className = "dock-bubble";
    bubble.setAttribute("aria-hidden", "true");
    dockEl.prepend(bubble);
  }
  const active = dockEl.querySelector("button[aria-current]:not(.dock-plus)");
  if (!active) {
    bubble.style.opacity = "0";
    bubble.style.transform = "translate3d(0, 0, 0) scale(0.75)";
    return;
  }
  const dockRect = dockEl.getBoundingClientRect();
  const btnRect = active.getBoundingClientRect();
  const left = btnRect.left - dockRect.left;
  const top = btnRect.top - dockRect.top;
  bubble.style.opacity = "1";
  bubble.style.width = btnRect.width + "px";
  bubble.style.height = btnRect.height + "px";
  bubble.style.transform = `translate3d(${left}px, ${top}px, 0) scale(1)`;
}

/**
 * Subtle 3D perspective tilt + specular light sheen on interactive surfaces.
 */
export function bindTilt(root) {
  if (!root || reduced() || !window.matchMedia("(hover: hover)").matches) return;
  root.querySelectorAll(".tilt-card").forEach((card) => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = "1";
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 5.5;
      const ry = (px - 0.5) * 6.5;
      card.style.setProperty("--rx", rx.toFixed(2) + "deg");
      card.style.setProperty("--ry", ry.toFixed(2) + "deg");
      card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      card.classList.add("is-tilting");
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.classList.remove("is-tilting");
    });
  });
}

/**
 * Scroll-reveal observer for guide spreads and animated sections.
 */
export function bindReveals(root) {
  if (!root) return;
  const items = root.querySelectorAll(".reveal");
  if (!items.length) return;
  if (reduced() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14 },
  );
  items.forEach((el) => io.observe(el));
}

/**
 * Link guide callout rows with matching pins inside mock screenshots.
 */
export function bindGuideHotspots(root) {
  if (!root) return;
  root.querySelectorAll(".guide-spread").forEach((spread) => {
    const activate = (id) => {
      spread.querySelectorAll("[data-pin]").forEach((el) => {
        el.classList.toggle("is-hot", id !== null && el.dataset.pin === id);
      });
    };
    spread.querySelectorAll("[data-pin]").forEach((el) => {
      el.addEventListener("pointerenter", () => activate(el.dataset.pin));
      el.addEventListener("pointerleave", () => activate(null));
      el.addEventListener("click", () => {
        const hot = el.classList.contains("is-hot");
        activate(hot ? null : el.dataset.pin);
      });
    });
  });
}

/**
 * Mount interactive 3D canvas inside hero or login cover.
 */
export function mountSceneForView(app) {
  if (activeCanvasStop) {
    activeCanvasStop();
    activeCanvasStop = null;
  }
  const target = app.querySelector("[data-crystal-slot]");
  if (!target) return;
  const isLogin = target.classList.contains("cover");
  activeCanvasStop = mount3DCrystal(target, {
    alignX: isLogin ? 0.52 : 0.78,
    alignY: isLogin ? 0.44 : 0.5,
    scale: isLogin ? 0.34 : 0.42,
  });
}

let activeCrewStop = null;

/**
 * Interactive controller for the animated BHAP login mascot crew:
 * - Eyes smoothly follow pointer cursor across the screen
 * - Crew ducks & closes eyes playfully while typing password
 * - Crew perks up and peeks toward the form when typing email
 * - Clicking any mascot triggers a joyful spring jump, mini confetti burst & speech bubble
 */
export function bindLoginCrew(root) {
  if (activeCrewStop) {
    activeCrewStop();
    activeCrewStop = null;
  }
  const stage = root?.querySelector?.(".crew-stage");
  if (!stage) return;
  const pupils = Array.from(stage.querySelectorAll(".m-pupil"));
  const mascots = Array.from(stage.querySelectorAll(".mascot"));
  const bubble = stage.querySelector(".crew-bubble");
  const emailInput = root.querySelector('input[type="email"]');
  const passInput = root.querySelector('input[type="password"]');
  let bubbleTimer = 0;

  const movePupilsTo = (clientX, clientY) => {
    if (reduced() || stage.classList.contains("is-shy")) return;
    pupils.forEach((p) => {
      const r = p.getBoundingClientRect();
      if (!r.width) return;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const angle = Math.atan2(clientY - cy, clientX - cx);
      const dist = Math.min(2.6, Math.hypot(clientX - cx, clientY - cy) / 55);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      p.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
    });
  };

  const onPointerMove = (e) => movePupilsTo(e.clientX, e.clientY);
  const onPointerLeave = () => {
    pupils.forEach((p) => {
      p.style.transform = "";
    });
  };

  const onPassFocus = () => {
    stage.classList.add("is-shy");
    stage.classList.remove("is-peek");
    pupils.forEach((p) => (p.style.transform = "translate(0px, 1.5px)"));
  };
  const onPassBlur = () => stage.classList.remove("is-shy");

  const onEmailFocus = () => {
    stage.classList.remove("is-shy");
    stage.classList.add("is-peek");
    if (emailInput) {
      const r = emailInput.getBoundingClientRect();
      movePupilsTo(r.left + 40, r.top + r.height / 2);
    }
  };
  const onEmailBlur = () => {
    stage.classList.remove("is-peek");
    onPointerLeave();
  };

  const cleanups = [];
  mascots.forEach((btn) => {
    const onClick = () => {
      btn.classList.remove("is-excited");
      void btn.offsetWidth;
      btn.classList.add("is-excited");
      celebrate(btn);
      if (bubble && btn.dataset.say) {
        bubble.textContent = btn.dataset.say;
        bubble.hidden = false;
        bubble.classList.remove("is-pop");
        void bubble.offsetWidth;
        bubble.classList.add("is-pop");
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => {
          bubble.classList.remove("is-pop");
          bubble.hidden = true;
        }, 2800);
      }
      setTimeout(() => btn.classList.remove("is-excited"), 650);
    };
    btn.addEventListener("click", onClick);
    cleanups.push(() => btn.removeEventListener("click", onClick));
  });

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", onPointerLeave, { passive: true });
  passInput?.addEventListener("focus", onPassFocus);
  passInput?.addEventListener("blur", onPassBlur);
  emailInput?.addEventListener("focus", onEmailFocus);
  emailInput?.addEventListener("blur", onEmailBlur);

  activeCrewStop = () => {
    clearTimeout(bubbleTimer);
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerleave", onPointerLeave);
    passInput?.removeEventListener("focus", onPassFocus);
    passInput?.removeEventListener("blur", onPassBlur);
    emailInput?.removeEventListener("focus", onEmailFocus);
    emailInput?.removeEventListener("blur", onEmailBlur);
    cleanups.forEach((fn) => fn());
  };
}

let activeCarouselStop = null;
let heroLineScroll = 0;

/**
 * Continuous auto-drifting clothesline gallery for the Dashboard hero.
 * Pins stay locked onto the sagging twine curve while prints gently sway.
 * Strictly non-interactive: no pointer, drag, swipe, click, or wheel listeners.
 */
export function bindHeroCarousel(root) {
  if (activeCarouselStop) {
    activeCarouselStop();
    activeCarouselStop = null;
  }
  const slot = root?.querySelector?.(".hero-carousel-slot");
  const track = root?.querySelector?.("[data-hero-carousel]");
  if (!slot || !track) return;

  const items = Array.from(track.querySelectorAll(".hero-hang"));
  if (!items.length) return;

  const twineSvg = slot.querySelector("[data-hero-twine]");
  const twineLine = slot.querySelector("[data-twine-line]");
  const twineShadow = slot.querySelector("[data-twine-shadow]");

  let slotW = 0;
  let slotH = 0;
  let y0 = 14;
  let cy = 34;
  let gap = 22;
  let speed = 32; // px per second
  let totalSpan = 0;
  let metas = [];

  const measure = () => {
    slotW = Math.max(240, slot.clientWidth);
    slotH = Math.max(150, slot.clientHeight);
    const isPhone = slotW < 460;
    const isTablet = slotW < 700;
    y0 = isPhone ? 12 : 14;
    cy = isPhone ? 28 : isTablet ? 32 : 34;
    gap = isPhone ? 18 : isTablet ? 20 : 24;
    speed = isPhone ? 24 : 30;

    if (twineSvg && twineLine && twineShadow) {
      twineSvg.setAttribute("viewBox", `0 0 ${slotW} 56`);
      const d = `M 0,${y0} Q ${(slotW / 2).toFixed(1)},${cy} ${slotW},${y0}`;
      twineLine.setAttribute("d", d);
      twineShadow.setAttribute("d", `M 0,${y0 + 2.5} Q ${(slotW / 2).toFixed(1)},${cy + 2.5} ${slotW},${y0 + 2.5}`);
    }

    // Reserve exact vertical budget inside slot so no photo ever clips or exits the welcome card
    const maxRopeY = 0.5 * y0 + 0.5 * cy; // quadratic bezier midpoint at t=0.5
    const safeBottomPad = isPhone ? 10 : 12;
    const pinToPrint = isPhone ? 8 : 9;
    const printFrameVert = isPhone ? 12 : 14; // top + bottom polaroid edge
    const swaySafety = 6;
    const maxImgH = Math.max(76, Math.floor(slotH - maxRopeY - pinToPrint - printFrameVert - swaySafety - safeBottomPad));

    let cursor = 0;
    metas = items.map((el, i) => {
      const ratio = Number(el.dataset.ratio) || 0.75;
      const baseTilt = Number(el.dataset.tilt) || 0;
      const imgEl = el.querySelector("img");
      let imgH = maxImgH;
      if (ratio >= 1.5) imgH = Math.round(maxImgH * 0.78);
      else if (ratio >= 1.15) imgH = Math.round(maxImgH * 0.87);
      else if (ratio < 0.6) imgH = Math.round(maxImgH * 0.96);
      const imgW = Math.round(imgH * ratio);
      const frameW = imgW + (isPhone ? 8 : 10);
      if (imgEl) {
        imgEl.style.width = `${imgW}px`;
        imgEl.style.height = `${imgH}px`;
      }
      el.style.width = `${frameW}px`;
      const meta = {
        el,
        baseX: cursor,
        w: frameW,
        half: frameW / 2,
        tilt: baseTilt,
        phase: i * 1.17,
        freq: 0.78 + (i % 5) * 0.08,
      };
      cursor += frameW + gap;
      return meta;
    });
    totalSpan = Math.max(cursor, slotW + 100);
    heroLineScroll = ((heroLineScroll % totalSpan) + totalSpan) % totalSpan;
  };

  const ropeY = (t) => {
    const u = Math.max(0, Math.min(1, t));
    const inv = 1 - u;
    return inv * inv * y0 + 2 * inv * u * cy + u * u * y0;
  };

  const ropeSlopeDeg = (t) => {
    const u = Math.max(0, Math.min(1, t));
    const dy = 2 * (1 - 2 * u) * (cy - y0);
    return (Math.atan2(dy, slotW) * 180) / Math.PI;
  };

  const paint = (timeSec) => {
    const offscreenMargin = 220;
    const isReduced = reduced();
    for (let i = 0; i < metas.length; i++) {
      const m = metas[i];
      let x = m.baseX - heroLineScroll;
      x = ((x % totalSpan) + totalSpan) % totalSpan;
      // Keep wrap point cleanly outside the visible viewport on either edge
      if (x > totalSpan - offscreenMargin) x -= totalSpan;
      const centerX = x + m.half;
      const visible = centerX > -m.w - 40 && centerX < slotW + m.w + 40;
      if (!visible) {
        if (m.el.style.visibility !== "hidden") m.el.style.visibility = "hidden";
        continue;
      }
      if (m.el.style.visibility !== "visible") m.el.style.visibility = "visible";
      const t = centerX / slotW;
      const y = ropeY(t);
      const slope = ropeSlopeDeg(t) * 0.55;
      const sway = isReduced ? 0 : Math.sin(timeSec * m.freq + m.phase) * 2.1;
      const rot = m.tilt + slope + sway;
      m.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    }
  };

  measure();
  paint(0);

  let raf = 0;
  let last = performance.now();
  const isReduced = reduced();

  const tick = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!isReduced) {
      heroLineScroll = (heroLineScroll + speed * dt) % totalSpan;
      paint(now / 1000);
      raf = requestAnimationFrame(tick);
    }
  };

  if (!isReduced) {
    raf = requestAnimationFrame(tick);
  }

  let ro = null;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => {
      measure();
      paint(performance.now() / 1000);
    });
    ro.observe(slot);
  }

  activeCarouselStop = () => {
    if (raf) cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
  };
}



