/*
  How the devices move, as numbers. Both films are described in the pixels of the 2x picture:
  wide = 2520 x 804 (computer), tall = 840 x 584 (phone).
  A device has keyframes [time, value] for each part of its pose. The times and poses were measured
  frame by frame, so the turn starts, speeds up and settles at the measured moments.
*/
const end = 9;
const hold = (v) => [[0, v], [end, v]];
const mirror = (keys) => keys.map(([t, v]) => [t, -v]);

const near = { x: [[0, 0], [1.38, 0], [1.466, 84], [1.6, 279], [1.733, 404], [1.866, 450], [2, 461], [2.133, 466], [2.4, 472], [2.8, 475.5], [3.3, 477], [end, 477]],
  z: [[0, -600], [1.38, -600], [1.466, -370], [1.6, -240], [1.733, -161], [1.866, -116], [2, -93], [2.133, -80], [2.4, -66], [2.8, -57], [3.3, -54], [end, -54]] };
const far = { x: [[0, 0], [1.5, 0], [1.6, 390], [1.733, 659], [1.866, 862], [2, 970], [2.133, 990], [2.4, 1008], [2.8, 1015], [3.3, 1016], [end, 1016]],
  z: [[0, -1100], [1.5, -1100], [1.6, -900], [1.733, -745], [1.866, -604], [2, -528], [2.133, -496], [2.4, -463], [2.8, -450], [3.3, -447], [end, -447]] };
const side = { tilt: hold(15.97), scale: hold(1), fog: hold(0) };
/* Where the display sits on its base: height, distance to the middle, and a little to the side. */
const seat = (hc, f, dx) => ({ hc: hold(hc), f: hold(f), dx: hold(dx) });

