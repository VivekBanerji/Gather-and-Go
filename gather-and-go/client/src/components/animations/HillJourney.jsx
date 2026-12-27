import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';

const STOPS = [
  {
    name: 'Munnar',
    slug: 'munnar',
    eyebrow: 'THE TEA GARDEN HILLS',
    line: 'Wake up to rolling tea estates, cool mountain air and roads that disappear into the mist.',
    detail: 'Tea gardens · Viewpoints · Waterfalls',
    time: '2–3 days',
    position: 'center 56%',
  },
  {
    name: 'Kolukkumalai',
    slug: 'kolukkumalai',
    eyebrow: 'ABOVE THE CLOUDS',
    line: 'Take the rugged mountain route to sunrise views and one of the highest tea-growing regions.',
    detail: 'Jeep safari · Sunrise · Mountain views',
    time: '1 day',
    position: 'center 42%',
  },
  {
    name: 'Vattavada',
    slug: 'vattavada',
    eyebrow: 'THE QUIETER SIDE OF THE HILLS',
    line: 'Explore peaceful valleys, vegetable farms and winding roads beyond the busy hill station.',
    detail: 'Farm trails · Valley drives · Local produce',
    time: '1–2 days',
    position: 'center 65%',
  },
];


const { lerp, smoothstep, clamp } = THREE.MathUtils;
const roadX = (z) => Math.sin(z * 0.06) * 9;
const roadY = (z) => 3 + 6 * Math.exp(-(z * z) / 800);

function groundY(x, z) {
  const away = smoothstep(Math.abs(x - roadX(z)), 2.5, 18);
  const hills = Math.sin(x * 0.11 + 1) * Math.cos(z * 0.08) * 6
    + Math.sin(x * 0.23 - z * 0.17) * 2 - 2;
  return roadY(z) - 0.35 + hills * away;
}

// Seeded, so the landscape is the same on every visit
function seeded(seed = 7) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function softTexture(rgb) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${rgb},1)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildJeep() {
  const jeep = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: 0xc4602f, roughness: 0.7 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf1e6cc, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x20282c, roughness: 0.4 });
  const lamp = new THREE.MeshBasicMaterial({ color: 0xff5533 });
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    jeep.add(m);
    return m;
  };
  const box = (w, h, d, mat, x, y, z) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z);

  // The jeep faces +z
  box(1.6, 0.55, 2.8, paint, 0, 0.78, 0);
  box(1.45, 0.25, 0.9, paint, 0, 1.16, 0.9);
  box(1.45, 0.6, 1.5, dark, 0, 1.36, -0.45);
  box(1.58, 0.14, 1.65, cream, 0, 1.74, -0.45);
  for (const x of [-0.7, 0.7]) box(0.08, 0.08, 1.4, dark, x, 1.9, -0.45);
  box(1.0, 0.2, 0.6, paint, 0, 1.94, -0.6);
  for (const x of [-0.62, 0.62]) {
    box(0.2, 0.16, 0.05, lamp, x, 0.85, -1.42);
    box(0.22, 0.18, 0.05, cream, x, 0.9, 1.42);
    box(0.34, 0.12, 0.75, dark, x * 1.45, 0.94, -0.9);
    box(0.34, 0.12, 0.75, dark, x * 1.45, 0.94, 0.9);
  }
  add(new THREE.TorusGeometry(0.3, 0.13, 8, 20), dark, 0, 1.08, -1.52);

  const tyre = new THREE.CylinderGeometry(0.44, 0.44, 0.34, 18).rotateZ(Math.PI / 2);
  const hub = new THREE.BoxGeometry(0.37, 0.4, 0.09);
  const wheels = [];
  for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
    const wheel = add(tyre, dark, x, 0.45, z);
    wheel.add(new THREE.Mesh(hub, cream));
    wheels.push(wheel);
  }
  return { jeep, wheels };
}

