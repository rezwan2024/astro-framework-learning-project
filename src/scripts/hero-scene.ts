/*
  Draws the hero picture on a 480 x 236 canvas with WebGL.

  The pictures are my own 3D renders (made by tools/render-hero.html, no photo):
    scene.png  the lit rock with the three glass crystals
    rock.png   the same picture before any light arrives: plain dark stone, the crystals still stone blocks
    mask.png   says for every point: rock, which crystal, or empty sky, and how far below the top line it is

  This script plays the light on them:
    1. the plain rock appears, pixel by pixel in random order;
    2. as the travelling ray touches a stone block, it turns into glass from that
       point outwards, and its light then spreads over the rock around it;
    3. afterwards a soft pulse crosses every few seconds, the glass keeps shimmering, and the whole
       rock drifts by less than a pixel so the small dots never stand still.

  It ends with a 4 x 4 dither and 4 brightness steps per color, which gives the
  pixel look once the small canvas is scaled up.
*/

const W = 1440;

const VERT = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}';
const FRAG = `
precision mediump float;
uniform sampler2D uImg;
uniform sampler2D uRock;
uniform sampler2D uMask;
uniform sampler2D uLine;
uniform vec2 uRes;
uniform vec3 uTip;       // the travelling ray's tip: x, y and brightness
uniform float uLoad;     // 0 = nothing shown yet .. 1 = every pixel in
uniform vec3 uCrystal;   // how far each crystal has grown out of the rock, 0 to 1
uniform vec3 uSpread;    // how far each crystal's light has spread over the rock, in scene units
uniform vec2 uFrom[3];   // where each crystal grows from
uniform float uPulse;    // x position of the soft pulse that repeats afterwards
uniform float uTime;     // seconds

// 4 x 4 ordered dither, then 4 steps per color.
float b2(vec2 a){ a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a){ return b2(.5 * a) * .25 + b2(a); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float luma(vec3 c){ return dot(c, vec3(.299, .587, .114)); }

void main(){
  vec2 still = vec2(gl_FragCoord.x / uRes.x, 1. - gl_FragCoord.y / uRes.y);
  // The whole rock drifts and breathes by less than one pixel, all the time. That is what keeps
  // the small dots of the dither moving instead of standing still.
  float ph = uTime * .95;
  vec2 uv = (still - .5 - vec2(sin(ph) * .0017, cos(ph * .8) * .0024)) / (1. + .007 * sin(ph * .6)) + .5;
  vec2 p = uv * vec2(1440., 709.);
  vec4 m = texture2D(uMask, uv);
  float id = floor(m.g * 3. + .5);
  float rockHere = step(.5, m.r);
  float pulse = exp(-pow((p.x - uPulse) / 150., 2.));
  // The foot of the rock is not a straight cut: how far down it reaches wanders along the picture,
  // deepest under the middle, and the polished shine gives way to plain faint stone before that.
  float wander = noise(vec2(p.x * .006, 3.)) + .35 * noise(vec2(p.x * .023, 9.));
  float reach = 545. + 110. * wander + 70. * exp(-pow((p.x - 780.) / 420., 2.));
  float foot = 1. - smoothstep(reach - 230., reach, p.y + 26. * noise(p * .05));
  float glossEnd = 345. + 90. * wander;
  float gloss = 1. - smoothstep(glossEnd, glossEnd + 140., p.y);
  // The polish stays near the top line of each hill (the mask's blue channel holds the depth below it)
  // and reaches further down only on the big peak's left face.
  float depth = m.b * 400.;
  float limit = 70. + 40. * wander + 150. * exp(-pow((p.x - 850.) / 120., 2.));
  gloss = min(gloss, 1. - smoothstep(limit * .4, limit, depth));
  float side = smoothstep(96., 230., p.x) * (1. - smoothstep(1270., 1390., p.x));

  // How far the light of the crystals has reached this point of the rock.
  float lit = 0.;
  for (int i = 0; i < 3; i++) {
    float r = i == 0 ? uSpread.x : (i == 1 ? uSpread.y : uSpread.z);
    lit = max(lit, (1. - smoothstep(r - 150., r, distance(p, uFrom[i]))) * step(1., r));
  }

  // The rock: matte grey at first, then lit, with deeper shadows and bright crests.
  // The plain stone is dark: only the faces turned to the light show as grey.
  float pl = luma(texture2D(uRock, uv).rgb);
  vec3 plain = vec3(pl * smoothstep(0., .45, pl) * .9);
  vec3 img = texture2D(uImg, uv).rgb;
  float l = luma(img);
  // lit: the same stone, brighter and slightly violet, white only on its brightest streaks
  vec3 shone = img * (.26 + 1.05 * smoothstep(.3, .72, l));
  shone = mix(shone * vec3(.93, .91, 1.1), vec3(l * 1.25), smoothstep(.55, .85, l));
  // where the lit rock is in shadow, its plain texture still shows faintly, as on the lower slopes
  shone = max(shone, plain * smoothstep(.05, .24, pl) * vec3(.82, .8, 1.04));
  // below the polish only the ridges of the plain stone show, faintly
  vec3 faint = plain * smoothstep(.05, .24, pl) * vec3(1.08, 1.05, 1.38);
  shone = mix(faint, shone, gloss);
  // a slow shimmer of light moves over the stone as well
  float shimmer = 1. + .5 * (noise(p * .04 + vec2(uTime * .6, -uTime * .47)) - .5);
  vec3 c = mix(plain, id < .5 ? shone : plain, lit) * shimmer * foot * side * rockHere * (1. + pulse * .08 * lit);
  // The rock only hides the ray where the rock can actually be seen, not where it has faded away.
  float solid = rockHere * step(.3, side * foot);

  // A crystal: it grows out from the point where the ray touched it.
  if (id > .5) {
    float grow = id < 1.5 ? uCrystal.x : (id < 2.5 ? uCrystal.y : uCrystal.z);
    vec2 from = id < 1.5 ? uFrom[0] : (id < 2.5 ? uFrom[1] : uFrom[2]);
    float r = grow * 300.;
    float dist = distance(p, from);
    float shown = (1. - smoothstep(r - 24., r, dist)) * step(.001, grow);
    // What is seen through the glass keeps shifting very slightly, like a real refraction.
    vec2 drift = vec2(noise(p * .03 + uTime * .22), noise(p * .03 + 7. - uTime * .18)) - .5;
    vec3 glass = texture2D(uImg, uv + floor(drift * vec2(4., 3.) + .5) / uRes).rgb;
    // clear glass: dark inside, bright only at its edges and reflections
    glass *= mix(1., smoothstep(.02, .5, luma(glass)) * 1.3, .3) * vec3(.95, .93, 1.08);
    glass *= (1. - smoothstep(540., 670., p.y)) * (1. + pulse * .14);
    // a bright front runs ahead of the growing glass
    glass += vec3(.62, .56, 1.) * exp(-pow((dist - r) / 16., 2.)) * (1. - grow) * 1.2;
    c = mix(c, glass, shown);
    solid = max(solid, shown);
  }

  // Empty sky: only the coloured streak and its bright tip, so both pass behind the rock.
  if (solid < .5) {
    float d = distance(p, uTip.xy);
    // The streak: a thin core, with loose pixels scattered around it that take over towards both ends.
    vec2 cell = floor(gl_FragCoord.xy);
    float ends = smoothstep(430., 700., abs(p.x - 690.));
    vec2 jit = (vec2(hash(cell + 1.3), hash(cell + 8.1)) - .5) * (.006 + .02 * ends);
    vec3 core = texture2D(uLine, still).rgb * (1. - ends * .8);
    vec3 dust = texture2D(uLine, uv + jit).rgb * step(.5 + .25 * ends, hash(cell + 4.4)) * (1. - ends * .45);
    c = max(core, dust) + vec3(.75, .72, 1.) * uTip.z * exp(-d * d / 160.);
  }

  c = max(c - .05, 0.) * 1.15;
  vec3 q = clamp(floor(c * 3. + b4(gl_FragCoord.xy)) / 3., 0., 1.);
  // The intro: each pixel of the picture gets its turn at random.
  q *= step(hash(floor(gl_FragCoord.xy) + 3.7), uLoad * 1.02);
  float a = step(.001, max(q.r, max(q.g, q.b)));
  // Dark parts of the rock still hide the streak behind them.
  gl_FragColor = a < .5 && solid > .5 && p.y < 600. ? vec4(.09, .09, .098, 1.) : vec4(q, a);
}`;

