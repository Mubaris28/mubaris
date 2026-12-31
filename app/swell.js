// The hull and surface share wavelength, direction, amplitude and phase.
const waves = [
  [0.014, 0.079, 2.25, 3.9],
  [-0.029, 0.126, 2.87, 1.85],
  [0.042, 0.189, 3.33, 1.07],
  [-0.057, 0.27, 4.12, 0.53],
];

export function seaLevel(x, y, t) {
  return waves.reduce(
    (h, [kx, ky, speed, amplitude]) =>
      h +
      amplitude *
        Math.sin(
          kx * x +
            ky * y -
            speed * t +
            0.41 * Math.sin(0.021 * x + 0.036 * y - t),
        ),
    0,
  );
}

export const displacement = waves
  .map(
    ([x, y, s, a]) =>
      `height+=${a}*sin(dot(p,vec2(${x},${y}))-${s}*time+phase);`,
  )
  .join("\n");