function buildScene() {
  const random = seeded();
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 40, 150);

  // Gradient sky
  const sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 low; varying vec3 p;
      void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(0.0, 0.45, normalize(p).y)), 1.0);
      #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), sky);
  scene.add(dome);

  // Far mountain silhouettes
  const ridges = [[-190, 34, 0x3d5a6c], [-165, 22, 0x2f5247]].map(([depth, height, color]) => {
    const shape = new THREE.Shape();
    shape.moveTo(-260, -30);
    for (let x = -260; x <= 260; x += 13)
      shape.lineTo(x, height * (0.35 + random() * 0.65));
    shape.lineTo(260, -30);
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape),
      new THREE.MeshBasicMaterial({ color, fog: false }));
    mesh.userData = { depth, base: new THREE.Color(color) };
    scene.add(mesh);
    return mesh;
  });

  // Ground
  const ground = new THREE.PlaneGeometry(220, 300, 220, 300).rotateX(-Math.PI / 2);
  const pos = ground.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, groundY(pos.getX(i), pos.getZ(i)));
  ground.computeVertexNormals();
  const land = new THREE.Mesh(ground, new THREE.MeshStandardMaterial({ color: 0x3c6b34, roughness: 1 }));
  land.receiveShadow = true;
  scene.add(land);

  // Tea bushes in rows that follow the road
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const spots = [];
  for (let z = -110; z < 110; z += 0.95)
    for (const side of [-1, 1])
      for (let off = 2.9; off < 24; off += 1.8) spots.push([roadX(z) + side * off, z]);
  const bushes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.62, 1),
    new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), spots.length);
  spots.forEach(([x, z], i) => {
    dummy.position.set(x, groundY(x, z) + 0.15, z);
    dummy.scale.set(1, 0.6 + random() * 0.15, 1);
    dummy.updateMatrix();
    bushes.setMatrixAt(i, dummy.matrix);
    bushes.setColorAt(i, tint.setHSL(0.27 + random() * 0.05, 0.5, 0.22 + random() * 0.09));
  });
  bushes.receiveShadow = true;
  scene.add(bushes);

  // Road
  const verts = [], index = [];
  for (let i = 0; i <= 400; i++) {
    const z = 110 - (i / 400) * 220, x = roadX(z), y = roadY(z) + 0.08;
    verts.push(x - 1.7, y, z, x + 1.7, y, z);
    if (i < 400) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  roadGeo.setIndex(index);
  roadGeo.computeVertexNormals();
  const road = new THREE.Mesh(roadGeo, new THREE.MeshStandardMaterial({ color: 0xa4593a, roughness: 1 }));
  road.receiveShadow = true;
  scene.add(road);

  // Tall slim trees
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.16, 4, 6),
    new THREE.MeshStandardMaterial({ color: 0x8a7a66 }), 220);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshStandardMaterial({ color: 0x1d4a34, flatShading: true }), 220);
  for (let i = 0; i < 220; i++) {
    const z = random() * 220 - 110;
    const x = roadX(z) + (random() < 0.5 ? -1 : 1) * (7 + random() * 38);
    const s = 0.6 + random() * 0.7, y = groundY(x, z);
    dummy.position.set(x, y + 2 * s, z);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.y = y + 4.6 * s;
    dummy.scale.set(s, s * 1.8, s);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  }
  scene.add(trunks, crowns);

  // Mist in the valleys
  const mistMat = new THREE.SpriteMaterial({ map: softTexture('255,250,244'), depthWrite: false, opacity: 0.5 });
  const mist = new THREE.Group();
  for (let i = 0; i < 170; i++) {
    const cloud = new THREE.Sprite(mistMat);
    const z = random() * 230 - 115;
    cloud.position.set(roadX(z) + (random() < 0.5 ? -1 : 1) * (17 + random() * 50), 0.5 + random() * 3.5, z);
    cloud.scale.set(14 + random() * 16, 4 + random() * 4, 1);
    mist.add(cloud);
  }
  scene.add(mist);

  // Sun with glow
  const sun = new THREE.Group();
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(5, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff0c2, fog: false })));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: softTexture('255,190,110'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.scale.set(55, 55, 1);
  sun.add(glow);
  scene.add(sun);

  // Birds
  const birds = new THREE.Group();
  const wing = new THREE.BufferGeometry().setFromPoints(
    [new THREE.Vector3(-1, 0.4, 0), new THREE.Vector3(), new THREE.Vector3(1, 0.4, 0)]);
  const ink = new THREE.LineBasicMaterial({ color: 0x2a2a33 });
  for (let i = 0; i < 7; i++) {
    const bird = new THREE.Line(wing, ink);
    bird.position.set(i * 3 - 9, random() * 3, random() * 5);
    birds.add(bird);
  }
  scene.add(birds);

  // Red dust behind the wheels
  const dustMap = softTexture('214,150,110');
  const dust = Array.from({ length: 26 }, () => {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustMap, depthWrite: false, opacity: 0 }));
    puff.userData.seed = random();
    scene.add(puff);
    return puff;
  });

  const { jeep, wheels } = buildJeep();
  scene.add(jeep);

  const fill = new THREE.HemisphereLight(0xfff1dd, 0x1f3a2a, 1.5);
  const key = new THREE.DirectionalLight(0xffc98f, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
  scene.add(fill, key, key.target);

  return { scene, sky, dome, ridges, jeep, wheels, sun, key, mist, birds, dust };
}