export const films = {
  wide: {
    width: 2520, height: 804, seconds: 112 / 30, ahead: 0.03, camera: { distance: 2132, eye: 100.8, ground: 750.3, center: 1260 },
    devices: [
      { color: 'silver', screen: 'clock', stand: { x: 2.6, y: 0.7, wide: 0.984, high: 0.977 }, x: mirror(far.x), z: far.z, yaw: [[0, 0], [1.5, 0], [1.6, -22], [1.733, -34.2], [1.866, -39.6], [2, -40.7], [2.133, -41.3], [2.4, -41.6], [2.8, -41.85], [end, -41.95]], ...side, ...seat(382.6, 161.7, 0.9) },
      { color: 'graphite', screen: 'music', stand: { flip: -1, x: -4.9, y: 0.7, wide: 0.984, high: 0.977 }, x: far.x, z: far.z, yaw: [[0, 0], [1.5, 0], [1.6, 24], [1.733, 34.2], [1.866, 40.5], [2, 40.7], [2.133, 41.2], [2.4, 41.6], [2.8, 41.9], [end, 42]], ...side, ...seat(382.5, 161.1, -6.6) },
      { color: 'rose', screen: 'call', stand: { x: 2.1, y: 2.1, wide: 0.985, high: 0.977 }, x: mirror(near.x), z: near.z, yaw: [[0, 0], [1.38, 0], [1.466, -11], [1.6, -21], [1.733, -27], [1.866, -29.9], [2, -31.2], [2.133, -32], [2.4, -33], [2.8, -33.4], [3.3, -33.66], [end, -33.66]], ...side, ...seat(383.8, 164, 2.5) },
      { color: 'sand', screen: 'home', stand: { flip: -1, x: -4.5, y: 2.1, wide: 0.985, high: 0.977 }, x: near.x, z: near.z, yaw: [[0, 0], [1.38, 0], [1.466, 14], [1.6, 26], [1.733, 31.2], [1.866, 32.3], [2, 32.9], [2.133, 33.2], [2.4, 33.6], [2.8, 33.7], [end, 33.75]], ...side, ...seat(383.9, 162.1, -4.3) },
      { color: 'silver', screen: 'smile', stand: { x: -1.2, y: 0.8, edge: 'silverFront', aside: 'silverSide' }, x: hold(0), z: hold(0),
        // lens = 1000 / camera distance. It starts as a long lens (seen flat from the side) and gets closer during the turn.
        lens: [[0, 0.04], [0.8, 0.04], [1.333, 0.469], [end, 0.469]],
        glow: [[0, 1], [0.73, 1], [0.9, 0.94], [1, 0.88], [1.1, 0.83], [1.2, 0.79], [1.3, 0.72], [1.4, 0.56], [1.5, 0.1], [1.6, 0], [end, 0]],   // light on the base: 1 = as at the start, 0 = as at the end
        yaw: [[0, -90], [0.6, -90], [0.8, -88], [0.933, -83], [1.066, -75], [1.2, -65], [1.333, -51.3], [1.4, -31], [1.466, -14.3], [1.6, -2], [1.733, 0], [end, 0]],
        tilt: [[0, 19.8], [0.8, 19.8], [1.066, 17], [1.2, 14], [1.333, 10], [1.466, 4], [1.6, 1.2], [1.733, 0.13], [end, 0.13]],
        f: [[0, 151], [0.8, 151], [1.2, 170], [1.333, 181], [1.466, 198], [1.6, 218], [1.733, 226], [end, 226]],
        hc: [[0, 416], [0.8, 416], [1.066, 402], [1.2, 393], [1.333, 384], [1.466, 378], [1.733, 371.8], [end, 371.8]], dx: [[0, 0], [1.333, 0], [1.733, -1.3], [end, -1.3]],
        scale: [[0, 1.106], [0.8, 1.1], [1.066, 1.06], [1.2, 1.03], [1.333, 1.01], [1.733, 1.0045], [end, 1.0045]],
        fog: [[0, 0.95], [0.8, 0.92], [0.933, 0.87], [1.066, 0.76], [1.2, 0.42], [1.333, 0], [end, 0]] },
    ],
  },
  tall: {
    width: 840, height: 584, seconds: 3, camera: { distance: 3000, eye: 100.8 },
    // On the phone each device has its own small camera: zoom, center and ground are in picture pixels.
    devices: [
      { color: 'silver', screen: 'clock', stand: { light: 'silverPhone' }, zoom: hold(0.6), ground: hold(516.8), x: hold(0), z: hold(0),
        center: [[0, 430], [1.2, 425], [1.25, 407], [1.375, 381], [1.5, 352], [1.625, 332], [1.75, 310], [1.875, 297], [2, 291], [2.125, 288], [2.25, 285], [2.5, 280], [2.7, 278.5], [end, 278.5]],
        yaw: [[0, -90], [1.375, -90], [1.5, -84], [1.625, -73], [1.75, -61], [1.875, -54.5], [2, -51.5], [2.125, -49.5], [2.25, -47.7], [2.5, -45.6], [2.75, -44.95], [end, -44.91]],
        tilt: hold(19.96), f: hold(163), hc: hold(385.9), dx: hold(3), scale: hold(0.998), fog: [[0, 0.8], [1.5, 0.6], [1.625, 0.42], [1.75, 0.12], [1.875, 0], [end, 0]] },
      { color: 'sand', screen: 'flowers', stand: { light: 'sandPhone', flip: -1, aside: 'sandSide' }, lens: [[0, 0.04], [0.375, 0.04], [1, 0.333], [end, 0.333]],
        glow: [[0, 1], [0.9, 1], [1.1, 0.95], [1.2, 0.83], [1.3, 0.7], [1.4, 0.61], [1.5, 0.5], [1.7, 0.34], [2.4, 0], [end, 0]],   // light on the base: 1 = as at the start, 0 = as at the end
        low: [[0, -1.7], [0.53, -0.8], [0.73, -0.2], [0.93, 1.2], [1.1, 2.3], [1.23, 2.8], [1.36, 3.3], [1.5, 3.4], [1.63, 3.2], [1.76, 2.7], [2.03, 2.2], [2.43, 2], [end, 2]],   // the base alone, in picture pixels downward
        shade: [[0, 0], [0.9, 0.03], [1.2, 0.2], [1.4, 0.5], [1.6, 0.8], [1.8, 0.93], [2.2, 1], [end, 1]],   // floor shadow: 0 = long on the left, 1 = long on the right
        ground: [[0, 560.5], [0.375, 560], [0.75, 558.5], [1.25, 554], [1.625, 551], [end, 551]], x: hold(0), z: hold(0),
        zoom: [[0, 0.803], [0.9, 0.8], [1.25, 0.785], [1.5, 0.768], [1.75, 0.757], [2, 0.755], [end, 0.755]],
        center: [[0, 423.5], [0.4, 424], [0.75, 429], [1, 437], [1.125, 442], [1.25, 451], [1.375, 463], [1.5, 477], [1.625, 485], [1.75, 494.5], [1.875, 500], [2, 502.5], [2.25, 505], [2.5, 506.7], [3, 507.5], [end, 507.5]],
        yaw: [[0, -90], [0.2, -89.5], [0.375, -87], [0.5, -84], [0.625, -80], [0.75, -75], [0.875, -69], [1, -62], [1.125, -54.5], [1.25, -41.7], [1.375, -24.3], [1.5, -6.4], [1.625, 8.3], [1.75, 23.1], [1.875, 32], [2, 36.2], [2.125, 38.7], [2.25, 41.2], [2.375, 43], [2.5, 44.3], [2.7, 45.2], [end, 45.5]],
        tilt: [[0, 18.9], [0.6, 18.9], [1.25, 20.23], [end, 20.23]], dx: hold(-0.4), f: [[0, 159], [0.375, 159], [1, 157], [end, 157]], hc: [[0, 412], [0.375, 410], [1, 391.2], [end, 391.2]], scale: [[0, 1.106], [0.375, 1.1], [1, 1.026], [end, 1.026]], fog: [[0, 0.45], [0.375, 0.4], [0.75, 0.12], [1, 0], [end, 0]] },
    ],
  },
};

/* Smooth curve through the keyframes that never swings past them (monotone cubic). */
export function at(keys, t) {
  let i = keys.findIndex((k) => k[0] > t);
  if (i < 0) return keys.at(-1)[1];
  if (i === 0) return keys[0][1];
  const slope = (j) => (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]);
  const tangent = (j) => { if (j === 0 || j === keys.length - 1) return 0; const a = slope(j - 1), b = slope(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const [t0, v0] = keys[i - 1], [t1, v1] = keys[i], h = t1 - t0, u = (t - t0) / h;
  return v0 * (1 + 2 * u) * (1 - u) ** 2 + h * tangent(i - 1) * u * (1 - u) ** 2 + v1 * u * u * (3 - 2 * u) + h * tangent(i) * u * u * (u - 1);
}
