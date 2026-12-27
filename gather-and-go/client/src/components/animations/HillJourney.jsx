import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';

const STOPS = [
  { name: 'Munnar', slug: 'munnar', line: 'Drive into the tea hills, together.' },
  { name: 'Kolukkumalai', slug: 'kolukkumalai', line: 'Climb above the clouds for sunrise.' },
  { name: 'Vattavada', slug: 'vattavada', line: 'Slow down in the farm valleys.' },
];

const roadX = (z) => Math.sin(z * 0.06) * 9;
const roadY = (z) => 3 + 5 * Math.exp(-(z * z) / 700); // highest in the middle

function groundY(x, z) {
  const away = THREE.MathUtils.smoothstep(Math.abs(x - roadX(z)), 2.5, 16);
  const hills = Math.sin(x * 0.11 + 1) * Math.cos(z * 0.08) * 6
    + Math.sin(x * 0.23 - z * 0.17) * 2 - 2;
  return roadY(z) - 0.3 + hills * away;
}

function buildScene() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 35, 130);
  const mat = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });

  // Ground with tea-row stripes
  const ground = new THREE.PlaneGeometry(180, 240, 180, 240).rotateX(-Math.PI / 2);
  const pos = ground.attributes.position;
  const colors = [];
  const dark = new THREE.Color(0x1f5c3a), light = new THREE.Color(0x4f9a4a);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = groundY(x, z);
    pos.setY(i, y);
    const c = Math.sin(y * 5) > 0 ? light : dark;
    colors.push(c.r, c.g, c.b);
  }
  ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ground.computeVertexNormals();
  scene.add(new THREE.Mesh(ground, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

  // Road: a flat ribbon
  const verts = [], index = [];
  for (let i = 0; i <= 300; i++) {
    const z = 100 - (i / 300) * 200, x = roadX(z), y = roadY(z) + 0.05;
    verts.push(x - 1.4, y, z, x + 1.4, y, z);
    if (i < 300) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const road = new THREE.BufferGeometry();
  road.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  road.setIndex(index);
  road.computeVertexNormals();
  scene.add(new THREE.Mesh(road, mat(0xb08d68)));

  // Trees
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.8, 3, 6), mat(0x123f2b), 260);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 260; i++) {
    const z = Math.random() * 200 - 100;
    const x = roadX(z) + (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 35);
    dummy.position.set(x, groundY(x, z) + 1.2, z);
    dummy.scale.setScalar(0.5 + Math.random() * 0.8);
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
  }
  scene.add(trees);

  // Clouds sitting in the valleys
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, 'rgba(255,255,255,0.9)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const cloudMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), depthWrite: false, opacity: 0.55 });
  const clouds = new THREE.Group();
  for (let i = 0; i < 130; i++) {
    const c = new THREE.Sprite(cloudMat);
    const z = Math.random() * 200 - 100;
    const x = roadX(z) + (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 45);
    c.position.set(x, 1 + Math.random() * 3, z);
    c.scale.set(14 + Math.random() * 12, 4 + Math.random() * 3, 1);
    clouds.add(c);
  }
  scene.add(clouds);

  // Jeep, facing -z
  const jeep = new THREE.Group();
  const box = (w, h, d, color, y, z = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.position.set(0, y, z);
    jeep.add(m);
  };
  box(1.5, 0.6, 2.6, 0xd9622b, 0.75);
  box(1.4, 0.55, 1.3, 0x2b3a42, 1.32, 0.35);
  box(1.5, 0.12, 1.4, 0xf4f1e8, 1.66, 0.35);
  const wheel = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12).rotateZ(Math.PI / 2);
  for (const [x, z] of [[-0.8, -0.85], [0.8, -0.85], [-0.8, 0.85], [0.8, 0.85]]) {
    const w = new THREE.Mesh(wheel, mat(0x1a1a1a));
    w.position.set(x, 0.42, z);
    jeep.add(w);
  }
  scene.add(jeep);

  const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 24), new THREE.MeshBasicMaterial({ color: 0xffd28a, fog: false }));
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xfff1dd, 0x24432f, 1.6));
  const light2 = new THREE.DirectionalLight(0xffd9a8, 1.6);
  light2.position.set(-20, 30, -10);
  scene.add(light2);

  return { scene, jeep, sun, clouds };
}

export default function HillJourney() {
  const section = useRef(null);
  const holder = useRef(null);
  const [stop, setStop] = useState(0);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const el = holder.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      return; // no WebGL: the text still shows on a green background
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    el.appendChild(renderer.domElement);

    const { scene, jeep, sun, clouds } = buildScene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
    const dawn = new THREE.Color(0xf3a46f), day = new THREE.Color(0xbfe0ec), sky = new THREE.Color();
    let frame = 0, current = still ? 0.45 : 0;

    const draw = (time) => {
      const rect = section.current.getBoundingClientRect();
      const range = rect.height - innerHeight;
      const target = still || range <= 0 ? 0.45 : THREE.MathUtils.clamp(-rect.top / range, 0, 1);
      current += (target - current) * (still ? 1 : 0.08);

      const z = 65 - current * 130;
      jeep.position.set(roadX(z), roadY(z), z);
      jeep.lookAt(roadX(z + 1), roadY(z + 1), z + 1); // back of the jeep faces the camera
      const lift = Math.sin(current * Math.PI); // camera rises at the summit
      camera.position.set(roadX(z + 9) + lift * 3, roadY(z) + 3.5 + lift * 5, z + 10 + lift * 3);
      camera.lookAt(roadX(z - 6), roadY(z) + 1, z - 6);
      sun.position.set(-35, 6 + current * 40, z - 120);
      sky.lerpColors(dawn, day, current);
      scene.fog.color.copy(sky);
      renderer.setClearColor(sky);
      clouds.position.x = Math.sin(time * 0.0001) * 3;
      renderer.render(scene, camera);
      setStop(Math.min(2, Math.floor(target * 3)));
    };

    const loop = (time) => { draw(time); frame = requestAnimationFrame(loop); };

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.fov = camera.aspect < 1 ? 72 : 55;
      camera.updateProjectionMatrix();
      if (still) draw(0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Animate only while on screen
    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    watcher.observe(section.current);

    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      window.removeEventListener('resize', resize);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [still]);

  const s = STOPS[stop];
  return (
    <section ref={section} className={still ? 'relative h-screen' : 'relative h-[450vh]'}
      style={{ width: '100vw', marginLeft: 'calc(50% - 50vw)' }}>
      <div className="sticky top-0 h-screen overflow-hidden bg-leaf">
        <div ref={holder} className="absolute inset-0" />
        <div className="absolute inset-x-0 top-16 p-4 text-center text-stone-900 sm:p-6">
          <p className="text-sm">Stories Worth Living · Stop {stop + 1} of 3</p>
          <h2 className="text-3xl font-bold sm:text-5xl">{s.name}</h2>
          <p className="my-2">{s.line}</p>
          <Link to={`/destinations/${s.slug}`} className="btn">Explore {s.name}</Link>
          {!still && <p className="mt-2 text-sm">Scroll to drive</p>}
        </div>
      </div>
    </section>
  );
}
