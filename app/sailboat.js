import * as T from "three";

export function rig(scene, time) {
  const sunlight = new T.DirectionalLight(0xffe5be, 2.25);
  sunlight.position.set(-400, 750, 530);
  scene.add(sunlight, new T.HemisphereLight(0xfff6e4, 0x83b4b8, 1.64));
  const wood = new T.MeshStandardMaterial({ color: 0xae5420, roughness: 0.42 });

  const hull = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `
      varying vec3 point,n;
      void main(){
        point=position;n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 point,n;
      void main(){
        float x=point.x-5.;
        float d=point.z+.24*x;
        float depth=8.-point.y+.165*x-.365*d+5.*pow(abs(x/112.),2.);
        vec3 grain=vec3(.42,.108,.018)*(.75+.15*sin(x*.17+depth*.8)+.11*sin(x*.41+depth*1.6));
        vec3 paint=mix(vec3(1.,.93,.8),vec3(.82,.018,.008),smoothstep(33.,34.,depth));
        vec3 c=mix(grain,paint,smoothstep(9.,10.,depth)*step(0.,d));
        vec3 N=normalize(n);
        c*=.72+.45*max(0.,dot(N,normalize(vec3(-.54,.52,.7))));
        c*=.88+.12*cos(x*.017);
        c+=.12*pow(max(0.,dot(N,normalize(vec3(-.24,.39,.87)))),15.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const linen = new T.MeshStandardMaterial({
    color: 0xffebce,
    roughness: 0.91,
    side: T.DoubleSide,
  });
  linen.onBeforeCompile = (shader) => {
    shader.uniforms.wind = time;
    shader.fragmentShader =
      "varying vec3 cloth;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      float panel=fract((cloth.y+.17*cloth.x)*.024);
      float seam=1.-smoothstep(.01,.048,abs(panel-.5));
      diffuseColor.rgb*=1.-.126*seam+.045*sin(cloth.x*.44+cloth.y*.082);
    `,
      );
    shader.vertexShader =
      "uniform float wind; varying vec3 cloth;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      cloth=position;vec3 transformed=position;
      float span=sin(clamp((position.y-30.)/218.,0.,1.)*3.14159);
      transformed.z+=span*(4.*sin(wind*2.4+position.y*.023)+1.4*sin(wind*4.+position.x*.22));
      transformed.x+=span*2.*sin(wind*2.4+position.y*.023);
    `,
      );
  };
  const boat = new T.Group();
  scene.add(boat);
  function finish(name, g) {
    g.computeVertexNormals();
    if (name.includes("Hull")) return hull;
    return /Main|Jib/.test(name) ? linen : wood;
  }
  const cord = new T.MeshStandardMaterial({ color: 0x85502f });
  const rail = new T.MeshStandardMaterial({ color: 0xe99850, roughness: 0.38 });
  function line(points, r, mat, loop = false) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      loop,
    );
    boat.add(
      new T.Mesh(new T.TubeGeometry(curve, loop ? 80 : 20, r, 6, loop), mat),
    );
  }
  line(
    [
      [-8, 267, 0],
      [-64, 144, 15],
      [-123, 11, 38],
    ],
    1,
    cord,
  );
  line(
    [
      [-8, 267, 0],
      [41, 155, -3],
      [96, 34, 1],
    ],
    1,
    cord,
  );
  line(
    [
      [-118, 11, 38],
      [-105, -2, 32],
    ],
    1,
    cord,
  );
  line(
    [
      [94, 34, 1],
      [101, 18, -16],
    ],
    1,
    cord,
  );
  line(
    Array.from({ length: 64 }, (_, i) => {
      const a = (i * Math.PI) / 32,
        x = 112 * Math.cos(a),
        d = 48 * Math.sin(a) * (1 - 0.15 * Math.cos(a));
      return [
        x + 5,
        9 + 0.165 * x - 0.365 * d + 5 * Math.cos(a) ** 2,
        d - 0.24 * x,
      ];
    }),
    2.6,
    rail,
    true,
  );
  return {
    boat,
    finish,
    sunlight,
    dispose() {
      for (const m of [cord, rail, wood, linen, hull]) m.dispose();
    },
  };
}
