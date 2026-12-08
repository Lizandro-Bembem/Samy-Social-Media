// Estúdio 3D: visualizador Three.js com rotação 360°, zoom, toque, sombras e troca de artes.
// Carregado sob demanda (import dinâmico) só quando a seção se aproxima da tela.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { artCanvas, brandCanvas } from './arts.js';

const V = (x, y) => new THREE.Vector2(x, y);

// ---------- Modelos procedurais (substituídos por GLB quando configurado) ----------
const BUILDERS = {
  shirt() {
    const fabric = new THREE.MeshStandardMaterial({ color: 0xf3eee6, roughness: 0.95, side: THREE.DoubleSide });
    const side = new THREE.SplineCurve([V(0.95, -1.22), V(0.97, -0.4), V(0.99, 0.45), V(0.93, 0.95), V(0.7, 1.17), V(0.4, 1.27)]).getPoints(60);
    const torso = new THREE.Group();
    torso.scale.z = 0.55; // achata o corpo para a silhueta de camisa
    torso.add(new THREE.Mesh(new THREE.LatheGeometry([V(0, -1.22), ...side, V(0.37, 1.2), V(0, 1.05)], 96), fabric));
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.05, 16, 64), fabric);
    collar.rotation.x = Math.PI / 2; collar.position.y = 1.25;
    torso.add(collar);

    // Estampas: faixas do próprio torno, um pouco por fora do tecido (frente e costas).
    const band = side.filter(p => p.y > -0.72 && p.y < 0.72).map(p => V(p.x * 1.006, p.y));
    const prints = [0, Math.PI].map(center => {
      const mat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
      torso.add(new THREE.Mesh(new THREE.LatheGeometry(band, 48, center - 0.78, 1.56), mat));
      return { mat };
    });

    const g = new THREE.Group();
    g.add(torso);
    for (const s of [1, -1]) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.78, 40, 1, true), fabric);
      sleeve.rotation.z = -s * 2.18;
      sleeve.position.set(s * 1.07, 0.66, 0);
      sleeve.scale.z = 0.7;
      g.add(sleeve);
    }
    return { object: g, prints };
  },

  mug() {
    const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1 });
    const profile = [V(0, -0.7), V(0.58, -0.7), V(0.62, -0.66), V(0.62, 0.66), V(0.6, 0.7), V(0.565, 0.7), V(0.56, -0.6), V(0, -0.6)];
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 96), ceramic));
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.07, 20, 48, Math.PI), ceramic);
    handle.rotation.z = -Math.PI / 2; handle.position.x = 0.6; handle.scale.y = 1.15;
    g.add(handle);
    const mat = new THREE.MeshPhysicalMaterial({ transparent: true, roughness: 0.2, clearcoat: 1, polygonOffset: true, polygonOffsetFactor: -2 });
    g.add(new THREE.Mesh(new THREE.LatheGeometry([V(0.623, -0.52), V(0.623, 0.52)], 64, -1.2, 2.4), mat));
    return { object: g, prints: [{ mat, w: 1536, h: 1024 }] };
  },

  box() {
    const plain = new THREE.MeshStandardMaterial({ color: 0x1a1424, roughness: 0.6 });
    const sideMat = new THREE.MeshStandardMaterial({ roughness: 0.55 });
    const front = new THREE.MeshStandardMaterial({ roughness: 0.5 });
    const back = new THREE.MeshStandardMaterial({ roughness: 0.5 });
    brandCanvas(512, 1280).then(c => { sideMat.map = tex(c); sideMat.needsUpdate = true; });
    // ordem: +x, -x, +y, -y, +z (frente), -z (costas)
    const object = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.56), [sideMat, sideMat, plain, plain, front, back]);
    const size = { w: 778, h: 1000, bg: true };
    return { object, prints: [{ mat: front, ...size }, { mat: back, ...size }] };
  },

  card() {
    const edge = new THREE.MeshStandardMaterial({ color: 0xf6f1ea, roughness: 0.7 });
    const front = new THREE.MeshStandardMaterial({ roughness: 0.45 });
    const back = new THREE.MeshStandardMaterial({ roughness: 0.6 });
    brandCanvas(1050, 600).then(c => { back.map = tex(c); back.needsUpdate = true; });
    const object = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1, 0.025), [edge, edge, edge, edge, front, back]);
    return { object, prints: [{ mat: front, w: 1050, h: 600, bg: true }] };
  },
};

let anisotropy = 1;
function tex(canvas, flipY = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.flipY = flipY;
  return t;
}

async function loadGLB(m) {
  const gltf = await new GLTFLoader().loadAsync(m.glb);
  const prints = [];
  gltf.scene.traverse(o => {
    if (o.isMesh && /estampa|print/i.test(o.material?.name || '')) prints.push({ mat: o.material, flipY: false });
  });
  return { object: gltf.scene, prints };
}

