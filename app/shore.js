import * as T from "three";

export function grass(time, turn) {
  const positions = [],
    colors = [],
    flex = [],
    faces = [];
  let seed = 97;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Planting lines in the lower half of the original 2100px reference.
  const beds = [
    [102, 172, 155, 157],
    [168, 177, 240, 168],
    [239, 403, 282, 417],
    [375, 483, 437, 505],
    [440, 497, 526, 504],
    [557, 530, 584, 544],
    [628, 574, 673, 580],
    [765, 561, 793, 559],
    [922, 552, 969, 535],
    [992, 510, 1070, 485],
    [1070, 486, 1206, 505],
    [1190, 497, 1260, 469],
    [1280, 468, 1314, 469],
    [1370, 450, 1432, 431],
    [1385, 250, 1417, 248],
    [1440, 283, 1520, 278],
    [1530, 266, 1590, 284],
    [1595, 278, 1620, 264],
    [1632, 244, 1710, 238],
    [1720, 218, 1756, 212],
    [1770, 205, 1820, 232],
    [1850, 136, 1940, 111],
    [1918, 125, 1954, 134],
    [1980, 113, 2036, 116],
    [1050, 134, 1165, 136],
    [1175, 155, 1268, 162],
    [1335, 178, 1438, 168],
    [1450, 162, 1512, 145],
  ];
  for (const [x, y, end, dy] of beds) {
    for (let i = 0; i < (end - x) * 0.68; i++) {
      const t = random(),
        root = x + t * (end - x),
        base = -y - (dy - y) * t + random() * 10;
      const tuft = 0.72 + 0.28 * Math.sin(root * 0.23);
      const h = (y > 300 ? 17 : 25) * (0.68 + random()) * tuft,
        lean = (random() - 0.5) * h * 1.3;
      const z = 508 + random() * 10,
        shade = 0.6 + random() * 0.4;
      const start = positions.length / 3;
      for (let j = 0; j < 4; j++) {
        const u = j / 3,
          w = (1 - u * u) * 2.05 + 0.09;
        for (const side of [-1, 1]) {
          positions.push(
            root + lean * u * u + w * side,
            base + h * u,
            z + u * u * 6 + side,
          );
          const c = shade * (1 + 0.18 * side);
          colors.push(
            (0.035 + 0.45 * u) * c,
            (0.09 + 0.56 * u) * c,
            0.008 + 0.021 * u,
          );
          flex.push(u * u);
        }
        const n = start + 2 * j;
        if (j) faces.push(n - 2, n - 1, n, n, n - 1, n + 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("tint", new T.Float32BufferAttribute(colors, 3));
  g.setAttribute("bend", new T.Float32BufferAttribute(flex, 1));
  g.setIndex(faces);
  return new T.Mesh(
    g,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { time, turn },
      vertexShader: `
      uniform float time,turn;
      attribute vec3 tint;
      attribute float bend;
      varying vec3 shade;
      void main(){
        vec3 q=position;
        float gust=sin(q.x*.023-time*2.)+.43*sin(time*3.1+q.y*.09+q.x*.12);
        q.x+=bend*(gust*5.8+turn*27.);
        q.y-=bend*abs(gust)*1.5;
        shade=tint*(1.+gust*.13);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,
      fragmentShader: `
      varying vec3 shade;
      void main(){
        gl_FragColor=vec4(shade,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
}

export function droplets(scene) {
  const geometry = new T.SphereGeometry(1, 18, 14);
  const material = new T.ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      void main(){
        n=normal;
        vec3 q=position;
        q.xz*=1.-.42*max(q.y,0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      void main(){
        vec3 v=normalize(n);
        float rim=pow(1.-max(v.z,0.),2.);
        float gloss=pow(max(0.,dot(v,normalize(vec3(-.4,.54,.74)))),25.);
        vec3 col=mix(vec3(.003,.19,.16),vec3(.26,.94,.78),.5-.5*v.y);
        gl_FragColor=vec4(col+rim*.65+gloss,.91);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
  });
  const drops = [
    [360, 439],
    [939, 535],
    [204, 362],
    [660, 563],
  ].map(([x, y], index) => {
    const bead = new T.Mesh(geometry, material);
    scene.add(bead);
    return (t) => {
      const phase = (t + index * 1.24) % 4.96;
      const fall = Math.max(0, (phase - 0.82) / 0.77);
      const size = 12 * Math.min(1, phase / 0.72) * Math.max(0, 1 - fall ** 5);
      bead.visible = size > 0.1;
      const stretch =
        1 +
        0.68 * Math.exp(-90 * (phase - 0.84) ** 2) +
        0.15 * Math.sin(fall * 14);
      bead.scale.set(size / Math.sqrt(stretch), size * stretch, size);
      bead.position.set(x, -y - size - 113 * fall * fall, 550);
    };
  });
  return { update: (t) => drops.forEach((move) => move(t)), material };
}
