/*
  The moving dotted gradient. Used behind the Blog tile of the resource hub and inside the round disc of the "why" section.

  A small WebGL program colours every pixel of a canvas. It works in three steps:
    1. A soft cloud of values that drifts slowly (a few blurred blobs added together).
    2. The value picks one of four colours, from white to light blue. Between two neighbouring colours
       the pixels are mixed in a fixed checker-like pattern ("ordered dithering"), which gives the dotted look.
    3. Rows of words are drawn once on a hidden 2D canvas and handed to the program as a picture.
       They show only where the mouse has been lately. That "where" is another tiny hidden canvas:
       a soft spot is painted under the mouse and the whole thing fades a little every frame.

  The canvas has one pixel per CSS pixel and is shown without smoothing, like the reference's.
  It stops drawing while off screen, and draws a single still frame for people who asked for less motion.
*/
const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform sampler2D uWords;
uniform sampler2D uTrail;
uniform vec3 uColors[4];
uniform vec3 uInk;

// The 4 x 4 ordered-dither pattern: each pixel of a 4 x 4 block gets its own threshold.
float bayer(vec2 c){
  vec2 q = mod(floor(c), 4.0);
  float i = q.x + q.y * 4.0;
  float v = 0.0;
  if (i < 0.5) v = 0.0; else if (i < 1.5) v = 8.0; else if (i < 2.5) v = 2.0; else if (i < 3.5) v = 10.0;
  else if (i < 4.5) v = 12.0; else if (i < 5.5) v = 4.0; else if (i < 6.5) v = 14.0; else if (i < 7.5) v = 6.0;
  else if (i < 8.5) v = 3.0; else if (i < 9.5) v = 11.0; else if (i < 10.5) v = 1.0; else if (i < 11.5) v = 9.0;
  else if (i < 12.5) v = 15.0; else if (i < 13.5) v = 7.0; else if (i < 14.5) v = 13.0; else v = 5.0;
  return (v + 0.5) / 16.0;
}
float blob(vec2 uv, vec2 at, vec2 size){ vec2 d = (uv - at) / size; return exp(-dot(d, d)); }

