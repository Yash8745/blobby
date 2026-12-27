// The last three switches work on the finished picture: motion blur, then glow and colour grade.
import * as THREE from './lib/three.module.js';
import { U } from './materials.js';
import { LOW } from './world.js';

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
const scene = new THREE.Scene(); scene.add(quad); const cam = new THREE.Camera();
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const shader = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });

export class Post {
  constructor(renderer) {
    this.r = renderer; const half = { type: THREE.HalfFloatType };
    this.a = new THREE.WebGLRenderTarget(4, 4, { ...half, samples: LOW ? 0 : 4, depthTexture: new THREE.DepthTexture(4, 4) });
    this.b = new THREE.WebGLRenderTarget(4, 4, { ...half, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.blur = shader({ t: { value: null }, d: { value: null }, inv: { value: new THREE.Matrix4() }, prev: { value: new THREE.Matrix4() }, k: U.wBlur, shutter: { value: 0.9 } }, /* glsl */`
      varying vec2 v; uniform sampler2D t,d; uniform mat4 inv,prev; uniform float k,shutter;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
      void main(){ vec4 c=texture2D(t,v); vec4 w=inv*vec4(v*2.-1.,texture2D(d,v).r*2.-1.,1.); w/=w.w; vec4 p=prev*w; vec2 vel=(v-(p.xy/p.w*.5+.5))*shutter;
        float l=length(vel); vel*=min(1.,.085/max(l,1e-5)); vec4 s=vec4(0.); float j=hash(gl_FragCoord.xy);
        for(int i=0;i<${LOW ? 8 : 24};i++){ vec4 q=texture2D(t,v+vel*((float(i)+j)/${LOW ? '8.' : '24.'}-.5)); s+=vec4(min(q.rgb,vec3(12.)),1.)*smoothstep(.5,.95,q.a+.001); }
        vec3 bl=s.a>0.?s.rgb/s.a:c.rgb; gl_FragColor=vec4(min(mix(c.rgb,bl,k*smoothstep(.4,.95,c.a)),vec3(5.)),1.); }`);
    this.final = shader({ t: { value: null }, k: U.wGrade, sky: U.wSky, time: U.uT, res: { value: new THREE.Vector2() } }, /* glsl */`
      varying vec2 v; uniform sampler2D t; uniform float k,sky,time; uniform vec2 res;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
      vec3 mip(float l){ vec2 e=exp2(l)/res; vec3 s=vec3(0.); float n=0.; for(int x=-3;x<=3;x++) for(int y=-3;y<=3;y++){ float g=exp(-float(x*x+y*y)*.22); n+=g; s+=max(textureLod(t,v+vec2(x,y)*e*.62,l).rgb-vec3(1.0),0.)*g; } return s/n; }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec3 c=texture2D(t,v).rgb;
        vec3 plain=mix(c,1.-exp(-c*1.05),sky*.75);
        vec3 g=c+(mip(3.)*.25+mip(5.)*.35+mip(7.)*.40)*.55; g*=1.02;
        float l=dot(g,vec3(.2126,.7152,.0722)); g=mix(g*vec3(.88,.99,1.09),g*vec3(1.13,1.0,.84),smoothstep(.05,.95,l)); g=max(mix(vec3(l),g,1.16),0.);
        g=aces(g*.80); g=mix(g,g*g*(3.-2.*g),.55); vec2 q=v-.5; g*=1.-dot(q*vec2(1.1,.85),q*vec2(1.1,.85))*.85;
        c=mix(clamp(plain,0.,1.),g,k); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
        c+=(hash(gl_FragCoord.xy+fract(time)*91.)-.5)*(.004+.028*k); gl_FragColor=vec4(c,1.); }`);
  }
  size(w, h) { this.a.setSize(w, h); this.b.setSize(w, h); this.final.uniforms.res.value.set(w, h); }
  pass(mat, target) { quad.material = mat; this.r.setRenderTarget(target); this.r.render(scene, cam); }
  render(world, camera, prevVP) {
    this.r.setRenderTarget(this.a); this.r.clear(); this.r.render(world, camera);
    const vp = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), u = this.blur.uniforms;
    u.t.value = this.a.texture; u.d.value = this.a.depthTexture; u.inv.value.copy(vp).invert(); u.prev.value.copy(prevVP || vp);
    this.pass(this.blur, this.b); this.final.uniforms.t.value = this.b.texture; this.pass(this.final, null);
    return vp;
  }
}
