/*
  Makes the light in the hero move.

  The trick is called relighting. Light adds up, so a picture of the scene with lamp A plus
  a picture with lamp B is the same as a picture with both lamps on. We have one picture per
  lamp place, and draw:   sky + a little of lamp 3 + a little of lamp 4
  When "a little" changes smoothly from 3 to 4, the lamp seems to travel.
*/
const LAMPS = 7;
const START = 2; // The still picture uses the third lamp (counted from 0). Same value in tools/cairn/render.mjs.
const RANGE = 3; // The layers were saved divided by this number. Same value in tools/cairn/render.html.
const TRIP = 26; // Seconds for the lamp to go from left to right and back.

const VERTEX = `#version 300 es
out vec2 uv;
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); uv = vec2(p.x, 1.-p.y); gl_Position = vec4(p*2.-1., 0, 1); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D sky, lampA, lampB;
uniform float mixAB;
uniform vec3 tint;
float grain(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
// Picture files have only 256 steps per color, and in a dark sky you can see them as stripes.
// So where the picture is almost flat, take the average of four places nearby. Edges stay untouched.
vec3 smoothed(sampler2D t){
  vec3 c = texture(t, uv).rgb, sum = vec3(0), low = c, high = c;
  float turn = 6.2832 * grain(gl_FragCoord.xy + 7.), far = 8. + 48. * grain(gl_FragCoord.yx + 3.);
  vec2 d = vec2(cos(turn), sin(turn)) * far / vec2(textureSize(t, 0));
  for (int i = 0; i < 4; i++) { vec3 s = texture(t, uv + d).rgb; sum += s; low = min(low, s); high = max(high, s); d = vec2(-d.y, d.x); }
  vec3 gap = high - low;
  return mix(sum / 4., c, smoothstep(.014, .030, max(gap.r, max(gap.g, gap.b))));
}
vec3 light(sampler2D t){ return pow(smoothed(t), vec3(2.2)) * ${RANGE.toFixed(1)}; }
// A film curve: bright light rolls off softly instead of turning flat white.
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
void main(){
  vec3 c = light(sky) + tint * mix(light(lampA), light(lampB), mixAB);
  c = pow(film(c), vec3(1./2.2));
  // Very fine noise, too weak to see, that hides the last steps.
  color = vec4(c + (grain(gl_FragCoord.xy) - .5) / 110., 1);
}`;

