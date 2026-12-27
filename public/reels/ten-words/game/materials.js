import * as THREE from './lib/three.module.js';
import { GLSL } from './world.js';

export const WORDS = ['Noise', 'Normal', 'AO', 'Sky', 'Shadow', 'Mirror', 'SSS', 'Part', 'Blur', 'Grade'];
export const U = { uLake: { value: new THREE.Vector2() }, uT: { value: 0 }, uSun: { value: new THREE.Vector3() }, uSled: { value: new THREE.Vector3() },
  uMirror: { value: null }, uMirrorM: { value: new THREE.Matrix4() }, uWobble: { value: 0 } };
for (const w of WORDS) U['w' + w] = { value: 0 };

const FOG = /* glsl */`
  { vec3 rd=normalize(vWp-cameraPosition); float dist=length(vWp-cameraPosition);
    float f=1.-exp(-pow(dist*FOGD,1.6)); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogCol(rd),f); }`;
/* Every surface shares the ten switches: `patch` adds them to one of three.js's own materials. */
export function patch(mat, { vertex = '', begin = '', color = '', rough = '', normal = '', ao = '', end = '', fog = 0.0072, haze = '', mask = 1 } = {}) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GLSL}\nvarying vec3 vWp; varying vec3 vLp; varying float vId;\n${vertex}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLp=position; vId=0.;
        #ifdef USE_INSTANCING\n vId=hash(instanceMatrix[3].xz*.37);\n#endif\n${begin}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\n{ vec4 q=vec4(transformed,1.);
        #ifdef USE_INSTANCING\n q=instanceMatrix*q;\n#endif\n vWp=(modelMatrix*q).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL}\nvarying vec3 vWp; varying vec3 vLp; varying float vId;
        uniform sampler2D uMirror; uniform mat4 uMirrorM; uniform float uWobble; float gAO=1.; float vGroove=0.;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${color}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`)
      .replace('#include <aomap_fragment>', `${ao}\n gAO=mix(1.,gAO,wAO); reflectedLight.indirectDiffuse*=gAO; reflectedLight.indirectSpecular*=gAO; reflectedLight.directDiffuse*=mix(1.,gAO,.45);`)
      .replace('#include <opaque_fragment>', `${end}\n#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', `${FOG.replace('FOGD', fog.toFixed(5))}\n${haze} gl_FragColor.a=${mask.toFixed(1)};`);
  };
  mat.customProgramCacheKey = () => begin + color + rough + normal + ao + end + fog + haze + mask;
  return mat;
}
const toView = 'normal=normalize((viewMatrix*vec4(N,0.)).xyz);';

