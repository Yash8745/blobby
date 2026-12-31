import * as THREE from './lib/three.module.js';
import { GLSL, LAKE, LOW, cx, height, lakeAt, rnd } from './world.js';
import { branchTexture, firGeometry, coneTree, merge } from './textures.js';
import { U, WORDS, patch, snow, ice, slime } from './materials.js';
import { Post } from './post.js';

const canvas = document.querySelector('canvas');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 9 / 16, 0.1, 1600), post = new Post(renderer);
const SUN = new THREE.Vector3(0.20, 0.215, -1).normalize(); U.uSun.value.copy(SUN);
export function lake(from, to) { LAKE.from = from; LAKE.to = to; U.uLake.value.set(from, to); }
lake(300, 430);

// light
const hemi = new THREE.HemisphereLight(0xffffff, 0xd6e6ee, 2.6), sun = new THREE.DirectionalLight(0xffffff, 1);
sun.castShadow = true; sun.shadow.mapSize.setScalar(LOW ? 1024 : 4096); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 42, bottom: -30, near: 5, far: 330 });
scene.add(hemi, sun, sun.target);

// sky, and the environment map made from it
const SKY = `varying vec3 d; void main(){ vec3 r=normalize(d); vec3 plain=mix(vec3(.72,.88,.94),vec3(.45,.70,.84),smoothstep(0.,.6,r.y)); gl_FragColor=vec4(mix(plain,skyCol(r),FORCE),1.); }`;
const skyMat = (force) => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
  vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: GLSL + SKY.replace('FORCE', force) });
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), skyMat('wSky')); sky.frustumCulled = false; scene.add(sky);
{ const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), skyMat('1.')); m.frustumCulled = false; s.add(m);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(49, 32).rotateX(-Math.PI / 2).translate(0, -3, 0), new THREE.MeshBasicMaterial({ color: 0x8c93ad })); s.add(floor);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(s, 0, 0.1, 100).texture; }

// ground, dense near the trail
const NX = LOW ? 80 : 190, NZ = LOW ? 150 : 330, ground = new THREE.Mesh(new THREE.PlaneGeometry(2, 1, NX, NZ).rotateX(-Math.PI / 2), snow());
{ const p = ground.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = p.getZ(i) + 0.5; p.setX(i, Math.sign(x) * (Math.abs(x) * 9 + Math.pow(Math.abs(x), 3) * 121)); p.setZ(i, 16 - Math.pow(1 - t, 1.7) * 300); } }
ground.frustumCulled = false; ground.receiveShadow = true; scene.add(ground);
const lakeMesh = new THREE.Mesh(new THREE.PlaneGeometry(260, 320).rotateX(-Math.PI / 2), ice()); lakeMesh.receiveShadow = true; scene.add(lakeMesh);

// mountains
{ const N = 220, g = new THREE.PlaneGeometry(1, 1, N, 26), p = g.attributes.position;
  const ridge = (x, o) => { let s = 0, a = 1, f = 0.006; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(Math.sin(x * f + i * 2.1) + 0.45 * Math.sin(x * f * 2.7 + i))); a *= 0.52; f *= 2.13; } return Math.max(0, s); };
  for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) + 0.5, x = u * 1500, k = Math.pow(v, 0.9);
    p.setXYZ(i, x + (1 - v) * 20 * Math.sin(i), -6 + k * (34 + 62 * ridge(x, 4)) * (0.8 + 0.2 * ridge(x * 1.7 + v * 90, 5)), -560 + v * -90 + 32 * ridge(x * 2 + v * 260, 4)); }
  g.computeVertexNormals();
  const m = patch(new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }), { fog: 0.00125, haze: '{ vec3 rd=normalize(vWp-cameraPosition); gl_FragColor.rgb=mix(fogCol(rd),gl_FragColor.rgb,smoothstep(14.,62.,vWp.y)); }',
    color: 'float n1=fbm(vLp.xy*vec2(.05,.03)+vLp.z*.02,6), n2=fbm(vLp.xy*vec2(.16,.07),5); float rk=smoothstep(.44,.56,n1*.6+n2*.4+(.35-vLp.y*.0022)); vec3 real=mix(vec3(.93,.95,1.),vec3(.17,.16,.21),rk); diffuseColor.rgb=mix(vec3(.90,.95,.97),real,wNoise);',
    normal: '{ float e=1.2; vec2 p=vLp.xy*vec2(.07,.05); float a=fbm(p,6),b=fbm(p+vec2(e*.07,0),6),d2=fbm(p+vec2(0,e*.05),6); normal=normalize(normal+wNormal*vec3(a-b,a-d2,0.)*5.); }' });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'mountains'; mesh.frustumCulled = false; scene.add(mesh); }

