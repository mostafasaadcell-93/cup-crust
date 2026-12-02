/* Cup & Crust — 3D stage. Each scene is one screen; its animation plays out when the scene arrives.
   I SIP: logo cup, crema, steam, checker table, croissant, beans
   II SLICE: pizza descends onto the set, steam, a slice lifts out with cheese
   III SOCIALIZE: dessert tray, chocolate & caramel drips, warm dust */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const H = document.documentElement;
const canvas = document.getElementById('stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const small = Math.min(screen.width, screen.height) < 820;
const LOW = (coarse && small) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (a, b, v) => clamp((v - a) / (b - a));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eout = t => 1 - Math.pow(1 - t, 3);
const eout5 = t => 1 - Math.pow(1 - t, 5);
const rnd = (a, b) => a + Math.random() * (b - a);
const mix3 = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));

const NOISE = `float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}`;

function main() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !LOW, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0, 0);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 80);
  const TAN = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  scene.add(new THREE.HemisphereLight(0xfff3df, 0x0c3c3a, 0.6));
  const key = new THREE.DirectionalLight(0xfff0d8, 2.0); key.position.set(3, 7, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xd3b17c, 1.0); rim.position.set(-5, 3, -4); scene.add(rim);

  const tl = new THREE.TextureLoader();
  const tex = u => { const t = tl.load(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); return t; };
  const gloss = o => LOW ? new THREE.MeshStandardMaterial({ color: o.color, roughness: o.roughness ?? .3, side: o.side ?? THREE.FrontSide })
    : new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: .12, ...o });

  const blobTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(.5, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const blob = (w, h, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: op })); m.rotation.x = -Math.PI / 2; return m; };

  // steam (shared by cup and pizza)
  const steamMats = [];
  function makeSteam(n, w, h, strength) {
    const G = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const m = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uT: { value: 0 }, uS: { value: i * 3.1 + .7 + Math.random() * 5 }, uA: { value: 0 }, uK: { value: strength } },
        vertexShader: `uniform float uT,uS;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;float k=uv.y;
          p.x+=sin(k*4.+uT*.9+uS)*.14*k+sin(k*9.-uT*1.4+uS*2.)*.04*k;p.z+=cos(k*3.+uT*.7+uS)*.08*k;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: `uniform float uT,uS,uA,uK;varying vec2 vUv;${NOISE}
          void main(){float n=fbm(vec2(vUv.x*2.2+uS,vUv.y*2.2-uT*.26));float n2=fbm(vec2(vUv.x*4.+uS*1.3,vUv.y*3.-uT*.4));
          float w=.45+.55*vUv.y;float edge=smoothstep(.5,.12,abs(vUv.x-.5)/w);
          float fade=smoothstep(0.,.18,vUv.y)*smoothstep(1.,.4,vUv.y);
          float a=smoothstep(.42,.8,n*.65+n2*.45)*edge*fade*uK*uA;gl_FragColor=vec4(vec3(1.,.97,.92),a);}`
      });
      const g = new THREE.PlaneGeometry(w, h, 1, 32); g.translate(0, h / 2, 0);
      const s = new THREE.Mesh(g, m); s.position.set((i - (n - 1) / 2) * w * .22, 0, (i - 1) * .05); s.renderOrder = 6;
      G.add(s); steamMats.push(m);
    }
    G.userData.mats = G.children.map(c => c.material);
    return G;
  }
  const camWorld = new THREE.Vector3(), tmpW = new THREE.Vector3();
  const billboard = G => { G.getWorldPosition(tmpW); G.rotation.y = Math.atan2(camWorld.x - tmpW.x, camWorld.z - tmpW.z); };

  /* =================================== I · SIP =================================== */
  const SIP = new THREE.Group(); scene.add(SIP);
  const CUP = new THREE.Group(); CUP.position.set(.55, 0, -.45); SIP.add(CUP);
  const cupIn = new THREE.Group(); cupIn.position.y = .045; CUP.add(cupIn);
  const ceramic = gloss({ color: 0xF4ECDD, roughness: .28, side: THREE.DoubleSide });
  const prof = [[0, 0], [.29, 0], [.325, .015], [.345, .05], [.40, .25], [.45, .5], [.49, .74], [.505, .79], [.497, .812], [.482, .805], [.47, .76], [.432, .5], [.385, .26], [.335, .11], [0, .1]].map(p => new THREE.Vector2(p[0], p[1]));
  cupIn.add(new THREE.Mesh(new THREE.LatheGeometry(prof, LOW ? 48 : 80), ceramic));
  const greenGloss = gloss({ color: 0x0e4440, roughness: .25 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.40 * 1.012, .345 * 1.012, .2, 80, 1, true), greenGloss); band.position.y = .15; cupIn.add(band);
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a46a, metalness: 1, roughness: .28 });
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(.5, .009, 8, 90), brass); rimRing.rotation.x = Math.PI / 2; rimRing.position.y = .806; cupIn.add(rimRing);
  const thL = .42 / .45;
  const decal = new THREE.Mesh(new THREE.CylinderGeometry(.487 * 1.016, .41 * 1.016, .42, 28, 1, true, -thL / 2, thL),
    new THREE.MeshStandardMaterial({ map: tex('assets/img/logo.webp'), transparent: true, roughness: .35, polygonOffset: true, polygonOffsetFactor: -2 }));
  decal.position.y = .51; cupIn.add(decal);
  const hL = Math.PI * 1.1;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.17, .042, 16, 40, hL), ceramic);
  handle.rotation.z = Math.PI - hL / 2; handle.position.set(-.47, .47, 0); cupIn.add(handle);
  const coffeeMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uT;varying vec2 vUv;${NOISE}
    void main(){vec2 c=vUv-.5;float r=length(c)*2.;float a=atan(c.y,c.x)+uT*.05;
      vec2 q=vec2(cos(a),sin(a))*r;
      float sw=fbm(q*2.4+vec2(fbm(q*3.+uT*.04),fbm(q*3.-uT*.03))*1.5);
      vec3 dark=vec3(.15,.08,.045),crema=vec3(.56,.35,.18),light=vec3(.8,.62,.42);
      vec3 col=mix(dark,crema,smoothstep(.36,.68,sw));col=mix(col,light,smoothstep(.6,.85,sw)*.45);
      col=mix(col,crema*.95,smoothstep(.8,.96,r)*.75);col*=1.-smoothstep(.95,1.,r)*.45;
      col+=vec3(1.,.95,.86)*pow(max(0.,1.-length(c-vec2(-.13,.15))*6.),2.5)*.35;
      gl_FragColor=vec4(col,1.);}`
  });
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(.468, 64), coffeeMat); coffee.rotation.x = -Math.PI / 2; coffee.position.y = .745; cupIn.add(coffee);
  CUP.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.42, 0], [.46, .01], [.72, .05], [.8, .1], [.79, .115], [.7, .075], [.47, .045], [.4, .04], [0, .04]].map(p => new THREE.Vector2(p[0], p[1])), LOW ? 48 : 80), ceramic));
  const saucerRim = new THREE.Mesh(new THREE.TorusGeometry(.795, .008, 8, 90), brass); saucerRim.rotation.x = Math.PI / 2; saucerRim.position.y = .108; CUP.add(saucerRim);
  const cupSteam = makeSteam(LOW ? 2 : 3, .55, 1.5, .5); cupSteam.position.y = .8; CUP.add(cupSteam);
  // the table: their diamond checker, rising in a calm wave
  const BOARD = new THREE.Group(); BOARD.rotation.y = Math.PI / 4; SIP.add(BOARD);
  const N = 8, TS = .46;
  const tileGeo = new THREE.BoxGeometry(TS * .99, .07, TS * .99);
  const tilesC = new THREE.InstancedMesh(tileGeo, new THREE.MeshStandardMaterial({ color: 0xE9DCC3, roughness: .5 }), N * N / 2);
  const tilesG = new THREE.InstancedMesh(tileGeo, new THREE.MeshStandardMaterial({ color: 0x1d5a52, roughness: .45 }), N * N / 2);
  BOARD.add(tilesC, tilesG);
  const tiles = []; let ic = 0, ig = 0;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const x = (c - (N - 1) / 2) * TS, z = (r - (N - 1) / 2) * TS, cream = (r + c) % 2 === 0;
    tiles.push({ x, z, m: cream ? tilesC : tilesG, i: cream ? ic++ : ig++, d: Math.hypot(x, z) / (N * TS * .72) });
  }
  const dummy = new THREE.Object3D();
  let lastBoard = -1;
  function updTiles(p) {
    if (Math.abs(p - lastBoard) < .0005) return; lastBoard = p;
    for (const t of tiles) {
      const q = clamp(p * 1.7 - t.d * .7);
      const e = eout5(q);
      dummy.position.set(t.x, -.035 - (1 - e) * .5, t.z);
      dummy.rotation.set(0, 0, 0);
      const sc = q <= 0 ? 1e-4 : .7 + .3 * e;
      dummy.scale.set(sc, 1, sc); dummy.updateMatrix(); t.m.setMatrixAt(t.i, dummy.matrix);
    }
    tilesC.instanceMatrix.needsUpdate = tilesG.instanceMatrix.needsUpdate = true;
  }
  const cupShadow = blob(2.1, 2.1, 0); cupShadow.position.set(CUP.position.x + .08, .003, CUP.position.z + .1); SIP.add(cupShadow);
  const crW = 1.75, crH = crW * 626 / 797;
  const cro = new THREE.Mesh(new THREE.PlaneGeometry(crW, crH), new THREE.MeshBasicMaterial({ map: tex('assets/img/croissant.webp'), transparent: true, toneMapped: false, depthWrite: false, opacity: 0 }));
  cro.renderOrder = 3; SIP.add(cro);
  const croSh = blob(crW * 1.05, crH * .95, 0); croSh.renderOrder = 2; SIP.add(croSh);
  const bg = new THREE.SphereGeometry(1, 20, 14);
  { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); let y = p.getY(i); if (y > 0) y *= 1 - .62 * Math.exp(-(x * x) / .025); p.setY(i, y); } bg.computeVertexNormals(); bg.scale(.075, .05, .105); }
  const NB = LOW ? 8 : 12;
  const beans = new THREE.InstancedMesh(bg, gloss({ color: 0x35200f, roughness: .4 }), NB); SIP.add(beans);
  const beanS = [];
  for (let i = 0; i < NB; i++) {
    let x, z; do { const a = rnd(0, Math.PI * 2), r = rnd(.9, 2.0); x = Math.cos(a) * r; z = Math.sin(a) * r; } while (Math.hypot(x - CUP.position.x, z - CUP.position.z) < .95 || Math.hypot(x + .75, z - .55) < .75);
    beanS.push({ x0: x, z0: z, p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), rest: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd(0, 6.3), 0)), delay: rnd(0, .5), on: false });
  }
  let beansDropped = false, dropT = 0;
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  function resetBeans() { for (const b of beanS) { b.p.set(b.x0, 2.6 + rnd(0, .8), b.z0); b.v.set(0, 0, 0); b.q.setFromEuler(_e.set(rnd(0, 6), rnd(0, 6), rnd(0, 6))); b.w.set(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)); b.on = false; } }
  function updBeans(dt) {
    for (let i = 0; i < NB; i++) {
      const b = beanS[i];
      if (!beansDropped) dummy.scale.setScalar(1e-4);
      else {
        if (time - dropT > b.delay) {
          b.v.y -= 9.8 * dt; b.p.addScaledVector(b.v, dt);
          if (b.p.y < .05) { b.p.y = .05; if (b.v.y < -.9) { b.v.y = -b.v.y * .18; b.w.multiplyScalar(.4); } else { b.v.set(0, 0, 0); b.on = true; } }
          if (b.on) b.q.slerp(b.rest, 1 - Math.exp(-dt * 8));
          else { _q.setFromEuler(_e.set(b.w.x * dt, b.w.y * dt, b.w.z * dt)); b.q.multiply(_q); }
        }
        dummy.scale.setScalar(1);
      }
      dummy.position.copy(b.p); dummy.quaternion.copy(b.q); dummy.updateMatrix(); beans.setMatrixAt(i, dummy.matrix);
    }
    beans.instanceMatrix.needsUpdate = true;
  }
  resetBeans();

  /* =================================== II · SLICE =================================== */
  const SL = new THREE.Group(); SL.position.y = -16; scene.add(SL);
  const slLight = new THREE.PointLight(0xffd6a0, 9, 9); slLight.position.set(1.6, 2.6, 2.2); SL.add(slLight);
  const PZ = new THREE.Group(); SL.add(PZ);
  const PZR = new THREE.Group(); PZ.add(PZR);
  const Rb = .82, pizzaTex = tex('assets/img/pizza.webp');
  const wood = new THREE.MeshStandardMaterial({ color: 0x6e4224, roughness: .55 });
  const boardBody = new THREE.Mesh(new THREE.CylinderGeometry(Rb * .985, Rb * .95, .12, 72), wood); boardBody.rotation.x = Math.PI / 2; boardBody.position.z = -.06; PZR.add(boardBody);
  const A0 = -1.62, A1 = -.82, PR = .43;
  const uCut = { value: 0 };
  const topMat = new THREE.MeshStandardMaterial({ map: pizzaTex, roughness: .6, transparent: true });
  topMat.onBeforeCompile = sh => {
    sh.uniforms.uCut = uCut;
    sh.fragmentShader = 'uniform float uCut;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 c=vMapUv-.5; float r=length(c); float a=atan(c.y,c.x);
        float rel=mod(a-(${A0.toFixed(3)}),6.2831853); float w=${(A1 - A0).toFixed(3)};
        float inside=step(rel,w)*step(r,${PR.toFixed(3)});
        float ed=min(r*min(rel,w-rel),${PR.toFixed(3)}-r);
        vec3 hole=vec3(.035,.015,.006)*(.7+.6*fract(sin(dot(floor(vMapUv*160.),vec2(12.9,78.2)))*43758.5));
        hole=mix(vec3(.42,.09,.02),hole,smoothstep(0.,.018,ed));
        diffuseColor.rgb=mix(diffuseColor.rgb,hole,uCut*inside); }`);
  };
  const top = new THREE.Mesh(new THREE.CircleGeometry(Rb, 96), topMat); top.position.z = .001; PZR.add(top);
  const Rp = PR * 2 * Rb;
  const UVG = {
    generateTopUV: (g, v, a, b, c) => [a, b, c].map(i => new THREE.Vector2(v[i * 3] / (2 * Rb) + .5, v[i * 3 + 1] / (2 * Rb) + .5)),
    generateSideWallUV: () => [new THREE.Vector2(0, 0), new THREE.Vector2(1, 0), new THREE.Vector2(1, 1), new THREE.Vector2(0, 1)]
  };
  const wedge = new THREE.Shape(); wedge.moveTo(0, 0); wedge.absarc(0, 0, Rp, A0, A1, false); wedge.lineTo(0, 0);
  const sg = new THREE.ExtrudeGeometry(wedge, { depth: .07, bevelEnabled: false, curveSegments: 24, UVGenerator: UVG }); sg.translate(0, 0, -.066);
  const slice = new THREE.Mesh(sg, [new THREE.MeshStandardMaterial({ map: pizzaTex, roughness: .6 }), new THREE.MeshStandardMaterial({ color: 0xDDA862, roughness: .7 })]);
  PZR.add(slice);
  const AC = (A0 + A1) / 2, pullDir = new THREE.Vector3(Math.cos(AC), Math.sin(AC), 0);
  const pzShadow = blob(2.6, 2.6, 0); pzShadow.position.y = -.07; SL.add(pzShadow);
  const pzSteam = makeSteam(LOW ? 2 : 3, .7, 1.6, .38); pzSteam.position.set(0, .05, 0); SL.add(pzSteam);
  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xF2D58E, roughness: .45, emissive: 0x2e2208 });
  const strings = [];
  for (const A of [A0, A1]) for (const f of [.22, .42, .62, .82]) {
    const side = A === A0 ? -1 : 1;
    const h = new THREE.Vector3(Math.cos(A + side * .04) * Rp * f, Math.sin(A + side * .04) * Rp * f, .005);
    const p = new THREE.Vector3(Math.cos(A - side * .05) * Rp * f, Math.sin(A - side * .05) * Rp * f, -.01);
    const m = new THREE.Mesh(new THREE.BufferGeometry(), cheeseMat); m.visible = false; scene.add(m);
    strings.push({ h, p, m, snap: rnd(.5, 1.0), r0: rnd(.018, .03) });
  }
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _v = new THREE.Vector3();
  let lastPull = -1;
  function updStrings(pull) {
    if (Math.abs(pull - lastPull) < .0004) return; lastPull = pull;
    for (const s of strings) {
      if (pull < .004) { s.m.visible = false; continue; }
      _a.copy(s.h); PZR.localToWorld(_a);
      _b.copy(s.p).add(slice.position); PZR.localToWorld(_b);
      const d = _a.distanceTo(_b);
      if (d > s.snap) { s.m.visible = false; continue; }
      const k = d / s.snap, r = s.r0 * (1 - .8 * k) + .002, sag = d * .2 * (.5 + k);
      const pts = [];
      for (let j = 0; j <= 8; j++) { const t = j / 8; _v.lerpVectors(_a, _b, t); _v.y -= sag * Math.sin(Math.PI * t); pts.push(_v.clone()); }
      s.m.geometry.dispose();
      s.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, LOW ? 5 : 7, false);
      s.m.visible = true;
    }
  }

  /* =================================== III · SOCIALIZE =================================== */
  const SO = new THREE.Group(); SO.position.y = -32; scene.add(SO);
  const TW = 3.7, TH = TW * 776 / 1200;
  const tray = new THREE.Mesh(new THREE.PlaneGeometry(TW, TH), new THREE.MeshBasicMaterial({ map: tex('assets/img/tray.webp'), transparent: true, toneMapped: false, depthWrite: false }));
  tray.position.set(0, -.35, 0); SO.add(tray);
  const warm = new THREE.PointLight(0xffc070, 7, 9); warm.position.set(.5, 2.2, 2.4); SO.add(warm);
  const choc = gloss({ color: 0x2a1208, roughness: .16 }), caramel = gloss({ color: 0x9c531c, roughness: .2 });
  const ND = LOW ? 4 : 5;
  const streamGeo = new THREE.CylinderGeometry(1, .62, 1, 14, 1, true); streamGeo.translate(0, -.5, 0);
  const ballGeo = new THREE.SphereGeometry(1, 18, 14);
  const drips = [];
  for (let i = 0; i < ND; i++) {
    const mat = i % 2 ? caramel : choc;
    const x = lerp(-1.25, 1.25, (i + .5) / ND) + rnd(-.12, .12);
    const d = { x, r: rnd(.016, .026), top: 3.6, end: rnd(.35, 1.0), z: rnd(.25, .45), seed: rnd(0, 10), per: rnd(1.8, 2.6),
      stream: new THREE.Mesh(streamGeo, mat), bulb: new THREE.Mesh(ballGeo, mat), drop: new THREE.Mesh(ballGeo, mat) };
    d.stream.position.set(x, d.top, d.z); d.bulb.position.set(x, d.top, d.z); d.drop.position.set(x, 0, d.z);
    SO.add(d.stream, d.bulb, d.drop); drips.push(d);
  }
  const NP = LOW ? 70 : 160;
  const pPos = new Float32Array(NP * 3), pSpd = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { pPos[i * 3] = rnd(-3.4, 3.4); pPos[i * 3 + 1] = rnd(-1.9, 2.9); pPos[i * 3 + 2] = rnd(-1.6, 1.8); pSpd[i] = rnd(.05, .18); }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,230,170,1)'); gr.addColorStop(.35, 'rgba(255,200,110,.5)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .06, map: sprite, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd28a, opacity: .8 }));
  SO.add(dust);

  /* =================================== camera poses =================================== */
  const P = (t, d, base, fit, lx = 1, ly = 0) => ({ t: new THREE.Vector3(...t), d: new THREE.Vector3(...d).normalize(), base, fit, lx, ly });
  const POSE = {
    hero: P([CUP.position.x, .42, CUP.position.z], [0, .28, 1], 4.4, 2.5, 1, -.2),
    sipA: P([-.45, 0, .1], [.25, 1.25, 1], 8.6, 4.6, 1, .19),
    sipB: P([-.45, 0, .1], [.05, 1.55, 1], 8.0, 4.4, 1, .19),
    slA: P([0, .05, .2], [-.35, 1.35, 1], 5.4, 3.0, 1, .2),
    slB: P([0, .05, .25], [.2, 1.05, 1], 4.9, 2.9, 1, .2),
    soA: P([0, .55, 0], [0, .12, 1], 6.8, 4.2, .9, .16),
    soB: P([0, .45, 0], [.22, .2, 1], 5.8, 4.0, .9, .16)
  };
  const tmpPose = () => ({ t: new THREE.Vector3(), d: new THREE.Vector3(), base: 0, fit: 0, lx: 0, ly: 0 });
  const blend = (o, a, b, t, ya = 0, yb = 0) => {
    o.t.lerpVectors(a.t, b.t, t); o.t.y += lerp(ya, yb, t);
    o.d.lerpVectors(a.d, b.d, t).normalize();
    o.base = lerp(a.base, b.base, t); o.fit = lerp(a.fit, b.fit, t); o.lx = lerp(a.lx, b.lx, t); o.ly = lerp(a.ly, b.ly, t);
    return o;
  };
  const pSip = tmpPose(), pSl = tmpPose(), pSo = tmpPose(), pCam = tmpPose(), pTmp = tmpPose();

  /* =================================== layout =================================== */
  const M = {};
  const sec = ['sip', 'slice', 'social'].map(id => document.getElementById(id));
  function measure() {
    M.vh = innerHeight;
    M.sipT = sec[0].offsetTop; M.slT = sec[1].offsetTop; M.soT = sec[2].offsetTop;
    M.end = sec[2].offsetTop + sec[2].offsetHeight;
  }
  let W = 0, Hh = 0;
  function resize() {
    const w = innerWidth, h = innerHeight;
    if (w === W && coarse && Math.abs(h - Hh) < 160) { measure(); return; }
    W = w; Hh = h;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    measure();
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('load', measure);
  document.fonts && document.fonts.ready.then(measure);
  new ResizeObserver(measure).observe(document.body);

  let mx = 0, my = 0, mxT = 0, myT = 0;
  if (!coarse) addEventListener('pointermove', e => { mxT = e.clientX / innerWidth * 2 - 1; myT = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const C_SIP = [12, 60, 58], C_SL = [26, 21, 17], C_SO = [10, 30, 28];
  const bgEl = document.getElementById('bg'), glowEl = document.getElementById('glow');
  let lastBg = '';

  // scene playheads: each plays forward on arrival, rewinds when you go back above it
  const play = { sip: 0, sl: 0, so: 0 };
  const DUR = { sip: 3.2, sl: 3.6, so: 3.4 };
  const step = (k, on, dt) => { play[k] = clamp(play[k] + (on ? dt / DUR[k] : -dt * 1.5 / DUR[k])); return play[k]; };

  /* =================================== loop =================================== */
  let time = 0, last = performance.now(), sy = scrollY, hidden = false;
  const right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  renderer.compile(scene, cam);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
    sy += (scrollY - sy) * (1 - Math.exp(-dt * (reduce ? 40 : 6)));
    if (Math.abs(scrollY - sy) < .5) sy = scrollY;
    const vh = M.vh;

    const ps = eio(step('sip', sy >= M.sipT - vh * .45, dt));
    const pl = step('sl', sy >= M.slT - vh * .4, dt);
    const po = step('so', sy >= M.soT - vh * .4, dt);

    if (sy >= M.end - 2) { if (!hidden) { canvas.style.visibility = 'hidden'; hidden = true; } return; }
    if (hidden) { canvas.style.visibility = 'visible'; hidden = false; }

    // scroll-driven moves between scenes (one screen each)
    const E0 = eio(range(0, M.sipT, sy));
    const E1 = eio(range(M.slT - vh, M.slT, sy));
    const E2 = eio(range(M.soT - vh, M.soT, sy));

    const col = E2 > 0 ? mix3(C_SL, C_SO, E2) : mix3(C_SIP, C_SL, E1);
    const bgc = `rgb(${col})`;
    if (bgc !== lastBg) { bgEl.style.background = bgc; lastBg = bgc; }
    glowEl.style.opacity = (E2 * (1 - range(M.end - vh * 1.2, M.end, sy))).toFixed(3);

    SIP.visible = E1 < 1; SL.visible = E1 > 0 && E2 < 1; SO.visible = E2 > 0;
    cam.getWorldPosition(camWorld);
    steamMats.forEach(m => m.uniforms.uT.value = time);

    /* ---- I · SIP ---- */
    if (SIP.visible) {
      updTiles(ps);
      const settle = Math.max(E0, ps);
      CUP.position.y = (1 - settle) * .22 + Math.sin(time * 1.1) * .03 * (1 - settle);
      cupIn.rotation.y = Math.sin(time * .35) * .25 * (1 - settle * .8) - .25 * settle;
      coffeeMat.uniforms.uT.value = time;
      cupSteam.userData.mats.forEach(m => m.uniforms.uA.value = 1 - E1);
      billboard(cupSteam);
      cupShadow.material.opacity = ps * .55;
      const k = eout5(range(.25, .85, ps));
      cro.visible = croSh.visible = k > 0;
      cro.material.opacity = clamp(k * 2.5);
      cro.position.set(lerp(-2.6, -.78, k), .02, lerp(1.2, .58, k));
      cro.rotation.set(-Math.PI / 2, 0, lerp(-.5, .38, k));
      croSh.position.set(cro.position.x + .07, .004, cro.position.z + .09); croSh.rotation.z = cro.rotation.z;
      croSh.material.opacity = k * .5;
      if (ps > .55 && !beansDropped) { beansDropped = true; dropT = time; resetBeans(); }
      if (ps < .1 && beansDropped) beansDropped = false;
      updBeans(dt);
    }
    blend(pTmp, POSE.sipA, POSE.sipB, ps);
    blend(pSip, POSE.hero, pTmp, E0);
    pSip.t.y -= E1 * 1.2;

    /* ---- II · SLICE ---- */
    const land = eout5(range(0, .5, pl));
    const pull = eio(range(.52, .95, pl));
    if (SL.visible) {
      PZ.position.set(0, (1 - land) * 2.6 + Math.sin(time * 1.1) * .01 * land, 0);
      PZ.rotation.set(-Math.PI / 2 + (1 - land) * .45, 0, (1 - land) * .2);
      PZR.rotation.z = (1 - land) * 2.4;
      slice.position.copy(pullDir).multiplyScalar(pull * .8); slice.position.z += pull * .5 + (pull > 0 ? .004 : 0);
      uCut.value = pull > .002 ? 1 : 0;
      pzShadow.material.opacity = land * .55;
      pzShadow.scale.setScalar(1.25 - land * .25);
      pzSteam.userData.mats.forEach(m => m.uniforms.uA.value = range(.35, .8, pl) * (1 - E2));
      billboard(pzSteam);
      SL.updateMatrixWorld(true);
      updStrings(pull);
    } else if (strings[0].m.visible) { lastPull = -1; updStrings(0); }
    blend(pSl, POSE.slA, POSE.slB, eio(pl), -16, -16);

    /* ---- III · SOCIALIZE ---- */
    if (SO.visible) {
      tray.rotation.set(-.12 - po * .1, Math.sin(time * .3) * .03, 0);
      tray.position.y = -.5 + eout5(range(0, .4, po)) * .15 + Math.sin(time * .7) * .02;
      for (let i = 0; i < ND; i++) {
        const d = drips[i];
        const g = eout(range(.08 + i * .05, .6 + i * .05, po));
        const len = Math.max(.001, (d.top - d.end) * g);
        const wob = 1 + Math.sin(time * 2.4 + d.seed) * .05;
        d.stream.scale.set(d.r * wob, len, d.r * wob);
        const by = d.top - len;
        d.bulb.position.y = by; d.bulb.scale.set(d.r * 1.25 * wob, d.r * (1.9 + Math.sin(time * 1.6 + d.seed) * .12), d.r * 1.5 * wob);
        d.bulb.visible = d.stream.visible = g > .002;
        if (g > .98) {
          const tf = ((time + d.seed) % d.per);
          if (tf < .45) { d.drop.visible = true; d.drop.position.y = by - d.r * 1.4 - tf * .08; d.drop.scale.setScalar(d.r * (.35 + tf * 1.9)); }
          else { const ft = tf - .45; const y = by - d.r * 1.4 - .035 - 4.9 * ft * ft; d.drop.position.y = y; d.drop.scale.set(d.r * 1.1, d.r * 1.45, d.r * 1.1); d.drop.visible = y > -.15; }
        } else d.drop.visible = false;
      }
      const pp = pGeo.attributes.position.array;
      for (let i = 0; i < NP; i++) { pp[i * 3 + 1] += pSpd[i] * dt; pp[i * 3] += Math.sin(time * .5 + i) * .0009; if (pp[i * 3 + 1] > 2.9) pp[i * 3 + 1] = -1.9; }
      pGeo.attributes.position.needsUpdate = true;
      dust.material.opacity = .8 * E2;
    }
    blend(pSo, POSE.soA, POSE.soB, eio(po), -32, -32);

    /* ---- camera ---- */
    if (E2 > 0) blend(pCam, pSl, pSo, E2); else if (E1 > 0) blend(pCam, pSip, pSl, E1); else blend(pCam, pSip, pSip, 0);
    const aspect = cam.aspect;
    const dist = Math.max(pCam.base, pCam.fit / (2 * TAN * aspect));
    mx += (mxT - mx) * (1 - Math.exp(-dt * 2.5)); my += (myT - my) * (1 - Math.exp(-dt * 2.5));
    cam.position.copy(pCam.t).addScaledVector(pCam.d, dist);
    right.crossVectors(up, pCam.d).normalize();
    cam.position.addScaledVector(right, mx * .14 * dist / 6).addScaledVector(up, -my * .09 * dist / 6);
    cam.lookAt(pCam.t);
    const shiftX = aspect > 1 ? -.2 * clamp((aspect - 1) / .5) * pCam.lx : 0;
    const shiftY = aspect < 1 ? pCam.ly * clamp((1 - aspect) / .4) : 0;
    if (shiftX || shiftY) cam.setViewOffset(W, Hh, shiftX * W, shiftY * Hh, W, Hh); else cam.clearViewOffset();

    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  window.CCStage = { LOW, renderer, play };
}

try { main(); } catch (e) { console.warn('3D off:', e); H.classList.add('no3d'); }
