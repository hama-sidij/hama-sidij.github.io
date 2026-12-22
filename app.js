(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = (s) => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (v) => v * v * (3 - 2 * v);

  /* ================= Interface ================= */
  if (!calm) {
    document.documentElement.classList.add("js");

    // Nom : chaque lettre arrive depuis l'espace
    const h1 = document.querySelector("h1"), name = h1.textContent;
    h1.setAttribute("aria-label", name);
    let n = 0;
    h1.innerHTML = name.split(" ").map((w) => `<span class="word" aria-hidden="true">${[...w].map((c) =>
      `<span class="ch" style="--i:${n++};--x:${Math.random() * 300 - 150}px;--y:${Math.random() * 300 - 150}px">${c}</span>`).join("")}</span>`).join(" ");

    all("h2").forEach((h) => {
      h.setAttribute("aria-label", h.textContent);
      h.innerHTML = h.textContent.split(" ").map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" ");
    });
    [".path li", ".skills > div", ".certs article", ".facts > div", ".choices article", ".pair figure", ".next li"].forEach((s) => all(s).forEach((e, i) => {
      e.classList.add("rise");
      e.style.setProperty("--i", s === ".path li" ? 0 : i);
    }));
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
    }), { rootMargin: "0px 0px -10% 0px" });
    all("h2, .rise").forEach((e) => seen.observe(e));

    if (matchMedia("(hover: hover)").matches) all(".shot").forEach((s) => {
      s.classList.add("tilt");
      s.addEventListener("pointermove", (e) => {
        const r = s.getBoundingClientRect();
        s.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 16 + "deg");
        s.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 16 + "deg");
      });
      s.addEventListener("pointerleave", () => { s.style.setProperty("--rx", "0deg"); s.style.setProperty("--ry", "0deg"); });
    });
  }
  const decks = all(".deck").map((d) => [...d.children]);
  decks.forEach((d) => d.forEach((c, i) => c.style.setProperty("--n", i)));
  const hero = document.querySelector(".hero");
  const path = document.querySelector(".path"), steps = all(".path li");
  const sticky = matchMedia("(min-width: 901px) and (min-height: 640px)");

  function interfaceFrame() {
    if (calm) return;
    // Les cartes recouvertes reculent
    decks.forEach((d) => {
      const tops = d.map((c) => c.getBoundingClientRect().top);
      d.forEach((c, i) => {
        if (!sticky.matches || i === d.length - 1) { c.style.transform = ""; return; }
        const cover = clamp(1 - (tops[i + 1] - tops[i] - 14) / innerHeight);
        c.style.transform = cover > 0 ? `scale(${1 - cover * 0.07}) rotateX(${-cover * 5}deg)` : "";
      });
    });
    // Le texte d'accueil s'efface pendant que la caméra entre dans le cerveau
    if (hero) {
    const gone = clamp((scrollY / innerHeight - 0.15) / 0.5);
    hero.style.opacity = 1 - gone;
    hero.style.transform = gone ? `translateY(${-gone * 60}px) scale(${1 + gone * 0.06})` : "";
    hero.style.visibility = gone === 1 ? "hidden" : "";
    }
    if (!path) return;
    const r = path.getBoundingClientRect(), p = clamp((innerHeight * 0.62 - r.top) / r.height);
    path.style.setProperty("--p", p);
    steps.forEach((s) => s.classList.toggle("on", s.offsetTop + 10 <= p * r.height));
  }

  /* ================= Scène 3D (WebGL) ================= */
  const canvas = document.getElementById("scene");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) {
    canvas.remove();
    const tick = () => { interfaceFrame(); requestAnimationFrame(tick); };
    return tick();
  }

  const small = innerWidth < 760;
  const N = small ? 11000 : 28000;
  const R = Math.random, TAU = Math.PI * 2;
  const pick = (a) => a[Math.floor(R() * a.length)];
  const ball = (r) => { const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u); return [r * s * Math.cos(a), r * u, r * s * Math.sin(a)]; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  // Une forme donne pour chaque particule un départ et une arrivée : la particule circule entre les deux
  function shape(make) {
    const d = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) { const [p, q] = make(i); d.set(p, i * 6); d.set(q || p, i * 6 + 3); }
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    return b;
  }

  // 0. Cerveau : les particules se posent sur les plis, les sillons restent sombres
  const fold = (x, y, z) => Math.abs(Math.sin(6.5 * x + 2.1 * Math.sin(4.3 * y + 2.6 * z) + 2.3 * Math.sin(6.4 * y + 2 * Math.sin(5.2 * x + 3 * z))));
  const brain = () => {
    const kind = R();
    if (kind < 0.09) { // cervelet, strié
      for (;;) {
        const d = ball(1), y = d[1] * 0.27 - 0.56;
        if (R() < Math.pow(Math.abs(Math.sin(y * 42 + d[0] * 3)), 2)) return [[d[0] * 0.42 - 0.82, y, d[2] * 0.52]];
      }
    }
    if (kind < 0.125) { // tronc
      const t = R(), a = R() * TAU, r = 0.15 - t * 0.04;
      return [[-0.34 - t * 0.2 + Math.cos(a) * r, -0.5 - t * 0.68, Math.sin(a) * r]];
    }
    for (;;) {
      const d = ball(1), side = d[2] < 0 ? -1 : 1;
      let x, y, z;
      if (kind < 0.27) { // lobe temporal
        x = d[0] * 0.66 + 0.24; y = d[1] * 0.25 - 0.44 + (x - 0.24) * 0.14; z = side * 0.42 + d[2] * 0.25;
      } else { // hémisphères
        x = d[0] * 1.28;
        y = d[1] * (d[1] < 0 ? 0.5 : 0.92) - 0.1 * Math.max(0, -d[0]);
        z = d[2] * 0.7 * (1 - 0.2 * Math.max(0, d[0])) + side * 0.05;
      }
      const f = fold(x, y, z);
      if (R() < (f > 0.955 ? 1 : 0.07 * f)) { const k = 0.93 + 0.07 * f + R() * 0.012; return [[x * k, y * k, z * k]]; }
    }
  };
  // 1. Réseau de neurones : les signaux voyagent de couche en couche
  const layers = [6, 11, 15, 11, 5].map((k, l) => Array.from({ length: k }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / k) * (0.55 + k * 0.05), a = i * 2.39996 + l;
    return [(l - 2) * 0.86, r * Math.sin(a), r * Math.cos(a)];
  }));
  const neurons = layers.flat();
  const network = () => {
    if (R() < 0.34) return [add(pick(neurons), ball(0.06))];
    const l = Math.floor(R() * 4);
    return [pick(layers[l]), pick(layers[l + 1])];
  };
  // 2. Tunnel de données
  const tunnel = () => {
    const lane = Math.floor(R() * 90) / 90 * TAU, r = 1.15 + Math.pow(R(), 2) * 1.9;
    const x = Math.cos(lane) * r, y = Math.sin(lane) * r;
    return [[x, y, -13], [x, y, 3.8]];
  };
  // 3. Serveurs cubiques qui s'échangent des blocs
  const servers = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -2; z <= 1; z++) servers.push([x * 1.1, y * 1.1, z * 1.1]);
  const cluster = () => {
    if (R() < 0.2) {
      const a = pick(servers), b = [...a], k = Math.floor(R() * 3);
      b[k] += b[k] > 0.5 ? -1.1 : 1.1;
      return [a, b];
    }
    const h = 0.27, c = [0, 1, 2].map(() => (R() < 0.5 ? -h : h));
    c[Math.floor(R() * 3)] = (R() * 2 - 1) * h;
    return [add(pick(servers), c)];
  };
  // 4. Double hélice
  const helix = () => {
    const y = R() * 7 - 3.5, a = y * 2.1, k = R();
    if (k < 0.24) {
      const s = Math.round(y * 5) / 5, b = s * 2.1;
      return [[Math.cos(b) * 0.85, s, Math.sin(b) * 0.85], [-Math.cos(b) * 0.85, s, -Math.sin(b) * 0.85]];
    }
    const f = k < 0.62 ? 1 : -1;
    return [add([Math.cos(a) * 0.85 * f, y, Math.sin(a) * 0.85 * f], ball(0.05 * R()))];
  };
  // 5. Globe et ses anneaux
  const globe = (i) => {
    if (R() < 0.26) {
      const a = R() * TAU, r = pick([1.75, 1.95, 2.3]) + R() * 0.03, t = r > 2.2 ? 0.5 : -0.3;
      return [[Math.cos(a) * r, Math.sin(a) * r * t, Math.sin(a) * r]];
    }
    const u = 1 - 2 * (i + 0.5) / N, s = Math.sqrt(1 - u * u), a = i * 2.39996;
    return [[s * Math.cos(a) * 1.35, u * 1.35, s * Math.sin(a) * 1.35]];
  };
  // 6. Le prénom, écrit en particules
  const word = (() => {
    const c = document.createElement("canvas").getContext("2d");
    c.canvas.width = 640; c.canvas.height = 180;
    c.font = "900 170px 'Avenir Next', Arial, sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("HAMA", 320, 96, 620);
    const d = c.getImageData(0, 0, 640, 180).data, pts = [];
    for (let y = 0; y < 180; y += 2) for (let x = 0; x < 640; x += 2) if (d[(y * 640 + x) * 4 + 3] > 128) pts.push([(x - 320) / 165, (90 - y) / 165, 0]);
    return () => [add(pick(pts), [R() * 0.012, R() * 0.012, (R() - 0.5) * 0.28])];
  })();

  // 7. La ville : des immeubles, et les signalements qui montent des rues
  const blocks = [];
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) {
    const far = Math.hypot(x, z);
    if (far < 2.9) blocks.push([x * 0.58, z * 0.58, 0.35 + R() * 0.35 + Math.max(0, 1.9 - far) * (0.35 + R() * 0.45)]);
  }
  const homes = blocks.flatMap((b) => Array(Math.ceil(b[2] * 6)).fill(b)); // les tours reçoivent plus de points
  const city = () => {
    const kind = R(), g = -0.85, w = 0.17;
    if (kind < 0.05) { // signalements : un trait lumineux au-dessus de quelques immeubles
      const [x, z, h] = blocks[Math.floor(R() * 7) * 3];
      return [[x, g + h, z], [x, g + h + 0.9, z]];
    }
    if (kind < 0.2) { // rues
      const a = (Math.floor(R() * 6) - 2.5) * 0.58, l = 1.65 * (R() < 0.5 ? 1 : -1);
      return R() < 0.5 ? [[a, g, -l], [a, g, l]] : [[-l, g, a], [l, g, a]];
    }
    const [x, z, h] = pick(homes), sx = R() < 0.5 ? w : -w, sz = R() < 0.5 ? w : -w, u = (R() * 2 - 1) * w;
    if (kind < 0.55) return [[x + sx, g + R() * h, z + sz]]; // arêtes
    const y = kind < 0.75 ? h : Math.floor(R() * h / 0.13) * 0.13; // toits et étages
    return [R() < 0.5 ? [x + u, g + y, z + sz] : [x + sx, g + y, z + u]];
  };

  /* Un décor par ligne. Chaque repère data-scene de la page donne le numéro du décor à afficher.
     spin : rotation continue ; yaw : angle de vue ; x, y, s : place et taille (grand écran) ; my, ms : idem sur mobile
     light : intensité ; dot : taille des points ; from, to : avancée de la caméra pendant la section
     solid : cache l'arrière ; bend : courbe le tunnel ; pulse : impulsions ; sway : balancement */
  const base = { spin: 0, yaw: 0, y: 0, s: 1, my: 0, dot: 1, from: 0, to: 0, solid: 0, bend: 0, pulse: 0, sway: 1 };
  const decors = [
    { make: brain, yaw: -0.5, x: 0.86, y: 0.06, s: 1.22, my: 0.8, ms: 0.72, light: 0.72, dot: 0.55, solid: 1, pulse: 1, to: 0.5 },
    { make: network, wires: 1, x: 0.1, s: 1.15, ms: 0.62, light: 0.62, from: 0.2, to: 1.3, dot: 0.9 },
    { make: tunnel, x: 0, ms: 0.8, light: 0.8, bend: 1, sway: 0.2 },
    { make: cluster, spin: 0.12, x: 0.5, y: 0.1, s: 1.1, ms: 0.7, light: 0.36, to: 1.7 },
    { make: helix, spin: 0.5, x: 1.45, ms: 0.9, light: 0.34, from: 0.2, to: 0.9 },
    { make: globe, spin: 0.3, x: 1.2, y: 0.5, s: 0.95, ms: 0.75, light: 0.3, solid: 0.6, dot: 0.9, pulse: 0.4 },
    { make: word, x: 0, y: 0.5, my: 0.85, ms: 0.48, light: 0.36, dot: 0.85, sway: 0, pulse: 0.5 },
    { make: city, spin: 0.16, x: 0.85, y: -0.08, s: 1.15, my: 0.75, ms: 0.6, light: 0.6, dot: 0.45, solid: 0.5, sway: 1, to: 0.5 },
  ];
  const marks = all("[data-scene]"), home = marks.length === 7;
  const built = {};
  const scenes = marks.map((el) => {
    const n = +el.dataset.scene;
    const s = { ...base, ...decors[n], b: built[n] ||= shape(decors[n].make) };
    // Sur la page d'un projet, le décor reste à droite et discret derrière le texte
    if (!home && el !== marks[0]) { s.x = Math.max(s.x, +el.dataset.x || 0); s.light *= small ? 0.32 : 0.6; s.to *= 0.4; }
    return s;
  });

  // Connexions visibles entre les neurones
  const wires = [];
  for (let l = 0; l < 4; l++) layers[l].forEach((a) => layers[l + 1].forEach((b) => {
    if (R() < 0.62) { const z = R() * 0.6, w = 0.25 + R() * 0.35; [a, b].forEach((v) => wires.push(...v, 0, z, w)); }
  }));
  const buffer = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const wireBuf = buffer(new Float32Array(wires));
  const seeds = buffer(Float32Array.from({ length: N * 4 }, R));
  const quad = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));

  function program(v, f, attribs) {
    const g = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, src]) => {
      const s = gl.createShader(t);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(g, s);
    });
    attribs.forEach((a, i) => gl.bindAttribLocation(g, i, a));
    gl.linkProgram(g);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(g, i).name; u[n] = gl.getUniformLocation(g, n); }
    return { g, u, n: attribs.length };
  }

  // Caméra commune aux points et aux lignes
  const camera = `
    precision highp float;
    uniform float time, scale, aspect, dolly, bend;
    uniform vec2 offset, tilt;
    vec3 turn(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, c*p.z - s*p.x); }
    vec3 pitch(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); }
    vec3 view(vec3 p) { return pitch(turn(p, tilt.x), tilt.y) * scale; }
    vec2 project(vec3 p, float depth) {
      vec2 curve = vec2(sin(time * .31), cos(time * .23)) * depth * depth * .0065 * bend;
      return (p.xy + curve) * 2.1 / max(depth, .1) + offset;
    }`;
  const points = program(camera + `
    attribute vec3 aP, aQ, bP, bQ;
    attribute vec4 seed;
    uniform float blend, intro, spinA, spinB, dpr, light, speed, dot_, solid, pulse, blur;
    uniform vec2 mouse;
    uniform vec3 wave;
    varying vec3 color;
    varying float alpha, soft;
    float flow(vec3 p, vec3 q, float f) { return distance(p, q) < .001 ? 1. : smoothstep(0., .12, f) * smoothstep(1., .88, f); }
    void main() {
      float f = fract(seed.x + time * (.07 + seed.y * .13) + speed * (.3 + seed.y));
      vec3 a = turn(mix(aP, aQ, f), spinA), b = turn(mix(bP, bQ, f), spinB);
      float m = smoothstep(0., 1., clamp((blend - seed.z * .4) / .6, 0., 1.));
      vec3 p = mix(a, b, m);
      vec3 burst = normalize(seed.xyw - .5 + .001);
      float swirl = sin(m * 3.14159);
      p = turn(p + burst * swirl * (.35 + seed.w * .9), swirl * 1.1);
      float k = clamp((intro - seed.z * .45) / .55, 0., 1.);
      k = 1. - pow(1. - k, 3.);
      p = turn(mix(burst * (3. + seed.w * 5.), p, k), (1. - k) * 2.5);
      float hue = smoothstep(-.75, .75, p.x * .8 + p.y * .7 + (seed.y - .5) * .7);
      // Impulsions électriques : des ondes qui partent de l'avant
      float beat = pow(.5 + .5 * sin(distance(p, vec3(1., .2, .3)) * 5.5 - time * 2.1), 18.)
                 + pow(.5 + .5 * sin(distance(p, vec3(-.9, .5, .2)) * 4.2 - time * 1.5 + 2.), 22.);
      beat *= pulse * k;
      p += .014 * sin(time * vec3(1.1, 1.3, .9) + seed.xyz * 40.);
      p = view(p);
      float back = mix(1., smoothstep(-.3, .5, p.z), solid);
      float depth = 4.6 - dolly - p.z;
      vec2 s = project(p, depth);
      vec2 away = s - mouse; float d = length(away);
      s += away / max(d, .001) * .09 * exp(-d * d * 18.);
      float ring = length(s - wave.xy) - wave.z * 2.4;
      float hit = exp(-ring * ring * 60.) * step(.001, wave.z) * (1. - wave.z);
      s += normalize(s - wave.xy + .0001) * hit * .22;
      gl_Position = vec4(s.x / aspect, s.y, 0., 1.);
      if (depth < .25) gl_Position = vec4(9., 9., 9., 1.);
      // Profondeur de champ : le flou grandit loin de la zone nette
      float coc = blur * (max(0., 2.9 - depth) * .9 + max(0., depth - 6.) * .06);
      float size = (5. + pow(seed.w, 5.) * 24. + hit * 10.) * 3.1 / max(depth, .8) * dot_ * sqrt(scale) * (1. + beat * .3);
      size = min(size, 34.) * (1. + coc);
      gl_PointSize = clamp(size * dpr, 1.5, 48. * dpr);
      soft = clamp(coc, 0., 1.);
      color = mix(vec3(.2, .56, 1.), vec3(1., .36, .22), hue);
      if (seed.z > .95) color = vec3(1., .74, .25);
      color = mix(color, vec3(1.), clamp(hit * .7 + beat * .3, 0., .8));
      float fog = clamp(1.25 - depth * .1, .1, 1.) * smoothstep(.25, 1.1, depth);
      alpha = light * fog * back * (1. + beat * .9) * mix(flow(aP, aQ, f), flow(bP, bQ, f), m) * k / pow(1. + coc, 1.7);
    }`, `
    precision mediump float;
    varying vec3 color; varying float alpha, soft;
    void main() {
      float d = length(gl_PointCoord - .5) * 2.;
      float g = smoothstep(1., 0., d);
      vec3 spark = color * g * g * .8 + mix(color, vec3(1.), .22) * smoothstep(.42, .05, d) * .7;
      vec3 disc = color * smoothstep(1., .8, d) * .55;
      gl_FragColor = vec4(mix(spark, disc, soft) * alpha, 1.);
    }`, ["aP", "aQ", "bP", "bQ", "seed"]);
  const lines = program(camera + `
    attribute vec3 at, info;
    uniform float glow;
    varying vec3 c;
    void main() {
      vec3 p = view(at);
      float depth = 4.6 - dolly - p.z;
      vec2 s = project(p, depth);
      gl_Position = vec4(s.x / aspect, s.y, 0., 1.);
      float beat = .5 + .5 * sin(time * 2.2 - at.x * 2.6 + info.y * 9.);
      float hue = smoothstep(-.75, .75, at.x * .8 + at.y * .7);
      c = mix(vec3(.2, .56, 1.), vec3(1., .36, .22), hue) * info.z * (.4 + .6 * beat) * glow * smoothstep(.3, 1.4, depth);
    }`, "precision mediump float; varying vec3 c; void main() { gl_FragColor = vec4(c, 1.); }", ["at", "info"]);

  // Effets d'image : traînées, halo, assemblage
  const flat = "attribute vec2 at; varying vec2 uv; void main() { uv = at * .5 + .5; gl_Position = vec4(at, 0., 1.); }";
  const head = "precision mediump float; varying vec2 uv; uniform sampler2D tex, past, wide_; uniform vec2 px; uniform float keep, bloom;";
  const trail = program(flat, head + "void main() { gl_FragColor = vec4(max(texture2D(tex, uv).rgb, texture2D(past, uv).rgb * keep - .008), 1.); }", ["at"]);
  const shrink = program(flat, head + "void main() { gl_FragColor = vec4((texture2D(tex, uv + px).rgb + texture2D(tex, uv - px).rgb + texture2D(tex, uv + vec2(px.x, -px.y)).rgb + texture2D(tex, uv + vec2(-px.x, px.y)).rgb) * .25, 1.); }", ["at"]);
  const smear = program(flat, head + `void main() {
      vec3 c = texture2D(tex, uv).rgb * .227;
      c += (texture2D(tex, uv + px * 1.385).rgb + texture2D(tex, uv - px * 1.385).rgb) * .316;
      c += (texture2D(tex, uv + px * 3.231).rgb + texture2D(tex, uv - px * 3.231).rgb) * .0703;
      gl_FragColor = vec4(c, 1.);
    }`, ["at"]);
  const finish = program(flat, head + `void main() {
      vec3 ink = vec3(15., 21., 56.) / 255.;
      vec3 c = texture2D(tex, uv).rgb + (texture2D(past, uv).rgb * .65 + texture2D(wide_, uv).rgb * 1.1) * bloom;
      gl_FragColor = vec4(ink + c * (1. - ink), 1.);
    }`, ["at"]);

  function target(w, h) {
    const tex = gl.createTexture(), fb = gl.createFramebuffer();
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v));
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  }
  let enabled = 0;
  function use(p) {
    gl.useProgram(p.g);
    for (let i = 0; i < 5; i++) if (i < p.n !== i < enabled) i < p.n ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i);
    enabled = p.n;
    return p.u;
  }
  function pass(p, to, set, ...tex) {
    const u = use(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null);
    gl.viewport(0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height);
    ["tex", "past", "wide_"].forEach((n, i) => {
      if (!tex[i] || !u[n]) return;
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i].tex); gl.uniform1i(u[n], i);
    });
    gl.activeTexture(gl.TEXTURE0);
    set(u);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let W, H, tops, T, k = Math.min(devicePixelRatio || 1, 1.5), fx = 1;
  const measure = () => { tops = marks.map((s) => s.getBoundingClientRect().top + scrollY); };
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    const w = canvas.width = Math.round(W * k), h = canvas.height = Math.round(H * k);
    if (T) Object.values(T).forEach((t) => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); });
    T = { raw: target(w, h), a: target(w, h), b: target(w, h), h1: target(w / 4, h / 4), h2: target(w / 4, h / 4), w1: target(w / 12, h / 12), w2: target(w / 12, h / 12) };
    measure();
  }
  addEventListener("resize", () => { if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize(); else measure(); });
  new ResizeObserver(measure).observe(document.body);

  const mouse = { x: 9, y: 9, tx: 0, ty: 0 }, wave = [0, 0, 0];
  const toScene = (e) => [((e.clientX / W) * 2 - 1) * (W / H), 1 - (e.clientY / H) * 2];
  if (!calm) {
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && W > 900) [mouse.x, mouse.y] = toScene(e); });
    document.documentElement.addEventListener("pointerleave", () => { mouse.x = mouse.y = 9; });
    addEventListener("pointerdown", (e) => { [wave[0], wave[1]] = toScene(e); wave[2] = 0.002; });
  }

  let pos = 0, last = 0, camY = scrollY, speed = 0, rush = 0, boot = 0, slow = 0;
  function where(y) {
    let s = 0;
    for (let i = 1; i < tops.length; i++) s += ease(clamp((y - tops[i] + innerHeight * 0.95) / (innerHeight * 0.85)));
    return s;
  }
  // Avancée dans la section : la caméra progresse même entre deux transformations
  const inside = (i, y) => clamp((y - tops[i] + innerHeight * 0.1) / Math.max(innerHeight * 0.4, (tops[i + 1] ?? tops[i] + innerHeight) - tops[i] - innerHeight * 0.85));

  function frame(ms) {
    const t = ms / 1000, gap = t - last || 0.016, dt = Math.min(0.05, gap);
    last = t;
    // Si l'appareil peine : on réduit la définition, puis on coupe les effets
    slow = gap > 0.028 && gap < 0.5 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 45) { slow = 0; if (k > 1) { k = Math.max(1, k * 0.8); resize(); } else fx = 0; }
    interfaceFrame();

    const before = camY;
    camY += (scrollY - camY) * (calm ? 1 : 1 - Math.exp(-dt * 7));
    pos = calm ? Math.round(where(camY)) : where(camY);
    const v = Math.abs(camY - before) / Math.max(dt, 0.001) / H; // écrans par seconde
    rush += (Math.min(1, v / 3) - rush) * 0.15;
    speed += Math.abs(camY - before) * 0.00022;
    boot = calm ? 1 : Math.min(1, boot + dt / 2.8);
    if (wave[2] > 0) { wave[2] += dt * 0.9; if (wave[2] >= 1) wave[2] = 0; }

    const i = Math.min(scenes.length - 2, Math.floor(pos)), m = clamp(pos - i), e = ease(m);
    const a = scenes[i], b = scenes[i + 1], mix = (n) => a[n] + (b[n] - a[n]) * e;
    const wide = W > 900, asp = W / H, now = calm ? 4 : t, through = Math.sin(m * Math.PI);
    if (mouse.x < 9) { mouse.tx += (mouse.x * 0.16 - mouse.tx) * 0.05; mouse.ty += (-mouse.y * 0.14 - mouse.ty) * 0.05; }

    // Caméra : elle avance dans la section et traverse la forme à chaque transformation
    const za = a.from + (a.to - a.from) * inside(i, camY), zb = b.from + (b.to - b.from) * inside(i + 1, camY);
    const dolly = (za + (zb - za) * e) * (wide ? 1 : 0.6) + through * (wide ? 2.3 : 1.5);
    const size = wide ? mix("s") * Math.min(1, asp / 1.5) : mix("ms");
    const off = [(wide ? mix("x") * Math.min(1, asp / 1.7) : 0) * (1 - through * 0.75), (wide ? mix("y") : mix("my") * 0.6) * (1 - through * 0.6)];
    const tilt = [mix("yaw") + mouse.tx + Math.sin(now * 0.32) * 0.26 * mix("sway") + (inside(i, camY) - 0.5) * 0.5 * a.sway * (1 - e), mouse.ty + 0.12 * mix("sway")];
    const lens = (u) => {
      gl.uniform1f(u.time, now); gl.uniform1f(u.scale, size); gl.uniform1f(u.aspect, asp);
      gl.uniform1f(u.dolly, dolly); gl.uniform1f(u.bend, mix("bend"));
      gl.uniform2f(u.offset, off[0], off[1]); gl.uniform2f(u.tilt, tilt[0], tilt[1]);
    };

    gl.bindFramebuffer(gl.FRAMEBUFFER, T.raw.fb);
    gl.viewport(0, 0, T.raw.w, T.raw.h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

    let u = use(points);
    lens(u);
    gl.uniform1f(u.blend, m); gl.uniform1f(u.intro, boot);
    gl.uniform1f(u.spinA, a.spin * now); gl.uniform1f(u.spinB, b.spin * now);
    gl.uniform1f(u.dpr, k * Math.min(1, H / 850));
    gl.uniform1f(u.light, mix("light") * (wide ? 1 : 1 - 0.45 * clamp(pos - 0.6) * (home ? clamp(6 - pos) : 1)) * (1 - through * 0.8));
    gl.uniform1f(u.speed, speed); gl.uniform1f(u.dot_, mix("dot"));
    gl.uniform1f(u.solid, mix("solid")); gl.uniform1f(u.pulse, mix("pulse")); gl.uniform1f(u.blur, fx);
    gl.uniform2f(u.mouse, mouse.x, mouse.y); gl.uniform3f(u.wave, wave[0], wave[1], wave[2]);
    [a.b, b.b].forEach((buf, n) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.vertexAttribPointer(n * 2, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(n * 2 + 1, 3, gl.FLOAT, false, 24, 12);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, seeds);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.POINTS, 0, N);

    const glow = ease(clamp(((a.wires ? 1 - m : 0) + (b.wires ? m : 0)) * 4 - 3)) * (home ? 1 : 0.5);
    if (glow > 0) {
      u = use(lines);
      lens(u);
      gl.uniform1f(u.glow, glow);
      gl.bindBuffer(gl.ARRAY_BUFFER, wireBuf);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.drawArrays(gl.LINES, 0, wires.length / 6);
    }

    gl.disable(gl.BLEND);
    let img = T.raw;
    if (fx) {
      pass(trail, T.a, (q) => gl.uniform1f(q.keep, calm ? 0 : 0.5 + rush * 0.38), T.raw, T.b);
      img = T.a;
      [T.a, T.b] = [T.b, T.a];
      const step = (x, y) => (q) => gl.uniform2f(q.px, x, y);
      pass(shrink, T.h1, step(1 / img.w, 1 / img.h), img);
      pass(smear, T.h2, step(1 / T.h1.w, 0), T.h1);
      pass(smear, T.h1, step(0, 1 / T.h1.h), T.h2);
      pass(shrink, T.w1, step(1 / T.h1.w, 1 / T.h1.h), T.h1);
      pass(smear, T.w2, step(1 / T.w1.w, 0), T.w1);
      pass(smear, T.w1, step(0, 1 / T.w1.h), T.w2);
    }
    pass(finish, null, (q) => gl.uniform1f(q.bloom, fx), img, T.h1, T.w1);
    if (!calm) requestAnimationFrame(frame);
  }

  resize();
  requestAnimationFrame(frame);
  if (calm) ["scroll", "resize"].forEach((n) => addEventListener(n, () => requestAnimationFrame(frame)));
})();