// forest
const TREES = LOW ? 260 : 1100, ROWS = LOW ? 38 : 70, bark = patch(new THREE.MeshStandardMaterial({ color: 0x5b3f2c, roughness: 1 }), {});
const needles = patch(new THREE.MeshStandardMaterial({ map: branchTexture(), alphaTest: 0.38, side: THREE.DoubleSide, roughness: 0.9 }), {
  color: 'diffuseColor.rgb*=.62+.45*vId; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.93,.98),smoothstep(.55,.8,fbm(vWp.xz*1.3+vWp.y,3))*.30);',
  ao: '{ float r=length(vLp.xz)/(2.95*(1.-(vLp.y-1.)/9.4)+.3); gAO=mix(.20,1.,smoothstep(.15,.95,r))*mix(.45,1.,smoothstep(0.,6.,vLp.y)); }',
  end: '{ vec3 V=normalize(cameraPosition-vWp); outgoingLight+=wSSS*diffuseColor.rgb*vec3(1.2,.7,.35)*pow(max(dot(-V,uSun),0.),6.)*.9*gAO; }' });
const inst = (g, m) => { const x = new THREE.InstancedMesh(g, m, TREES); x.frustumCulled = false; x.castShadow = true; x.receiveShadow = true; scene.add(x); return x; };
const trunkG = new THREE.CylinderGeometry(0.12, 0.3, 3, 7).translate(0, 1.0, 0);
const cones = inst(coneTree(), patch(new THREE.MeshStandardMaterial({ color: 0x2fa35c, roughness: 1, flatShading: true }), {})), firs = inst(firGeometry(LOW ? 7 : 10), needles), trunks = inst(trunkG, bark);
firs.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: needles.map, alphaTest: 0.38, side: THREE.DoubleSide });
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
let forestRow = null;
function forest(z) {
  const row = Math.floor(-z / 4); if (row === forestRow) return; forestRow = row; let n = 0;
  for (let i = row - 5; i < row + ROWS; i++) for (let k = 0; k < (LOW ? 8 : 18) && n < TREES; k++) {
    const side = k % 2 ? 1 : -1, far = Math.floor(k / 2), d = 8.2 + far * 5.2 + rnd(i, k) * 5, zz = -(i + rnd(k, i + 5)) * 4, x = cx(zz) + side * d;
    if (rnd(i * 3, k + 2) < 0.2 || (lakeAt(zz) > 0.02 && d < 60)) continue;
    const s = 0.75 + rnd(i, k + 40) * 0.85; P.set(x, height(x, zz) - 0.35, zz); Q.setFromAxisAngle(UP, rnd(k, i) * 6.28); S.set(s * (0.9 + 0.25 * rnd(i, k + 60)), s * (0.95 + 0.3 * rnd(k, i + 60)), s);
    M.compose(P, Q, S); for (const m of [cones, firs, trunks]) m.setMatrixAt(n, M); n++;
  }
  for (const m of [cones, firs, trunks]) { m.count = n; m.instanceMatrix.needsUpdate = true; }
}

// sled and Blobby
const rider = new THREE.Group(), body = new THREE.Group(); scene.add(rider); rider.add(body);
const solid = (color, rough, metal = 0) => patch(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), { mask: 0, fog: 0.001,
  color: color === 0xb8763a ? 'float gr=fbm(vec2(vLp.x*26.,vLp.z*1.6),4); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(.45,1.25,gr),wNoise);' : '',
  rough: `roughnessFactor=mix(.95,${rough.toFixed(2)},wNormal);`, ao: 'gAO=mix(.35,1.,smoothstep(.0,.5,vWp.y));' });
const add = (g, m, parent = rider) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; parent.add(x); return x; };
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
add(merge([-0.44, -0.15, 0.15, 0.44].map((x) => box(0.26, 0.06, 2.1, x, 0.40, 0)).concat([box(1.25, 0.07, 0.14, 0, 0.34, 0.7), box(1.25, 0.07, 0.14, 0, 0.34, -0.7)])), solid(0xb8763a, 0.55));
for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0, 0.06, 1.15], [0, 0.04, 0], [0, 0.05, -1.0], [0, 0.22, -1.42], [0, 0.52, -1.45], [0, 0.6, -1.2]].map(([, y, z]) => new THREE.Vector3(s * 0.5, y, z)));
  add(new THREE.TubeGeometry(c, 40, 0.045, 8), solid(0xd8322b, 0.22, 0.3)); for (const z of [-0.7, 0.7]) add(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 8).translate(s * 0.5, 0.2, z), solid(0xd8322b, 0.22, 0.3)); }
{ const g = new THREE.SphereGeometry(1, 120, 80), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y > 0 ? y * 0.94 : -Math.pow(-y, 0.8) * 0.42); const sag = y < 0.3 ? 1.06 : 1.06 - (y - 0.3) * 0.12; p.setX(i, p.getX(i) * sag); p.setZ(i, p.getZ(i) * sag); }
  g.computeVertexNormals(); add(g, slime(), body); }
