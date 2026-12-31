import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import rim from "./rim.json";
import { basePath } from "./paths";

const { edge, center } = rim;
export function loadRim() {
  return new GLTFLoader().loadAsync(basePath + "/basalt.glb");
}

// Blender's fixed camera spans 10.5 units across the lower half of the artwork.
export function buildRim(asset, texture) {
  const pieces = [];
  asset.scene.updateMatrixWorld(true);
  asset.scene.traverse((part) => {
    if (!part.isMesh) return;

    pieces.push(part.geometry.applyMatrix4(part.matrixWorld));
    part.material.dispose();
  });
  const geometry = mergeGeometries(pieces);
  pieces.forEach((piece) => piece.dispose());
  geometry.translate(0, -center, 0);
  geometry.scale(200, 200, 200);
  geometry.computeVertexNormals();

  // Overlap the two edges slightly so a turn cannot open a gap at the waterline.
  const line = new Float32Array(1050);
  for (let i = 1; i < edge.length; i++) {
    const [a, y] = edge[i - 1],
      [b, z] = edge[i];
    for (let x = a; x < b; x++)
      line[x] = y + ((z - y) * (x + 0.5 - a)) / (b - a);
  }
  const coast = new T.DataTexture(line, 1050, 1, T.RedFormat, T.FloatType);
  coast.needsUpdate = true;
  const material = new T.ShaderMaterial({
    uniforms: {
      art: { value: texture },
      coast: { value: coast },
      turn: { value: 0 },
    },

    vertexShader: `
      uniform float turn;
      varying vec3 rockNormal;
      varying vec2 coord,pixel;
      void main(){
        rockNormal=normal;
        coord=vec2(.5+position.x/2100.,(350.+position.y)/1400.);
        vec3 q=position;
        q.x+=turn*q.z*.23;
        pixel=vec2(525.+q.x*.5,175.-q.y*.5);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,
    fragmentShader: `
      uniform sampler2D coast,art;
      uniform float turn,time;
      varying vec3 rockNormal;
      varying vec2 coord,pixel;
      void main(){
        float ledge=pixel.y-texture2D(coast,vec2(pixel.x/1050.,.5)).r;
        vec4 stone=texture2D(art,coord);
        if(ledge<0.||stone.a<.5)discard;
        vec3 n=normalize(rockNormal);
        vec3 light=normalize(vec3(-.55+turn*3.4,.74,.54));
        float wet=(1.-smoothstep(3.,44.,ledge))*(1.-smoothstep(660.,740.,pixel.x));
        float shine=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),24.);
        float flicker=.5+.5*sin(pixel.x*.15+time*2.2+sin(pixel.y*.46-time));
        stone.rgb*=1.+turn*.68*n.x;
        stone.rgb+=shine*(.014+wet*flicker*.052)+vec3(.001,.017,.014)*wet*flicker;
        gl_FragColor=vec4(stone.rgb,1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(1050, -350, 270);
  const path = edge
    .map(([x, y]) => x / 10.5 + "% " + (353 + y) / 7 + "%")
    .join(",");
  return { mesh, coast, clip: "polygon(0 0," + path + ",100% 0)" };
}