void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = px / uRes;
  float t = uTime * 1.5;

  // 1. the drifting cloud
  float v = 0.10;
  v += 0.95 * blob(uv, vec2(0.60 + 0.08 * sin(t * 0.21), 0.92 + 0.06 * cos(t * 0.17)), vec2(0.30, 0.26));
  v += 0.50 * blob(uv, vec2(0.30 + 0.09 * cos(t * 0.15), 0.60 + 0.08 * sin(t * 0.19)), vec2(0.34, 0.24));
  v += 0.48 * blob(uv, vec2(0.92 + 0.07 * sin(t * 0.13 + 1.0), 0.56 + 0.09 * cos(t * 0.23)), vec2(0.30, 0.28));
  v += 0.26 * blob(uv, vec2(0.62 + 0.12 * sin(t * 0.11 + 2.0), 0.20 + 0.06 * cos(t * 0.16)), vec2(0.46, 0.24));
  v += 0.42 * blob(uv, vec2(0.30 + 0.06 * sin(t * 0.14 + 3.0), 1.02), vec2(0.34, 0.20));
  v = clamp(v, 0.0, 1.0);

  // 2. four colours, mixed by the dither pattern
  float level = v * 3.0;
  float lower = floor(level);
  float pick = lower + step(bayer(px), level - lower);
  vec3 col = pick < 0.5 ? uColors[0] : pick < 1.5 ? uColors[1] : pick < 2.5 ? uColors[2] : uColors[3];

  // 3. the words, where the mouse has been
  float seen = texture2D(uTrail, uv).r;
  float word = texture2D(uWords, uv).r;
  float ink = word * smoothstep(0.03, 0.6, seen) * 0.6;
  col = mix(col, uInk, ink);

  gl_FragColor = vec4(col, 1.0);
}`;

export function startGradient(host: HTMLElement) {
  const canvas = host.querySelector('canvas');
  /* The mouse is followed over the nearest block marked data-gradient-area, or over the host itself. */
  const tile = host.closest<HTMLElement>('[data-gradient-area]') ?? host;
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return; // the tile keeps its plain CSS gradient

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAGMENT);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Blog gradient: the WebGL program did not build.', gl.getProgramInfoLog(program), gl.getShaderInfoLog(fragmentShader));
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const texture = (unit: number, name: string, smooth: boolean) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
    return tex;
  };
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  const wordsTexture = texture(0, 'uWords', false);
  const trailTexture = texture(1, 'uTrail', true);
  const uRes = gl.getUniformLocation(program, 'uRes');
  const uTime = gl.getUniformLocation(program, 'uTime');

  /* Colours: four steps from light to dark, and the ink of the words. A page can set its own with
     data-palette="#fff,#eee,#ddd,#ccc" and data-ink="#88f"; the default is the Blog tile's white to light blue. */
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16) / 255);
  const palette = (host.dataset.palette ?? '#ffffff,#eceffe,#dadefd,#b5befb').split(',').flatMap(rgb);
  gl.uniform3fv(gl.getUniformLocation(program, 'uColors'), new Float32Array(palette));
  gl.uniform3fv(gl.getUniformLocation(program, 'uInk'), new Float32Array(rgb(host.dataset.ink ?? '#8f9df9')));

  /* The words: rows of the same sentence, each row starting a little further along. */
  const words = document.createElement('canvas');
  const drawWords = (w: number, h: number) => {
    words.width = w; words.height = h;
    const c = words.getContext('2d')!;
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff';
    c.font = '500 8.5px ui-monospace, "SF Mono", Menlo, monospace';
    c.textBaseline = 'top';
    if ('letterSpacing' in c) (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '3px';
    const text = (host.dataset.words ?? '').repeat(8);
    for (let row = 0, y = 4; y < h; row++, y += 14) c.fillText(text, -((row * 53) % 330), y);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, wordsTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, words);
  };

  /* Where the mouse has been: a small canvas, four times smaller than the tile. */
  const trail = document.createElement('canvas');
  const trailContext = trail.getContext('2d')!;
  const pointer = { x: -1, y: -1, on: false };
  const fadeTrail = () => {
    trailContext.globalCompositeOperation = 'source-over';
    trailContext.fillStyle = 'rgba(0, 0, 0, 0.03)';
    trailContext.fillRect(0, 0, trail.width, trail.height);
    if (pointer.on) {
      const r = 17;
      const spot = trailContext.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, r);
      spot.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
      spot.addColorStop(1, 'rgba(255, 255, 255, 0)');
      trailContext.globalCompositeOperation = 'lighter';
      trailContext.fillStyle = spot;
      trailContext.fillRect(pointer.x - r, pointer.y - r, r * 2, r * 2);
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, trailTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trail);
  };

  const resize = () => {
    const w = Math.max(1, Math.round(host.clientWidth));
    const h = Math.max(1, Math.round(host.clientHeight));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w; canvas.height = h;
    trail.width = Math.ceil(w / 4); trail.height = Math.ceil(h / 4);
    trailContext.fillStyle = '#000'; trailContext.fillRect(0, 0, trail.width, trail.height);
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
    drawWords(w, h);
  };

  const draw = (now: number) => {
    resize();
    fadeTrail();
    gl.uniform1f(uTime, now / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  tile.addEventListener('pointermove', (event) => {
    const box = host.getBoundingClientRect();
    pointer.x = (event.clientX - box.left) / 4;
    pointer.y = (event.clientY - box.top) / 4;
    pointer.on = true;
  });
  tile.addEventListener('pointerleave', () => { pointer.on = false; });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  let running = false;
  const loop = (now: number) => { draw(now); if (running) frame = requestAnimationFrame(loop); };
  draw(0);
  host.dataset.state = 'ready';
  if (reduce) return;
  new IntersectionObserver(([entry]) => {
    running = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (running) frame = requestAnimationFrame(loop);
  }).observe(host);
  window.addEventListener('resize', () => { if (!running) draw(performance.now()); });
}