const eyes = new THREE.Group(); body.add(eyes);
for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.30, 0.22, 0); add(new THREE.CapsuleGeometry(0.085, 0.20, 8, 20).scale(1, 1, 0.55), solid(0x05070c, 0.08), e);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); dot.position.set(0.03, 0.10, 0.05); e.add(dot); eyes.add(e); }
const smile = new THREE.Group(); body.add(smile); // closed, happy eyes: draw(..., { happy: 1 })
for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.036, 10, 28, Math.PI), new THREE.MeshBasicMaterial({ color: 0x0c1c2c })); a.position.x = s * 0.27; smile.add(a); }

// snow in the air and off the runners
const SPRAY = LOW ? 600 : 2600, FALL = LOW ? 400 : 1800, pg = new THREE.BufferGeometry(), pp = new Float32Array((SPRAY + FALL) * 3), ps = new Float32Array((SPRAY + FALL) * 2);
pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('look', new THREE.BufferAttribute(ps, 2));
const puffs = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, px: { value: 1920 } }, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  vertexShader: `${GLSL} attribute vec2 look; uniform float px; varying float a; varying vec3 w; void main(){ w=position; vec4 m=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(look.x*px/max(-m.z,.3),px*.06); a=look.y*wPart*smoothstep(.4,1.6,-m.z); }`,
  fragmentShader: `${GLSL} varying float a; varying vec3 w; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; vec3 rd=normalize(w-cameraPosition); float b=pow(max(dot(rd,uSun),0.),4.);
    vec3 c=mix(vec3(.93,.96,1.),mix(vec3(.62,.66,.82),vec3(2.2,1.45,.95),b),wSky); gl_FragColor=vec4(c,a*(1.-r)*(1.-r)); }` }));
puffs.frustumCulled = false; scene.add(puffs);

export const SPEED = 17;
const lane = (z) => cx(z) + 0.45 * Math.sin(z * 0.09);
function snowAir(t, z) {
  let n = 0; const put = (x, y, zz, size, a) => { pp[n * 3] = x; pp[n * 3 + 1] = y; pp[n * 3 + 2] = zz; ps[n * 2] = size; ps[n * 2 + 1] = a; n++; };
  for (let i = 0; i < SPRAY; i++) {
    const life = 0.35 + 0.6 * rnd(i, 1), cyc = (t + rnd(i, 2) * life) / life, age = (cyc - Math.floor(cyc)) * life, id = Math.floor(cyc), ez = -(-z - age * SPEED) , side = i % 2 ? 1 : -1;
    const vx = side * (0.8 + 3.4 * rnd(i, id + 3)), vy = 1.0 + 3.6 * rnd(i, id + 4) * rnd(id, i), vz = -SPEED * (0.55 + 0.35 * rnd(i, id + 5));
    const y = 0.08 + vy * age - 4.6 * age * age; const fine = rnd(i, 9) > 0.72;
    put(lane(ez) + side * 0.5 + vx * age, Math.max(0.03, y), ez + 0.9 + vz * age, fine ? 0.22 + age * 0.7 : 0.028 + 0.055 * rnd(i, 8), (fine ? 0.07 : 0.9) * (1 - age / life));
  }
  const c = camera.position, wrap = (v, w) => v - Math.floor(v / w) * w;
  for (let i = 0; i < FALL; i++) put(c.x - 14 + wrap(rnd(i, 21) * 28 + Math.sin(t + i) * 0.4 - c.x, 28), wrap(rnd(i, 22) * 11 - t * (0.8 + rnd(i, 24)), 11) - 0.2, c.z - 30 + wrap(rnd(i, 23) * 34 - c.z, 34), 0.03 + 0.035 * rnd(i, 25), 0.8);
  pg.attributes.position.needsUpdate = pg.attributes.look.needsUpdate = true;
}

const mirrorRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: LOW ? 0 : 2 }), mcam = camera.clone(); U.uMirror.value = mirrorRT.texture;
const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), look = new THREE.Vector3();
let prevVP = null;
export function resize(w, h) {
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w > h ? 48 : 58; camera.updateProjectionMatrix();
  post.size(w, h); mirrorRT.setSize(w >> (LOW ? 2 : 1), h >> (LOW ? 2 : 1)); puffs.material.uniforms.px.value = h; prevVP = null;
}
/* Draw the run at time t. words: {Noise: 0..1, ...}; view: {turn, near, high} for the camera; steer: metres off the line. */
export function draw(t, words, view = {}, steer = 0) {
  for (const w of WORDS) U['w' + w].value = words[w] || 0;
  const z = -t * SPEED, x = lane(z) + steer, on = (w) => U['w' + w].value, hop = Math.max(0, Math.sin(t * 2.1)) ** 6 * 0.16;
  U.uT.value = t; U.uSled.value.set(x, 0, z); U.uWobble.value = 0.5 + 0.5 * Math.sin(t * 2.1 + 0.6);
  const yaw = Math.atan2(lane(z - 1.5) - lane(z + 1.5), -3), bump = 0.03 * Math.sin(t * 19) + 0.02 * Math.sin(t * 31);
  rider.position.set(x, hop + bump * 0.6 + 0.13 * (1 - lakeAt(z)), z); rider.rotation.set(bump * 0.5, yaw + Math.PI, (lane(z - 5) - lane(z)) * -0.10);
  const sq = 1 + 0.07 * Math.sin(t * 4.2) - hop * 0.8 + bump; body.position.set(0, 0.82, 0.02); body.scale.set(0.80 / Math.sqrt(sq), 0.80 * sq, 0.80 / Math.sqrt(sq));
  const { turn = 0, near = 6.2, high = 2.35, mid = 0 } = view;
  const cz = z + Math.cos(turn) * near, cxx = x + (cx(cz) - x) * 0.25 * (1 - mid) + Math.sin(turn) * near; camera.position.set(cxx, high + 0.05 * Math.sin(t * 1.7) + (on('Blur') * 0.02 * Math.sin(t * 47)), cz);
  look.set(x + (cx(z - 14) - x) * 0.4 * (1 - mid), 1.35, z - 7 * Math.cos(turn)); camera.lookAt(look); camera.rotateZ((lane(z - 9) - lane(z)) * -0.018); camera.updateMatrixWorld();
  // his face looks at the camera; he has no back
  const toCam = Math.atan2(cxx - x, cz - z) - rider.rotation.y; eyes.rotation.y = toCam + 0.16 * Math.sin(t * 0.9); const blink = Math.sin(t * 1.9) > 0.985 ? 0.12 : 1;
  eyes.children.forEach((e) => { e.position.z = 1.05; e.rotation.x = -0.16; e.scale.set(1.12, 1.12 * blink, 1.9); e.position.x = Math.sign(e.position.x) * 0.27; });
  eyes.visible = !view.happy; smile.visible = !!view.happy; smile.rotation.y = eyes.rotation.y; smile.children.forEach((a) => { a.position.y = eyes.children[0].position.y - 0.05; a.position.z = 1.1; a.rotation.x = -0.16; });
  ground.position.set(cx(z - 30), 0, z); lakeMesh.position.set(cx(-(LAKE.from + LAKE.to) / 2), 0, -(LAKE.from + LAKE.to) / 2); scene.getObjectByName('mountains').position.set(cx(z) * 0.6, 0, z); sky.position.copy(camera.position);
  forest(z); firs.visible = on('Noise') > 0.5; cones.visible = !firs.visible;
  const s = on('Sky'); hemi.intensity = 2.55 * (1 - s) + 0.12 * s; scene.environmentIntensity = 0.80 * s; sun.color.setRGB(1, 1 - 0.36 * s, 1 - 0.62 * s); sun.intensity = 1.1 + 5.4 * s;
  sun.shadow.intensity = on('Shadow'); sun.target.position.set(x, 0, z - 26); sun.position.copy(sun.target.position).addScaledVector(SUN, 170); sun.target.updateMatrixWorld();
  puffs.visible = on('Part') > 0.01; if (puffs.visible) snowAir(t, z);
  const span = lakeMesh.position.z; lakeMesh.visible = Math.abs(z - 60 - span) < 330;
  if (lakeMesh.visible && on('Mirror') > 0.01) {
    mcam.copy(camera, false); mcam.position.set(camera.position.x, -camera.position.y, camera.position.z); mcam.up.set(0, 1, 0).applyQuaternion(camera.quaternion).reflect(UP).negate(); const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).reflect(UP);
    mcam.lookAt(f.add(mcam.position)); mcam.updateMatrixWorld(); mcam.projectionMatrix.copy(camera.projectionMatrix);
    U.uMirrorM.value.copy(BIAS).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse); lakeMesh.visible = false; U.uMirror.value = null;
    renderer.setRenderTarget(mirrorRT); renderer.clear(); renderer.render(scene, mcam); U.uMirror.value = mirrorRT.texture; lakeMesh.visible = true;
  }
  prevVP = post.render(scene, camera, prevVP);
}
export const cut = () => { prevVP = null; };
