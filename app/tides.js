import { displacement } from "./swell";
import * as T from "three";

export function tides(time, art, coast, reflection) {
  const interactions = Array.from(
    { length: 4 },
    () => new T.Vector3(0, 0, -100),
  );
  const material = new T.ShaderMaterial({
    uniforms: {
      time,
      art: { value: art },
      coast: { value: coast },
      reflection: { value: reflection },
      touches: { value: interactions },
    },
    vertexShader: `
      uniform float time;
      varying vec2 p;
      varying float height;
      void main(){
        p=vec2(uv.x,1.-uv.y)*vec2(1410.,570.);

        float phase=.41*sin(.021*p.x+.036*p.y-time);
        height=0.;
        ${displacement}
        vec3 q=position;
        q.y+=height;
        q.z+=height*1.7;
        height*=.32;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,
    fragmentShader: `
      uniform sampler2D art,coast,reflection;
      uniform vec3 touches[4];
      uniform float time;
      varying vec2 p;
      varying float height;
      vec2 screen(vec2 v){return vec2(v.x+90.,680.-v.y)/vec2(2100.,700.);}
      float ring(vec2 origin,float age,float radius){
        if(age<0.||age>1.)return 0.;
        float d=length((p-origin)*vec2(.43,1.))-age*radius+height*1.7+sin(p.x*.11+p.y*.17);
        return (exp(-.15*d*d)+.48*exp(-.25*(d+8.)*(d+8.)))*sin(age*3.14159);
      }
      void main(){
        vec2 st=screen(p);
        float lip=texture2D(coast,vec2(st.x,.5)).r*2.-20.-p.y;
        if(lip< -1.)discard;
        vec4 base=texture2D(art,st*vec2(1.,.5));
        if(base.a<.92)discard;
        // Retain dry sand and rocks at the irregular shoreline.
        float wet=smoothstep(.004,.08,min(base.g,base.b)-base.r);
        vec2 hull=vec2(p.x-518.,p.y-350.+.14*(p.x-518.));
        float inBoat=(1.-smoothstep(107.,120.,abs(hull.x)))*(1.-smoothstep(82.,124.,abs(hull.y)));
        float core=smoothstep(268.,315.,p.y)*(1.-smoothstep(410.,455.,p.y))*
          smoothstep(100.,290.,p.x)*(1.-smoothstep(910.,1120.,p.x))*smoothstep(0.,30.,lip);
        wet=max(max(wet,inBoat),core);
        wet=max(wet,smoothstep(191.,211.,p.y)*(1.-smoothstep(106.,134.,abs(hull.x))));
        float rings=ring(vec2(766.,289.),fract(time*.46),58.)+
          ring(vec2(680.,268.),fract(.38*time+.4),34.)+
          ring(vec2(509.,355.),fract(time*.32),94.);
        for(int i=0;i<4;i++) rings+=1.7*ring(touches[i].xy,(time-touches[i].z)*.64,90.);
        vec2 q=p*vec2(.032,.092)+vec2(.46,-1.17)*time;
        float a=sin(q.x+1.4*sin(q.y*.72+time)) + sin(q.y+.95*sin(q.x*1.4-time*.7));
        float b=cos(q.x*.76+q.y*.87+time*2.1)+cos(q.y*1.63-q.x*.6-time);
        float chop=sin(.37*p.y+.075*p.x+1.6*a+time*2.8)+.73*cos(.46*p.y-.13*p.x+b-time*2.);
        float light=pow(max(0.,1.-abs(a*.6+b*.28+.23*chop)),5.);
        float depth=smoothstep(208.,343.,p.y)*(1.-smoothstep(800.,1390.,p.x));
        vec3 c=mix(vec3(.021,.55,.43),vec3(.001,.171,.164),depth);
        float slope=dFdy(height)*1.25/max(1.,fwidth(p.y));
        float facing=smoothstep(-.42,.59,slope+.14*chop);
        c*=.78+.45*facing;
        c+=vec3(.076,.17,.18)*pow(facing,5.)*max(0.,.55+.2*b);
        c*=.99+.087*a+.066*b+.1*height+.145*chop;
        c+=vec3(.049,.117,.075)*light;
        // Distort the current reflected scene around each contact line.
        float boatZone=1.-smoothstep(97.,171.,abs(hull.x));
        float line=mix(252.+(p.x-650.)*.22,354.-.14*hull.x,boatZone);
        if(p.x<300.)line=257.;
        float distanceToLine=p.y-line;
        vec2 distortion=vec2(10.*b+5.*a+13.*chop,5.*chop+8.*height+7.*rings+3.*a);
        vec2 mirror=vec2(p.x,line-distanceToLine*2.45)+distortion;
        vec4 reflected=texture2D(reflection,screen(mirror));
        float amount=smoothstep(-6.,6.,distanceToLine)*(1.-smoothstep(20.,118.,distanceToLine));
        c=mix(c,reflected.rgb,.33*amount*reflected.a*(.82+.15*chop));
        c*=1.-.45*exp(-dot(hull/vec2(136.,32.),hull/vec2(136.,32.)));
        float flecks=sin(.127*p.x+.84*p.y+time*3.3+2.1*a)+cos(p.x*.22-p.y*.58+time*2.+b);
        c+=vec3(.42,.55,.5)*smoothstep(2.3,3.4,flecks+.55*chop+.64*height);
        float glint=smoothstep(2.63,3.69,.67*b+.54*height+.29*a+.99*chop);
        float foam=(1.-smoothstep(1.,11.,abs(lip-18.-height*4.-a*3.-chop*3.)))*smoothstep(-.8,.48,b+.4*a);
        c+=vec3(.68,.96,1.)*(glint*.67+rings*.22+foam*.92+.28*smoothstep(1.06,1.73,height)*smoothstep(.12,1.12,chop));
        gl_FragColor=vec4(mix(base.rgb,c,wet),1.);
        #include <colorspace_fragment>
      }`,
  });
  let next = 0,
    last = -1;
  function disturb(x, y) {
    if (time.value - last < 0.12 || x < 20 || x > 1370 || y < 200 || y > 550)
      return;
    interactions[next].set(x, y, time.value);
    next = (next + 1) % interactions.length;
    last = time.value;
  }
  return { material, disturb };
}