const SKIES = [
  [new THREE.Color(0x6b5b95), new THREE.Color(0xf6a06a)], // dawn
  [new THREE.Color(0x4f86c6), new THREE.Color(0xffd29a)], // sunrise
  [new THREE.Color(0x3d8fd1), new THREE.Color(0xd5ecf2)], // day
];

export default function HillJourney() {
  const section = useRef(null);
  const holder = useRef(null);
  const bar = useRef(null);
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
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const world = buildScene();
    const { scene, sky, dome, ridges, jeep, wheels, sun, key, mist, birds, dust } = world;
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 700);
    let frame = 0, current = still ? 0.45 : 0, last = current;
    const cameraPosition = new THREE.Vector3();
    const cameraLook = new THREE.Vector3();
    const desiredCamera = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    let cameraReady = false;

    const draw = (time) => {
      const rect = section.current.getBoundingClientRect();
      const range = rect.height - innerHeight;
      const target = still || range <= 0 ? 0.45 : clamp(-rect.top / range, 0, 1);
      current = still ? target : lerp(current, target, 0.07);
      const travel = Math.abs(current - last);
      const speed = Math.min(1, travel * 500);
      last = current;

      const z = 75 - current * 150;
      // Small suspension movements continue while travelling, with stronger response over bumps.
      const roadAhead = roadY(z - 1.5);
      const roadBehind = roadY(z + 1.5);
      const pitch = Math.atan2(roadAhead - roadBehind, 3);
      const curve = roadX(z - 2) - 2 * roadX(z) + roadX(z + 2);
      const steering = clamp(curve * 0.055, -0.16, 0.16);
      const bounce = still ? 0 : Math.sin(time * 0.012) * 0.018 + Math.sin(time * 0.027) * 0.008;
      const roadRoll = clamp((roadX(z - 2) - roadX(z + 2)) * 0.012, -0.08, 0.08);
      jeep.position.set(roadX(z), roadY(z) + bounce, z);
      jeep.lookAt(roadX(z - 1), roadY(z - 1), z - 1);
      jeep.rotation.x += pitch * 0.35 + Math.sin(time * 0.018) * 0.006;
      jeep.rotation.z += roadRoll + Math.sin(time * 0.014) * 0.008;
      // The front axle steers into the bend; all four wheels rotate with distance travelled.
      wheels.forEach((w, n) => {
        w.rotation.x = current * 341;
        w.rotation.y = n >= 2 ? steering : 0;
      });

      // Camera: close chase, then a high wide view at the summit, then a side angle
      const summit = Math.exp(-((current - 0.5) ** 2) / 0.025);
      const side = smoothstep(current, 0.68, 0.95);
      desiredCamera.set(
        roadX(z + 9) + summit * 5 + side * 7,
        roadY(z) + 3.5 + summit * 6 + side * 1.5,
        z + 10.5 + summit * 5 - side * 2);
      desiredLook.set(roadX(z - 6), roadY(z) + 1.55, z - 6);
      if (!cameraReady) {
        cameraPosition.copy(desiredCamera);
        cameraLook.copy(desiredLook);
        cameraReady = true;
      } else {
        cameraPosition.lerp(desiredCamera, still ? 1 : 0.055);
        cameraLook.lerp(desiredLook, still ? 1 : 0.075);
      }
      camera.position.copy(cameraPosition);
      camera.lookAt(cameraLook);

      const i = current < 0.5 ? 0 : 1, t = clamp(current * 2 - i, 0, 1);
      sky.uniforms.top.value.lerpColors(SKIES[i][0], SKIES[i + 1][0], t);
      sky.uniforms.low.value.lerpColors(SKIES[i][1], SKIES[i + 1][1], t);
      const horizon = sky.uniforms.low.value;
      scene.fog.color.copy(horizon);
      dome.position.copy(camera.position);
      ridges.forEach((r, n) => {
        r.position.set(camera.position.x * 0.9, roadY(z) - 6, z + r.userData.depth);
        r.material.color.copy(r.userData.base).lerp(horizon, n ? 0.3 : 0.55);
      });

      sun.position.set(-38, roadY(z) + 6 + current * 34, z - 150);
      key.position.set(jeep.position.x - 14, jeep.position.y + 16, jeep.position.z - 8);
      key.target.position.copy(jeep.position);

      mist.position.x = Math.sin(time * 0.00012) * 4;
      mist.position.z = Math.cos(time * 0.00008) * 3;
      birds.position.set(((time * 0.003) % 90) - 45, roadY(z) + 14, z - 55);
      birds.children.forEach((b, n) => {
        const flap = Math.sin(time * 0.009 + n * 0.8);
        b.scale.y = 0.65 + Math.abs(flap) * 0.8;
        b.rotation.z = flap * 0.12;
      });
      dust.forEach((puff) => {
        const age = (time * 0.0007 + puff.userData.seed) % 1;
        const back = z + 1.8 + age * 6;
        puff.position.set(roadX(back) + (puff.userData.seed - 0.5) * 2.2, roadY(back) + 0.3 + age * 1.2, back);
        puff.scale.setScalar(0.6 + age * 2.4);
        puff.material.opacity = (1 - age) * 0.34 * Math.max(speed, still ? 0 : 0.12);
        puff.position.x += Math.sin(time * 0.002 + puff.userData.seed * 10) * 0.004;
      });

      renderer.render(scene, camera);
      if (bar.current) bar.current.style.transform = `scaleX(${target})`;
      setStop(Math.min(2, Math.floor(target * 3)));
    };

    const loop = (time) => { draw(time); frame = requestAnimationFrame(loop); };

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.fov = camera.aspect < 1 ? 70 : 52;
      camera.updateProjectionMatrix();
      if (still) draw(0);
    };
    resize();
    window.addEventListener('resize', resize);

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
    <section ref={section} className={still ? 'relative h-screen' : 'relative h-[500vh]'}
      style={{ width: '100vw', marginLeft: 'calc(50% - 50vw)' }}>
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-leaf">
        <div ref={holder} className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent md:bg-linear-to-r md:from-black/65 md:via-black/15" />

        <div className="absolute inset-x-0 bottom-20 px-6 text-white md:inset-y-0 md:bottom-0 md:flex md:items-center md:px-16">
          <div key={s.slug} className="page-enter max-w-md">
            <p className="text-sm font-medium tracking-widest text-amber-200 uppercase">Stop {stop + 1} of 3</p>
            <h2 className="font-display my-3 text-5xl font-semibold md:text-7xl">{s.name}</h2>
            <p className="mb-6 text-lg">{s.line}</p>
            <Link to={`/destinations/${s.slug}`} className="btn bg-sun">Explore {s.name} →</Link>
          </div>
        </div>

        {!still && (
          <div className="absolute inset-x-6 bottom-5 text-white md:inset-x-16">
            <div className="mb-2 flex justify-between text-xs tracking-wide">
              {STOPS.map((x, i) => <span key={x.slug} className={i === stop ? 'font-bold' : 'opacity-70'}>{x.name}</span>)}
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-white/30">
              <div ref={bar} className="h-full origin-left bg-amber-300" style={{ transform: 'scaleX(0)' }} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