export async function startCairn(hero: HTMLElement) {
  const canvas = hero.querySelector('canvas')!;
  const panel = hero.querySelector<HTMLElement>('.lamp')!;
  const slider = panel.querySelector('input')!;
  const button = panel.querySelector('button')!;
  const files: Record<string, Record<string, string[]>> = JSON.parse(hero.dataset.layers!);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio: 1/1)');

  // Someone who asked their browser to save data keeps the still picture.
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;

  // Let the still picture and the text load first.
  if (document.readyState !== 'complete') await new Promise((done) => addEventListener('load', done, { once: true }));

  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(at('sky'), 0);
  gl.uniform1i(at('lampA'), 1);
  gl.uniform1i(at('lampB'), 2);
  const uMix = at('mixAB');
  const uTint = at('tint');

  // ---------- Loading the layers that fit this screen ----------
  let textures: WebGLTexture[] = [];
  let loaded = '';
  async function load() {
    const view = portrait.matches ? 'tall' : 'wide';
    const ratio = view === 'tall' ? 9 / 16 : 16 / 9;
    const box = canvas.getBoundingClientRect();
    // How wide the picture is drawn, in real screen dots. Above 2 dots per pixel nobody sees a difference.
    const need = Math.max(box.width, box.height * ratio) * Math.min(devicePixelRatio, 2);
    const sizes = Object.keys(files[view]).map(Number).sort((a, b) => a - b);
    const size = sizes.find((s) => s >= need * 0.9) ?? sizes.at(-1)!;
    const key = `${view}-${size}`;
    if (key === loaded) return;
    loaded = key;
    const images = await Promise.all(files[view][size].map(async (url) => {
      const answer = await fetch(url);
      if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
      return createImageBitmap(await answer.blob());
    }));
    if (key !== loaded) return; // The screen was turned while loading.
    textures.forEach((t) => gl!.deleteTexture(t));
    textures = images.map((image) => {
      const texture = gl!.createTexture()!;
      gl!.activeTexture(gl!.TEXTURE0);
      gl!.bindTexture(gl!.TEXTURE_2D, texture);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGB8, gl!.RGB, gl!.UNSIGNED_BYTE, image);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
      return texture;
    });
    canvas.width = images[0].width;
    canvas.height = images[0].height;
    gl!.viewport(0, 0, canvas.width, canvas.height);
    images.forEach((image) => image.close());
    drawn = -1;
  }

  // ---------- Where the lamp is ----------
  const last = LAMPS - 1;
  let lamp = START;    // where it is now, 0 to 6
  let target = START;  // where it is going
  let phase = Math.asin((START / last) * 2 - 1); // the place in the slow trip that matches START
  let playing = !calm.matches;
  let held = 0;        // until this time the visitor has the lamp, and the trip waits
  let drawn = -1;
  let before = 0;
  let frame = 0;

  function draw() {
    const a = Math.min(Math.floor(lamp), last - 1);
    const part = lamp - a;
    [0, a + 1, a + 2].forEach((layer, unit) => {
      gl!.activeTexture(gl!.TEXTURE0 + unit);
      gl!.bindTexture(gl!.TEXTURE_2D, textures[layer]);
    });
    gl!.uniform1f(uMix, part * part * (3 - 2 * part));
    // The lamp turns a little rosier on its way to the right.
    const far = Math.max(0, lamp - START) / (last - START);
    gl!.uniform3f(uTint, 1, 1 - 0.1 * far, 1 + 0.16 * far);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    drawn = lamp;
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const step = Math.min((now - before) / 1000, 0.05);
    before = now;
    if (now > held && playing) {
      phase += (step * Math.PI * 2) / TRIP;
      target = (Math.sin(phase) * 0.5 + 0.5) * last;
    }
    // Follow the target softly, like a lamp with some weight.
    lamp += (target - lamp) * (1 - Math.exp(-step * 5));
    if (Math.abs(lamp - drawn) > 0.002) {
      draw();
      if (document.activeElement !== slider || now > held) slider.value = String(Math.round((lamp / last) * 100));
    }
  }

  // The visitor takes the lamp. The slow trip goes on from the same place a little later.
  function take(place: number) {
    target = Math.min(last, Math.max(0, place * last));
    phase = Math.asin((target / last) * 2 - 1);
    held = performance.now() + 2500;
  }

  slider.addEventListener('input', () => take(Number(slider.value) / 100));
  hero.querySelector('.stage')!.addEventListener('pointermove', (event) => {
    const e = event as PointerEvent;
    take(e.clientX / innerWidth);
  });

  function showButton() {
    button.setAttribute('aria-pressed', String(!playing));
  }
  button.addEventListener('click', () => {
    playing = !playing;
    held = 0;
    if (!playing) target = lamp;
    else phase = Math.asin((lamp / last) * 2 - 1);
    showButton();
  });
  calm.addEventListener('change', () => { playing = !calm.matches; showButton(); });

  // ---------- Start, and rest while the hero is off the screen ----------
  let inView = true;
  const run = () => {
    cancelAnimationFrame(frame);
    if (inView && !document.hidden) { before = performance.now(); frame = requestAnimationFrame(tick); }
  };

  try {
    await load();
  } catch {
    return; // The still picture stays.
  }
  draw();
  showButton();
  panel.hidden = false;
  hero.dataset.ready = '';
  run();

  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  let wait = 0;
  addEventListener('resize', () => { clearTimeout(wait); wait = window.setTimeout(() => load().catch(() => {}), 250); });
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(frame); delete hero.dataset.ready; panel.hidden = true; });
}