/* Snow: noise makes the lumps and the colour, the normal map presses in tracks and grain, AO fills the grooves. */
export const snow = () => patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), {
  begin: 'vec3 w0=(modelMatrix*vec4(position,1.)).xyz; transformed.y=groundH(w0.xz)+wNoise*lumps(w0.xz)-modelMatrix[3].y;',
  color: `float dR=abs(vWp.x-cxz(vWp.z)); float trail=1.-smoothstep(2.6,4.6,dR);
    float n1=fbm(vWp.xz*.9,5), n2=fbm(vWp.xz*5.,4);
    vec3 real=mix(vec3(.80,.86,.95),vec3(.97,.98,1.),smoothstep(.3,.65,n1)); real=mix(real,vec3(.62,.72,.86),trail*.5*smoothstep(.35,.7,n2));
    vec3 Ng=normalize(vec3(groundH(vWp.xz-vec2(.4,0))-groundH(vWp.xz+vec2(.4,0)),.8,groundH(vWp.xz-vec2(0,.4))-groundH(vWp.xz+vec2(0,.4))));
    float rock=smoothstep(.60,.72,fbm(vWp.xz*.13+4.,5)+(1.-Ng.y)*.42)*smoothstep(9.,16.,dR);
    real=mix(real,mix(vec3(.10,.10,.12),vec3(.30,.28,.29),n2),rock*.9);
    diffuseColor.rgb=mix(vec3(.86,.93,.95),real,wNoise);`,
  rough: 'roughnessFactor=mix(1.,mix(.86,.42,trail*smoothstep(.45,.7,n2)),wNormal);',
  normal: `{ float e=.07; vec2 p=vWp.xz;
    #define HH(q) (groundH(q)+wNoise*lumps(q))
    vec3 N=normalize(vec3(HH(p-vec2(e,0))-HH(p+vec2(e,0)),2.*e,HH(p-vec2(0,e))-HH(p+vec2(0,e))));
    float c=cxz(p.y); float g=0., gx=0.; float near=exp(-length(vWp-cameraPosition)*.022);
    // runner grooves: two fresh ones behind the sled, older ones all along the trail
    for(int i=0;i<4;i++){ float fi=float(i); float off=i==0?uSled.x-0.0:c+sin(p.y*.05*(fi+.6)+fi*2.1)*1.5+(fi-2.)*.35;
      if(i==0) off=c+(uSled.x-cxz(uSled.z))*1.0+0.45*(sin(p.y*.09)-sin(uSled.z*.09));
      float live=i==0?smoothstep(uSled.z-.2,uSled.z+.8,p.y):.55;
      for(int s=-1;s<=1;s+=2){ float x=p.x-off-float(s)*.42; float w=exp(-x*x*170.); g+=w*live; gx+=x*w*live*26.; } }
    float a=fbm(p*vec2(9.,7.),4), b=fbm((p+vec2(.035,0))*vec2(9.,7.),4), d2=fbm((p+vec2(0,.035))*vec2(9.,7.),4);
    vec3 fine=vec3((a-b)*2.6,0.,(a-d2)*2.6)*near;
    N=normalize(N+wNormal*(fine*(1.-rock*.3)+vec3(gx*2.6*near,0,0))); vGroove=clamp(g,0.,1.);
    ${toView} }`,
  vertex: '', ao: `gAO=1.-.62*vGroove*wNormal; { vec2 q=vWp.xz-uSled.xz; gAO*=1.-.80*exp(-dot(q*vec2(1.05,.62),q*vec2(1.05,.62))*1.1);
     float hol=fbm(vWp.xz*.42,4); gAO*=mix(.62,1.,smoothstep(.28,.55,hol)); gAO*=1.-.45*smoothstep(12.,30.,dR)*(1.-lakeAt(vWp.z)); }`,
  end: `{ outgoingLight*=1.-.30*vGroove*wNormal; vec3 V=normalize(cameraPosition-vWp); float back=pow(max(dot(-V,uSun),0.),3.);
     outgoingLight+=wSSS*diffuseColor.rgb*vec3(.55,.30,.30)*back*.55*(1.-rock)*mix(1.,.4,trail);
     float sp=step(.9965,hash(floor(vWp.xz*38.)))*wNormal*wSky; outgoingLight+=sp*vec3(1.6,1.2,.9)*exp(-length(vWp-cameraPosition)*.09)*max(directLight.color.r*.12,.0)*.6; }`,
});

