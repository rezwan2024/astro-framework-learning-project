/*
  "Our approach": the pixelated chrome object.

  How the picture is made, step by step:
    1. Each tab's icon (the regular Phosphor outline, an SVG path) is turned into flat shapes and pushed out
       into a solid with slightly rounded edges ("extruded").
    2. The solid gets a mirror-like metal surface. What it mirrors is a small made-up studio: a dark room
       with a few bright strips and soft violet, blue and warm patches. That is where the colours come from.
    3. The scene is drawn very small (one drawn pixel for every 3 screen pixels) into a hidden picture.
    4. A second tiny program turns that picture into the final look: a white one-pixel outline around the object,
       a reduced set of colour steps mixed with a dot pattern, and a grey flash while the object is being swapped.
  The canvas is then shown enlarged without smoothing, which gives the blocky pixels.

  Motion: a slow sway, a lean towards the mouse, and a full turn when the tab changes (the object is swapped half way).
*/
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

const icons = import.meta.glob<string>('/node_modules/@phosphor-icons/core/assets/regular/{strategy,users-three,robot,trend-up,cards-three,rocket}.svg', { query: '?raw', import: 'default', eager: true });
const iconSource = (name: string) => icons[`/node_modules/@phosphor-icons/core/assets/regular/${name}.svg`];

const PIXEL = 3;        // screen pixels per drawn pixel
const SWAP_TAKES = 0.55; // seconds for the turn between two objects
const DEPTH = 30;       // how far the icon is pushed out, in icon units (the icon is 256 wide)