export type SceneState = {
  load: number;                // 0 to 1: how much of the picture has appeared
  tip: [number, number, number]; // the ray's tip: x, y (scene units) and brightness
  crystals: number[];          // 0 to 1: how far each crystal has grown
  spread: number[];            // scene units: how far each crystal's light has spread
  pulse: number;               // scene x of the repeating pulse
  time: number;                // ms, for the shimmer and the streak colors
  lineProgress: number;        // how much of the streak is drawn, 0 to 1
};

export function createScene(canvas: HTMLCanvasElement, picture: HTMLImageElement, rock: HTMLImageElement, mask: HTMLImageElement, from: number[], lineD: string, lineLength: number) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  const texture = (unit: number, filter: number, source?: TexImageSource) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, filter);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return t;
  };
  texture(0, gl.LINEAR, picture);
  texture(1, gl.NEAREST, mask);
  texture(2, gl.LINEAR);
  texture(3, gl.LINEAR, rock);

  // The coloured streak is drawn on a small 2D canvas and handed to the shader as a picture.
  const lineCanvas = document.createElement('canvas');
  lineCanvas.width = canvas.width;
  lineCanvas.height = canvas.height;
  const ctx = lineCanvas.getContext('2d')!;
  const path = new Path2D(lineD);
  const k = canvas.width / W;
  const palette = ['#8f9df9', '#455cf5', '#f5571d', '#b5befb', '#8f9df9'];
  const mixHex = (a: string, b: string, t: number) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
  };
  const colorAt = (t: number) => {
    const x = (((t % 1) + 1) % 1) * (palette.length - 1);
    const i = Math.floor(x);
    return mixHex(palette[i], palette[i + 1], x - i);
  };

  function drawLine(progress: number, time: number) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    // The colors keep flowing along the streak, slowly.
    const grad = ctx.createLinearGradient(1440, 120, 0, 330);
    for (let s = 0; s <= 8; s++) grad.addColorStop(s / 8, colorAt(s / 8 + time * 0.00009));
    ctx.strokeStyle = grad;
    ctx.setLineDash([lineLength * progress, lineLength]);
    ctx.lineCap = 'round';
    ctx.lineWidth = 2;
    ctx.stroke(path);
    ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'destination-in';
    const fade = ctx.createLinearGradient(-110, 0, 1551, 0);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(0.2, 'rgba(0,0,0,1)');
    fade.addColorStop(0.8, 'rgba(0,0,0,1)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(-200, -200, 1900, 1200);
  }

  const u = (name: string) => gl.getUniformLocation(prog, name);
  gl.uniform1i(u('uImg'), 0);
  gl.uniform1i(u('uMask'), 1);
  gl.uniform1i(u('uLine'), 2);
  gl.uniform1i(u('uRock'), 3);
  gl.uniform2fv(u('uFrom[0]'), new Float32Array(from));
  gl.uniform2f(u('uRes'), canvas.width, canvas.height);
  const loc = { tip: u('uTip'), load: u('uLoad'), spread: u('uSpread'), crystal: u('uCrystal'), pulse: u('uPulse'), time: u('uTime') };
  gl.viewport(0, 0, canvas.width, canvas.height);

  return {
    draw(state: SceneState) {
      drawLine(state.lineProgress, state.time);
      gl.activeTexture(gl.TEXTURE2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lineCanvas);
      gl.uniform3f(loc.tip, state.tip[0], state.tip[1], state.tip[2]);
      gl.uniform1f(loc.load, state.load);
      gl.uniform3f(loc.spread, state.spread[0] ?? 0, state.spread[1] ?? 0, state.spread[2] ?? 0);
      gl.uniform3f(loc.crystal, state.crystals[0] ?? 0, state.crystals[1] ?? 0, state.crystals[2] ?? 0);
      gl.uniform1f(loc.pulse, state.pulse);
      gl.uniform1f(loc.time, (state.time / 1000) % 600);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
