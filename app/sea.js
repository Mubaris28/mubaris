import { rig } from "./sailboat";
import { seaLevel } from "./swell";
import { tides } from "./tides";
import { grass, droplets } from "./shore";
import { buildRim, loadRim } from "./basalt";
import reference from "./rim.json";
import { basePath } from "./paths";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
export function loadHarbour() {
  return Promise.all([
    loadRim(),
    new GLTFLoader().loadAsync(basePath + "/harbour.glb"),
  ]);
}
import * as T from "three";

// Coordinates are in the 1410 × 570 foreground of a 2100 × 1400 island.
export function sea(canvas, image, [asset, harbour]) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(0, 2100, 0, -700, 1, 1500);
  camera.position.z = 800;
  const texture = new T.Texture(image);
  texture.colorSpace = T.SRGBColorSpace;
  texture.needsUpdate = true;
  const rim = buildRim(asset, texture);
  scene.add(rim.mesh);
  // Replace only the old sail silhouette with the adjacent beach and stone behind it.
  const shoreFill = new T.ShaderMaterial({
    uniforms: { art: { value: texture } },
    vertexShader: `varying vec2 p;
    void main(){p=vec2(position.x+512.,124.-position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D art;
    varying vec2 p;
    void main(){
      float width=10.+.51*max(0.,p.y-55.);
      float edge=abs(p.x-510.)-width;
      if(edge>3.)discard;
      float x=mix(348.,434.,(p.x-420.)/175.);
      vec2 coord=vec2(90.+x,680.-p.y)/vec2(2100.,1400.);
      gl_FragColor=texture2D(art,coord);
      #include <colorspace_fragment>
    }`,
  });
  const beach = new T.Mesh(new T.PlaneGeometry(186, 184), shoreFill);
  beach.position.set(602, -144, -60);
  scene.add(beach);
  const time = { value: 0 };

  const reflection = new T.WebGLRenderTarget(768, 256);
  const { material: surface, disturb } = tides(
    time,
    texture,
    rim.coast,
    reflection.texture,
  );
  const land = canvas.closest(".landscape");
  function touch(e) {
    const r = canvas.getBoundingClientRect();
    disturb(
      ((e.clientX - r.left) * 2100) / r.width - 90,
      ((e.clientY - r.top) * 700) / r.height - 20,
    );
  }
  land.addEventListener("pointermove", touch, { passive: true });
  land.addEventListener("pointerdown", touch, { passive: true });
  rim.mesh.material.uniforms.time = time;
  const lawn = grass(time, rim.mesh.material.uniforms.turn);
  const drops = droplets(scene);
  scene.add(lawn);
  let waterMesh;
  // Bake object transforms once. The boat pivots at the waterline.
  const sailing = rig(scene, time);
  const { boat } = sailing;
  const finish = new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide });
  const pivot = new T.Vector3(606, -330, 288);

  harbour.scene.updateMatrixWorld(true);
  harbour.scene.traverse((part) => {
    if (!part.isMesh) return;
    const g = part.geometry.applyMatrix4(part.matrixWorld);
    part.material.dispose();
    g.scale(200, 200, 200);
    g.translate(1050, -350 - 200 * reference.center, 0);
    const pos = g.attributes.position;
    const uv = new T.BufferAttribute(new Float32Array(pos.count * 2), 2);
    const water = part.name === "Lagoon";
    const afloat = part.name.startsWith("Boat");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i);
      if (water) uv.setXY(i, (x - 90) / 1410, 1 + (y + 20) / 570);
      else uv.setXY(i, x / 2100, (700 + y) / 1400);
    }
    g.setAttribute("uv", uv);
    if (afloat) g.translate(-pivot.x, -pivot.y, -pivot.z);
    else if (water) g.scale(1, 1, 0.06);
    const mesh = new T.Mesh(
      g,
      water ? surface : afloat ? sailing.finish(part.name, g) : finish,
    );
    mesh.name = part.name;
    if (water) waterMesh = mesh;
    (afloat ? boat : scene).add(mesh);
  });

  function resize() {
    const w = Math.min(
      2400,
      Math.ceil(canvas.clientWidth * window.devicePixelRatio * 1.25),
    );
    renderer.setSize(w, Math.round(w / 3), false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    render(t, turn) {
      time.value = t;
      rim.mesh.material.uniforms.turn.value = turn;
      drops.update(t);

      const fore = seaLevel(594, 337, t),
        aft = seaLevel(442, 361, t);
      const rise = (fore + aft + seaLevel(518, 350, t)) / 3;
      boat.position.set(606 + 4 * Math.sin(t * 0.88), -330 + rise, 288);
      boat.rotation.set(
        0.032 * Math.sin(t * 1.78),
        turn * 0.62 + 0.045 * Math.sin(t * 0.97),
        (fore - aft) / 173 + 0.012 * Math.sin(t * 1.29),
      );
      sailing.sunlight.position.x = -400 + turn * 2200;
      waterMesh.visible = false;
      renderer.setRenderTarget(reflection);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      waterMesh.visible = true;
      renderer.render(scene, camera);
      if (!image.style.getPropertyValue("--rim"))
        image.style.setProperty("--rim", rim.clip);
    },
    dispose() {
      observer.disconnect();
      land.removeEventListener("pointermove", touch);
      land.removeEventListener("pointerdown", touch);
      reflection.dispose();
      lawn.material.dispose();
      drops.material.dispose();
      scene.traverse((obj) => obj.geometry?.dispose());
      image.style.removeProperty("--rim");
      rim.coast.dispose();
      rim.mesh.material.dispose();
      sailing.dispose();
      shoreFill.dispose();
      finish.dispose();
      surface.dispose();
      texture.dispose();
      renderer.dispose();
    },
  };
}