const POST_FRAGMENT = `
precision highp float;
uniform sampler2D uScene;
uniform vec2 uTexel;
uniform float uGrey;
varying vec2 vUv;
float bayer(vec2 c){
  vec2 q = mod(floor(c), 4.0);
  float i = q.x + q.y * 4.0;
  float v = 5.0;
  if (i < 0.5) v = 0.0; else if (i < 1.5) v = 8.0; else if (i < 2.5) v = 2.0; else if (i < 3.5) v = 10.0;
  else if (i < 4.5) v = 12.0; else if (i < 5.5) v = 4.0; else if (i < 6.5) v = 14.0; else if (i < 7.5) v = 6.0;
  else if (i < 8.5) v = 3.0; else if (i < 9.5) v = 11.0; else if (i < 10.5) v = 1.0; else if (i < 11.5) v = 9.0;
  else if (i < 12.5) v = 15.0; else if (i < 13.5) v = 7.0; else if (i < 14.5) v = 13.0;
  return (v + 0.5) / 16.0;
}
void main(){
  vec4 here = texture2D(uScene, vUv);
  vec3 ground = vec3(0.090, 0.090, 0.098);
  if (here.a < 0.5) {
    // outside the object: white if a neighbouring pixel belongs to it, otherwise the dark ground
    float near = texture2D(uScene, vUv + vec2(uTexel.x, 0.0)).a + texture2D(uScene, vUv - vec2(uTexel.x, 0.0)).a
               + texture2D(uScene, vUv + vec2(0.0, uTexel.y)).a + texture2D(uScene, vUv - vec2(0.0, uTexel.y)).a;
    gl_FragColor = vec4(near > 0.5 ? mix(vec3(1.0), vec3(0.75), uGrey) : ground, 1.0);
    return;
  }
  vec3 col = here.rgb;
  float grey = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(grey), uGrey);
  // a few colour steps per channel, mixed with the dot pattern
  float steps = 4.0;
  float threshold = bayer(gl_FragCoord.xy) - 0.5;
  col = floor(col * steps + 0.5 + threshold * 0.9) / steps;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/* The made-up studio the chrome mirrors: painted on a small 2D canvas and wrapped around the scene. */
function studio() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#9f99ee'; c.fillRect(0, 0, 1024, 512);
  // tall light panels all round the room, in the colours the chrome should pick up
  const colors = ['#ffffff', '#ffffff', '#e4e1ff', '#1d1a4d', '#ffffff', '#14122e', '#b9b4ff', '#0e0c24', '#ffffff', '#5d55e8'];
  let seed = 7;
  const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let x = 0; x < 1024;) {
    const w = 14 + random() * 46;
    const tint = random();
    const color = tint > 0.96 ? '#ff8a4a' : tint > 0.92 ? '#ffb3ec' : colors[Math.floor(random() * colors.length)];
    const from = 30 + random() * 120, to = 330 + random() * 150;
    const g = c.createLinearGradient(0, from, 0, to);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.2, color); g.addColorStop(0.75, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x, from, w, to - from);
    x += w + 8 + random() * 40;
  }
  // a bright ceiling and a dim violet floor
  const top = c.createLinearGradient(0, 0, 0, 120); top.addColorStop(0, '#ffffff'); top.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = top; c.fillRect(0, 0, 1024, 120);
  const floor = c.createLinearGradient(0, 400, 0, 512); floor.addColorStop(0, 'rgba(30,26,90,0)'); floor.addColorStop(1, '#1e1a5a');
  c.fillStyle = floor; c.fillRect(0, 400, 1024, 112);
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* A gently wavy surface (a "normal map" of soft random tilts), so flat faces mirror several bits of the room instead of one. */
function bumps() {
  const size = 16;
  const data = new Uint8Array(size * size * 4);
  let seed = 3;
  const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = 128 + (random() - 0.5) * 120; data[i * 4 + 1] = 128 + (random() - 0.5) * 120; data[i * 4 + 2] = 255; data[i * 4 + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / 150, 1 / 150);
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/* One icon as a solid object, centred, about 2 units wide. */
function solid(name: string, material: THREE.Material) {
  const group = new THREE.Group();
  const data = new SVGLoader().parse(iconSource(name));
  for (const path of data.paths) {
    for (const shape of path.toShapes()) {
      // wide, rounded edges: they catch many different reflections, which is what makes it read as chrome
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 6, bevelSize: 3.5, bevelOffset: -1, bevelSegments: 5, curveSegments: 12 });
      group.add(new THREE.Mesh(geometry, material));
    }
  }
  // SVG y points down and the icon starts at its top-left corner: flip it and move its middle to the centre.
  const holder = new THREE.Group();
  group.scale.set(1 / 128, -1 / 128, 1 / 128);
  group.position.set(-1, 1, -DEPTH / 256 - 0.035);
  holder.add(group);
  return holder;
}

export function startApproachVisual(canvas: HTMLCanvasElement, first: number) {
  const names = (canvas.dataset.icons ?? '').split(',');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 4.3);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(studio()).texture;
  const chrome = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.05, envMapIntensity: 1.4, normalMap: bumps(), normalScale: new THREE.Vector2(0.2, 0.2) });
  // two lamps add sharp white glints on the rounded edges
  const key = new THREE.DirectionalLight(0xffffff, 3); key.position.set(-2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb9b4ff, 2); rim.position.set(3, -1, 2); scene.add(rim);
  const objects = names.map((name) => solid(name, chrome));
  const stage = new THREE.Group();
  scene.add(stage);
  let shown = first;
  stage.add(objects[shown]);

  // step 3 and 4: draw small into a hidden picture, then run the "look" program over it
  const target = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const post = new THREE.ShaderMaterial({
    uniforms: { uScene: { value: target.texture }, uTexel: { value: new THREE.Vector2() }, uGrey: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: POST_FRAGMENT,
  });
  const postScene = new THREE.Scene();
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const resize = () => {
    const size = Math.max(8, Math.round(canvas.clientWidth / PIXEL));
    if (canvas.width === size) return;
    renderer.setSize(size, size, false);
    target.setSize(size, size);
    post.uniforms.uTexel.value.set(1 / size, 1 / size);
  };

  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  window.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width - 0.5) * 2));
    pointer.y = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height - 0.5) * 2));
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let swap: { to: number; start: number; done: boolean } | undefined;
  let visible = true;
  let frame = 0;

  const draw = (now: number) => {
    const t = now / 1000;
    resize();
    lean.x += (pointer.x - lean.x) * 0.06;
    lean.y += (pointer.y - lean.y) * 0.06;
    let turn = 0, grey = 0;
    if (swap) {
      const k = Math.min(1, (t - swap.start) / SWAP_TAKES);
      if (k >= 0.5 && !swap.done) { stage.remove(objects[shown]); shown = swap.to; stage.add(objects[shown]); swap.done = true; }
      // a full turn that starts fast and settles gently; grey is strongest half way
      turn = (1 - Math.pow(1 - k, 3)) * Math.PI * 2;
      grey = Math.sin(Math.min(1, k * 1.6) * Math.PI);
      if (k >= 1) swap = undefined;
    }
    const sway = reduce ? 0 : 1;
    // a resting pose turned a little to the side, so the depth of the object shows
    stage.rotation.y = -0.26 + turn + 0.45 * lean.x + sway * 0.2 * Math.sin(t * 0.9);
    stage.rotation.x = 0.14 + 0.30 * lean.y + sway * 0.1 * Math.sin(t * 0.7 + 1);
    stage.rotation.z = sway * 0.05 * Math.sin(t * 0.5);
    post.uniforms.uGrey.value = grey;
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCamera);
    if (visible && !(reduce && !swap)) frame = requestAnimationFrame(draw);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(draw);
  }).observe(canvas);
  canvas.dataset.mounted = 'true';

  return {
    show(index: number) {
      swap = { to: index, start: performance.now() / 1000, done: false };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    },
  };
}