export const ice = () => patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), {
  color: `float n1=fbm(vWp.xz*.35,5), n2=fbm(vWp.xz*vec2(2.2,1.4),5); float crack=smoothstep(.022,.0,abs(fbm(vWp.xz*.23+7.,5)-.5))+.7*smoothstep(.014,.0,abs(fbm(vWp.xz*.61+2.,4)-.5));
    float dust=smoothstep(.50,.72,n1)*.85+smoothstep(.6,.8,n2)*.25; dust=clamp(dust,0.,1.);
    vec3 real=mix(vec3(.10,.20,.28),vec3(.86,.91,.97),dust); real=mix(real,vec3(.75,.88,.95),clamp(crack,0.,1.)*.6);
    diffuseColor.rgb=mix(vec3(.66,.83,.90),real,wNoise);`,
  rough: 'roughnessFactor=mix(.95,mix(.25,.9,dust),wNormal);',
  normal: `{ float e=.05; vec2 p=vWp.xz*1.7; float a=fbm(p,4),b=fbm(p+vec2(e,0),4),d2=fbm(p+vec2(0,e),4); vec3 N=normalize(vec3((a-b)*.55*wNormal,1.,(a-d2)*.55*wNormal)); ${toView} }`,
  ao: '{ vec2 q=vWp.xz-uSled.xz; gAO=1.-.75*exp(-dot(q*vec2(1.05,.62),q*vec2(1.05,.62))*1.1); }',
  end: `{ vec3 V=normalize(cameraPosition-vWp); vec4 m=uMirrorM*vec4(vWp,1.); vec2 uv=m.xy/m.w; vec2 j=(vec2(fbm(vWp.xz*2.3,4),fbm(vWp.xz*2.3+31.,4))-.5)*.030;
     vec3 r=texture2D(uMirror,uv+j).rgb*.55+texture2D(uMirror,uv+j*2.+vec2(0,.004)).rgb*.45; float F=.30+.70*pow(1.-max(V.y,0.),4.);
     outgoingLight=mix(outgoingLight,mix(outgoingLight*.55,r,clamp(F*1.12,0.,1.)*(1.-dust*.78)),wMirror); }`,
});

/* The slime. Subsurface scattering is light that enters at the back and leaves, bluer, at the front. */
export const slime = () => patch(new THREE.MeshPhysicalMaterial({ color: 0x06a5ed, roughness: 0.75, clearcoat: 1, clearcoatRoughness: 0.06 }), {
  vertex: 'uniform float uWobble;',
  begin: `{ float t=uT*7.; float k=.018+uWobble*.028; transformed+=normal*k*(sin(position.x*3.1+t)*sin(position.y*3.7-t*.8)+.6*sin(position.z*4.3+t*1.3)); }`,
  color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.004,.23,.62),wSSS*.55);',
  rough: 'roughnessFactor=mix(.78,mix(.34,.10,wSSS),wNormal);', mask: 0,
  normal: `{ vec3 q=vLp*5.; float e=.12; float a=vn(q.xy+q.z),b=vn(q.xy+q.z+vec2(e,0)),d2=vn(q.xy+q.z+vec2(0,e)); normal=normalize(normal+wNormal*vec3(a-b,a-d2,0.)*.22); }`,
  ao: 'gAO=mix(.18,1.,smoothstep(-.42,.35,vLp.y));',
  end: `{ vec3 V=normalize(cameraPosition-vWp); vec3 Nw=normalize((vec4(normal,0.)*viewMatrix).xyz); float nv=max(dot(Nw,V),0.);
     float back=pow(clamp(dot(V,-normalize(uSun+Nw*.35)),0.,1.),1.6); float thin=pow(1.-nv,1.5);
     vec3 pr=vLp-refract(-V,Nw,.75)*0.55*nv; float murk=fbm(pr.xy*2.6+pr.z*1.7+vec2(0.,uT*.12),4);
     float bub=0.; for(int i=0;i<9;i++){ float f=float(i); vec3 c=vec3(sin(f*2.4)*.55,fract(f*.37+uT*.07)*.95-.25,cos(f*3.9)*.45); vec3 d=normalize(vLp-pr+1e-4); vec3 oc=vLp-c; float h=length(cross(oc,-V)); float r=.035+.03*fract(f*.61); bub+=smoothstep(r,r*.75,h)*(.35+.65*smoothstep(r*.55,r,h)); }
     vec3 glow=vec3(.0,.30,.62)*(back*1.05*(.25+1.5*murk*murk)*(.45+.75*smoothstep(-.4,.8,vLp.y))+.05)+vec3(.10,.62,.85)*thin*(.12+back*.85)+vec3(1.,.62,.36)*pow(thin,3.)*back*.9;
     glow+=vec3(.25,.75,.95)*bub*.28; outgoingLight=mix(outgoingLight,outgoingLight*.75+glow*mix(.5,1.,wSky),wSSS); }`,
});