// ---------- Visualizador ----------
export async function initStudio(el, model, art) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.className = 'viewer-canvas';
  renderer.domElement.setAttribute('aria-label', 'Modelo 3D interativo: arraste para girar, use a roda do mouse ou dois dedos para aproximar');
  el.prepend(renderer.domElement);
  anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  scene.add(new THREE.HemisphereLight(0xfff4ee, 0x1a0f24, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 });
  key.shadow.bias = -0.0005;
  const rim = new THREE.DirectionalLight(0xff4d9d, 1.6); rim.position.set(-4, 2, -3);
  const fill = new THREE.DirectionalLight(0x8b5cf6, 0.9); fill.position.set(-3, 1, 4);
  scene.add(key, rim, fill);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.4 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, autoRotate: true, autoRotateSpeed: 1.4, rotateSpeed: 0.8, zoomSpeed: 0.8 });

  const HOME = { theta: 0.5, phi: 1.38 };
  let fitRadius = 5, tween = null;

  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    tween = null;
    el.classList.add('touched');
  });

  function fit() {
    const w = el.clientWidth, h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfV = THREE.MathUtils.degToRad(camera.fov / 2);
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect);
    fitRadius = 1.45 / Math.sin(Math.min(halfV, halfH)); // 1.45 ≈ raio da esfera do modelo normalizado
    controls.minDistance = fitRadius * 0.35;
    controls.maxDistance = fitRadius * 1.6;
  }

  function goTo(theta, phi = HOME.phi, radius = fitRadius) {
    controls.autoRotate = false;
    tween = { theta, phi, radius: THREE.MathUtils.clamp(radius, controls.minDistance, controls.maxDistance) };
  }

  const sph = new THREE.Spherical();
  function step() {
    if (tween) {
      sph.setFromVector3(camera.position);
      const d = Math.atan2(Math.sin(tween.theta - sph.theta), Math.cos(tween.theta - sph.theta));
      sph.theta += d * 0.12;
      sph.phi += (tween.phi - sph.phi) * 0.12;
      sph.radius += (tween.radius - sph.radius) * 0.12;
      camera.position.setFromSpherical(sph);
      if (Math.abs(d) < 1e-3 && Math.abs(tween.radius - sph.radius) < 1e-2 && Math.abs(tween.phi - sph.phi) < 1e-3) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
  }

  // Só renderiza quando o visualizador está visível (economiza bateria e GPU).
  let visible = false, raf = 0;
  const loop = () => { raf = visible ? requestAnimationFrame(loop) : 0; if (visible) step(); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); });
  io.observe(el);
  const ro = new ResizeObserver(fit);
  ro.observe(el);
  fit();

  // ---------- Modelos e artes ----------
  const cache = new Map(), all = [];
  let current = null, currentArt = art, token = 0;

  async function build(m) {
    let built;
    try {
      built = m.glb ? await loadGLB(m) : BUILDERS[m.type]();
    } catch (err) {
      console.warn('Falha ao carregar', m.glb, '— usando modelo embutido.', err);
      built = BUILDERS[m.type]();
    }
    built.object.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // Normaliza tamanho e centro para qualquer modelo (inclusive GLB de terceiros).
    const box = new THREE.Box3().setFromObject(built.object);
    const size = box.getSize(new THREE.Vector3());
    const pivot = new THREE.Group();
    pivot.add(built.object);
    built.object.position.sub(box.getCenter(new THREE.Vector3()));
    pivot.scale.setScalar(2.5 / Math.max(size.x, size.y, size.z));
    built.pivot = pivot;
    built.floor = -(size.y * pivot.scale.y) / 2 - 0.002;
    all.push(built);
    return built;
  }

  async function applyArt(built, a) {
    built.artId = a.id;
    await Promise.all(built.prints.map(async p => {
      const t = tex(await artCanvas(a, p), p.flipY ?? true);
      if (built.artId !== a.id) return t.dispose(); // outra arte foi escolhida no meio do caminho
      p.mat.map?.dispose();
      p.mat.map = t;
      p.mat.needsUpdate = true;
    }));
  }

  async function setModel(m) {
    const my = ++token;
    el.classList.add('loading');
    if (!cache.has(m.id)) cache.set(m.id, build(m));
    const built = await cache.get(m.id);
    if (my !== token) return;
    if (current) scene.remove(current.pivot);
    current = built;
    scene.add(built.pivot);
    ground.position.y = built.floor;
    if (built.artId !== currentArt.id) await applyArt(built, currentArt);
    camera.position.setFromSpherical(new THREE.Spherical(fitRadius, HOME.phi, HOME.theta));
    controls.autoRotate = !el.classList.contains('touched');
    el.classList.remove('loading');
  }

  await setModel(model);

  return {
    setModel,
    setArt(a) { currentArt = a; if (current) applyArt(current, a); },
    view(name) { goTo({ frente: 0, costas: Math.PI, lado: Math.PI / 2 }[name]); },
    zoom(f) { sph.setFromVector3(camera.position); goTo(sph.theta, sph.phi, sph.radius * f); },
    reset() { goTo(HOME.theta); },
    dispose() {
      cancelAnimationFrame(raf); visible = false;
      io.disconnect(); ro.disconnect(); controls.dispose();
      all.forEach(b => scene.add(b.pivot)); // inclui modelos em cache fora de cena
      scene.traverse(o => {
        o.geometry?.dispose();
        [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); });
      });
      pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    },
  };
}
