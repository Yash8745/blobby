// The trail, the lake and the ground height. The same formulas run here (for trees and the sled) and on the GPU.
// A phone gets the same ten switches with fewer trees and coarser noise. ?low and ?high force one or the other.
const ask = new URLSearchParams(location.search);
export const LOW = !ask.has('rec') && !ask.has('high') && (ask.has('low') || matchMedia('(pointer: coarse)').matches);
export const LAKE = { from: 0, to: 0 }; // distances along the run, set by main.js
export const cx = (z) => 9 * Math.sin(z * 0.0125) + 4 * Math.sin(z * 0.029 + 1.3);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lakeAt = (z) => ss(LAKE.from, LAKE.from + 26, -z) * (1 - ss(LAKE.to - 26, LAKE.to, -z));
export function height(x, z) {
  const c = cx(z), d = Math.abs(x - c), k = lakeAt(z);
  let h = ss(4.2, 13, d) * (2.1 + 0.9 * Math.sin(z * 0.11 + x * 0.07) + 0.6 * Math.sin(z * 0.23 - x * 0.19));
  h += ss(14, 75, d) * (11 + 5 * Math.sin(z * 0.021 + x * 0.03));
  const shore = 1 - ss(48, 66, d);
  return (h + 0.17) * (1 - k * shore) - 0.7 * k * shore;
}
export function rnd(a, b) { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }

export const GLSL = /* glsl */`
uniform vec2 uLake; uniform float uT;
uniform float wNoise, wNormal, wAO, wSky, wShadow, wMirror, wSSS, wPart, wBlur, wGrade;
uniform vec3 uSun; uniform vec3 uSled;
float cxz(float z){ return 9.*sin(z*.0125)+4.*sin(z*.029+1.3); }
float lakeAt(float z){ return smoothstep(uLake.x,uLake.x+26.,-z)*(1.-smoothstep(uLake.y-26.,uLake.y,-z)); }
float groundH(vec2 p){
  float d=abs(p.x-cxz(p.y)), k=lakeAt(p.y);
  float h=smoothstep(4.2,13.,d)*(2.1+.9*sin(p.y*.11+p.x*.07)+.6*sin(p.y*.23-p.x*.19));
  h+=smoothstep(14.,75.,d)*(11.+5.*sin(p.y*.021+p.x*.03));
  float shore=1.-smoothstep(48.,66.,d);
  return (h+.17)*(1.-k*shore)-.7*k*shore;
}
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
const mat2 ROT=mat2(.8,.6,-.6,.8);
float fbm(vec2 p,int o){ float a=.5,s=0.; ${LOW ? 'o=min(o,3);' : ''} for(int i=0;i<o;i++){ s+=a*vn(p); p=ROT*p*2.03; a*=.5; } return s; }
// the soft lumps that "procedural noise" adds to the shape itself
float lumps(vec2 p){ float d=abs(p.x-cxz(p.y)); float bank=smoothstep(2.6,7.,d);
  return (fbm(p*.42,4)-.5)*(.25+1.7*bank)+(fbm(p*1.6+9.,3)-.5)*(.07+.34*bank); }
vec3 skyCol(vec3 d){
  float y=max(d.y,0.); float s=max(dot(d,uSun),0.);
  vec3 c=mix(vec3(1.0,.52,.30),vec3(.56,.43,.60),smoothstep(0.,.16,y));
  c=mix(c,vec3(.17,.27,.55),smoothstep(.10,.55,y));
  vec2 q=d.xz/(y+.13);
  float cl=fbm(q*1.1+vec2(3.,uT*.01),6); cl=smoothstep(.46,.78,cl)*smoothstep(.015,.14,y);
  c=mix(c,mix(vec3(.55,.36,.48),vec3(1.5,.85,.55),pow(s,5.)*.8+.25),cl*.85);
  c+=vec3(1.,.55,.25)*pow(s,7.)*.32+vec3(1.2,.75,.42)*pow(s,60.)*.75+vec3(7.,4.6,2.6)*smoothstep(.9991,.9996,s);
  return c;
}
vec3 fogCol(vec3 rd){ float s=max(dot(normalize(vec3(rd.x,.05,rd.z)),uSun),0.);
  return mix(vec3(.70,.86,.93), mix(vec3(.52,.50,.66),vec3(1.05,.62,.38),pow(s,4.)), wSky); }
`;
