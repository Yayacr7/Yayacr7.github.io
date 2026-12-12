// Loopline 3D view. Everything here is drawing only: the simulation in sim.js
// decides what happens. Built for a steady frame rate on ordinary laptops:
// merged static geometry, a fixed light set, no full-screen post passes,
// every material compiled before play, and a pixel budget instead of raw DPR.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TILE, MAX_LOOPS } from './sim.js';

export const LIVE_COLOR = 0xff7a1a;
// One colour per past loop, chosen to stay apart from each other and from orange.
export const ECHO_COLORS = [0x3fd0ff, 0xb68cff, 0x4dffb0, 0xff5fa8, 0xffe14d, 0x6f8bff, 0x9dff4d, 0x47f0e0];
const LINK_COLORS = { a: 0x3fd0ff, e: 0xff4d6a, v: 0xffc23f, b: 0x4dffb0, c: 0xb68cff, d: 0x9dff4d };
const BG = 0x0b0f1a;

const S = 1 / TILE; // sim units to metres (1 tile = 1 m)

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(BG);
    this.scene.fog = new THREE.Fog(BG, 18, 40);
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.5, 80);
    this.shadows = true;
    this.pixelBudget = 1920 * 1080; // device pixels drawn at most
    this.renderScale = 1; // lowered by Auto quality when frames run long
    this.shake = 0;
    this.reducedMotion = false;
    this.time = 0;

    // Fixed light set, created once and never added to or removed in play.
    this.hemi = new THREE.HemisphereLight(0xa8c8ff, 0x1a1020, 1.1);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);

    this.roomGroup = new THREE.Group();
    this.scene.add(this.roomGroup);
    this.buildShared();
    this.buildRunners();
    this.buildPulses();
  }

  // ---- Shared geometry and materials (made once) ----
  buildShared() {
    const torso = new THREE.CapsuleGeometry(0.2, 0.32, 4, 10);
    torso.translate(0, 0.62, 0);
    const head = new THREE.SphereGeometry(0.17, 14, 10);
    head.translate(0, 1.02, 0);
    const pack = new THREE.BoxGeometry(0.26, 0.3, 0.12);
    pack.translate(0, 0.66, -0.2);
    this.bodyGeo = mergeGeometries([torso, head, pack]);
    this.visorGeo = new THREE.BoxGeometry(0.26, 0.09, 0.1);
    this.visorGeo.translate(0, 1.04, 0.14);
    this.legGeo = new THREE.BoxGeometry(0.11, 0.42, 0.13);
    this.legGeo.translate(0, -0.21, 0);
    this.visorMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff });
    this.lootGeo = new THREE.OctahedronGeometry(0.22, 0);
    this.lootMat = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffb300, emissiveIntensity: 1.4, metalness: 0.3, roughness: 0.25, flatShading: true });
    this.glowTex = makeGlowTexture();
    this.numberTex = [];
    for (let i = 0; i < MAX_LOOPS; i++) this.numberTex.push(makeNumberTexture(String(i + 1)));
  }

  // Up to MAX_LOOPS runners, made once; each loop shows or hides them.
  buildRunners() {
    this.runners = [];
    for (let i = 0; i < MAX_LOOPS; i++) {
      const group = new THREE.Group();
      // Always transparent (live runner at opacity 1), so no runner ever needs a new shader.
      const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.1, emissive: 0x000000, transparent: true });
      const body = new THREE.Mesh(this.bodyGeo, mat);
      body.castShadow = true;
      const visor = new THREE.Mesh(this.visorGeo, this.visorMat);
      const legL = new THREE.Mesh(this.legGeo, mat);
      const legR = new THREE.Mesh(this.legGeo, mat);
      legL.position.set(-0.09, 0.44, 0);
      legR.position.set(0.09, 0.44, 0);
      legL.castShadow = legR.castShadow = true;
      const rig = new THREE.Group();
      rig.add(body, visor, legL, legR);
      group.add(rig);
      const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.numberTex[i], transparent: true, depthWrite: false, fog: false }));
      tag.scale.set(0.38, 0.38, 1);
      tag.position.y = 1.5;
      group.add(tag);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.38, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      group.add(ring);
      group.visible = false;
      this.scene.add(group);
      this.runners.push({ group, rig, mat, legL, legR, tag, ring, heading: 0, phase: 0, baseColor: new THREE.Color(), path: null });
    }
    this.loot = new THREE.Mesh(this.lootGeo, this.lootMat);
    this.loot.castShadow = true;
    this.lootHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffc23f, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.lootHalo.scale.set(1.3, 1.3, 1);
    this.scene.add(this.loot, this.lootHalo);
  }

  // Expanding floor rings for plate presses and pickups (a small fixed pool).
  buildPulses() {
    this.pulses = [];
    const geo = new THREE.RingGeometry(0.42, 0.5, 32);
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      this.scene.add(m);
      this.pulses.push({ mesh: m, t: 1 });
    }
    this.pulseIndex = 0;
  }

  pulse(x, z, color, size = 1) {
    const p = this.pulses[this.pulseIndex++ % this.pulses.length];
    p.mesh.position.set(x, 0.04, z);
    p.mesh.material.color.setHex(color);
    p.t = 0;
    p.size = size;
    p.mesh.visible = true;
  }

  // ---- Room ----
  setRoom(room) {
    for (const c of [...this.roomGroup.children]) {
      this.roomGroup.remove(c);
      c.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); });
    }
    this.room = room;
    const w = room.w, h = room.h;
    const floorParts = [];
    const wallParts = [];
    const trimParts = [];
    const color = new THREE.Color();
    const isWall = (x, z) => x < 0 || z < 0 || x >= w || z >= h || room.grid[z * w + x] === 1;
    for (let z = 0; z < h; z++) {
      for (let x = 0; x < w; x++) {
        if (isWall(x, z)) {
          // Only build walls that touch the floor (the outer rock is left out).
          let edge = false;
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!isWall(x + dx, z + dz)) edge = true;
          if (!edge) continue;
          const g = new THREE.BoxGeometry(1, 0.9, 1);
          g.translate(x + 0.5, 0.45, z + 0.5);
          paint(g, (nx, ny) => (ny > 0.5 ? color.setHex(0x3a4766) : color.setHex(0x1d2538)));
          wallParts.push(g);
          // Glowing strip on wall faces that look onto the floor.
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (isWall(x + dx, z + dz)) continue;
            const t = new THREE.BoxGeometry(dx ? 0.02 : 1, 0.05, dz ? 0.02 : 1);
            t.translate(x + 0.5 + dx * 0.51, 0.1, z + 0.5 + dz * 0.51);
            trimParts.push(t);
            const top = new THREE.BoxGeometry(dx ? 0.03 : 1, 0.03, dz ? 0.03 : 1);
            top.translate(x + 0.5 + dx * 0.5, 0.905, z + 0.5 + dz * 0.5);
            trimParts.push(top);
          }
        } else {
          const g = new THREE.PlaneGeometry(0.96, 0.96);
          g.rotateX(-Math.PI / 2);
          g.translate(x + 0.5, 0, z + 0.5);
          const c = (x + z) % 2 ? 0x161d2e : 0x19223a;
          paint(g, () => color.setHex(c));
          floorParts.push(g);
        }
      }
    }
    // Grout under the floor tiles.
    const base = new THREE.Mesh(new THREE.PlaneGeometry(w + 6, h + 6), new THREE.MeshStandardMaterial({ color: 0x070a12, roughness: 1 }));
    base.rotation.x = -Math.PI / 2;
    base.position.set(w / 2, -0.01, h / 2);
    base.receiveShadow = true;
    this.roomGroup.add(base);
    const floor = new THREE.Mesh(mergeGeometries(floorParts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2 }));
    floor.receiveShadow = true;
    const walls = new THREE.Mesh(mergeGeometries(wallParts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    walls.castShadow = true;
    walls.receiveShadow = true;
    const trim = new THREE.Mesh(mergeGeometries(trimParts), new THREE.MeshBasicMaterial({ color: 0x2fb8e0 }));
    this.roomGroup.add(floor, walls, trim);

    // Exit pad and beam.
    const exitMat = new THREE.MeshBasicMaterial({ color: 0x35ff9a, transparent: true, opacity: 0.55, depthWrite: false });
    const exitParts = room.exits.map((e) => {
      const g = new THREE.PlaneGeometry(0.9, 0.9);
      g.rotateX(-Math.PI / 2);
      g.translate(e.x + 0.5, 0.015, e.z + 0.5);
      return g;
    });
    this.roomGroup.add(new THREE.Mesh(mergeGeometries(exitParts), exitMat));
    const ex = room.exits.reduce((a, e) => a + e.x + 0.5, 0) / room.exits.length;
    const ez = room.exits.reduce((a, e) => a + e.z + 0.5, 0) / room.exits.length;
    this.exitBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.9, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x35ff9a, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    this.exitBeam.position.set(ex, 0.45, ez);
    this.exitBeam.scale.set(room.exits.length, 1, 1);
    this.roomGroup.add(this.exitBeam);
    this.exitLabel = makeLabelSprite('EXIT', '#35ff9a');
    this.exitLabel.position.set(ex, 1.25, ez);
    this.roomGroup.add(this.exitLabel);

    // Doors: slabs that sink into the floor when open.
    this.doorMeshes = {};
    const frameParts = [];
    for (const d of room.doors) {
      const fc = new THREE.Color(d.shutter ? 0xff4d6a : (d.letter === 'V' ? 0xffc23f : 0x3fd0ff));
      const alongX = isWall(d.x - 1, d.z) && isWall(d.x + 1, d.z);
      for (const sgn of [-1, 1]) {
        const g = new THREE.BoxGeometry(alongX ? 0.06 : 0.3, 0.95, alongX ? 0.3 : 0.06);
        g.translate(d.x + 0.5 + (alongX ? sgn * 0.47 : 0), 0.475, d.z + 0.5 + (alongX ? 0 : sgn * 0.47));
        paint(g, () => fc);
        frameParts.push(g);
      }
      const sill = new THREE.PlaneGeometry(alongX ? 0.9 : 0.3, alongX ? 0.3 : 0.9);
      sill.rotateX(-Math.PI / 2);
      sill.translate(d.x + 0.5, 0.012, d.z + 0.5);
      paint(sill, () => fc.clone().multiplyScalar(0.35));
      frameParts.push(sill);
    }
    if (frameParts.length) this.roomGroup.add(new THREE.Mesh(mergeGeometries(frameParts), new THREE.MeshBasicMaterial({ vertexColors: true })));
    for (const d of room.doors) {
      const color = d.shutter ? 0xff4d6a : (d.letter === 'V' ? 0xffc23f : 0x3fd0ff);
      const mat = new THREE.MeshStandardMaterial({ color: 0x2a3550, emissive: color, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.5 });
      const along = isWall(d.x - 1, d.z) && isWall(d.x + 1, d.z); // door runs along x
      const g = new THREE.BoxGeometry(along ? 1 : 0.22, 0.85, along ? 0.22 : 1);
      const m = new THREE.Mesh(g, mat);
      m.castShadow = true;
      m.position.set(d.x + 0.5, 0.42, d.z + 0.5);
      const label = makeLabelSprite(d.letter, '#' + color.toString(16).padStart(6, '0'));
      label.position.set(0, 0.8, 0);
      m.add(label);
      this.roomGroup.add(m);
      this.doorMeshes[d.letter] = this.doorMeshes[d.letter] || [];
      this.doorMeshes[d.letter].push({ mesh: m, open: d.shutter ? 1 : 0, target: d.shutter ? 1 : 0, mat });
    }

    // Lasers: three red beams across the gap, emitter posts on each side.
    this.laserMeshes = {};
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff2a4a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1b2233, emissive: 0xff2a4a, emissiveIntensity: 0.4 });
    for (const l of room.lasers) {
      const across = isWall(l.x, l.z - 1) || isWall(l.x, l.z + 1) ? (isWall(l.x - 1, l.z) && isWall(l.x + 1, l.z) ? 'x' : 'z') : 'z';
      const g = new THREE.Group();
      g.position.set(l.x + 0.5, 0, l.z + 0.5);
      const beams = [];
      for (const y of [0.3, 0.6, 0.9]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(across === 'x' ? 1 : 0.03, 0.03, across === 'x' ? 0.03 : 1), beamMat);
        b.position.y = y;
        g.add(b);
        beams.push(b);
      }
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(across === 'x' ? 1 : 0.5, across === 'x' ? 0.5 : 1), new THREE.MeshBasicMaterial({ map: this.glowTex, color: 0xff2a4a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = 0.02;
      g.add(glow);
      beams.push(glow);
      for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), postMat);
        p.position.set(across === 'x' ? s * 0.47 : 0, 0.55, across === 'x' ? 0 : s * 0.47);
        g.add(p);
      }
      this.roomGroup.add(g);
      this.laserMeshes[l.letter] = this.laserMeshes[l.letter] || [];
      this.laserMeshes[l.letter].push({ beams, off: false });
    }

    // Plates, with a line on the floor to each thing they control.
    this.plateMeshes = {};
    for (const p of room.plates) {
      const color = LINK_COLORS[p.letter] || 0xffffff;
      const mat = new THREE.MeshStandardMaterial({ color: 0x222a3d, emissive: color, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.6 });
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.08, 24), mat);
      m.position.set(p.x + 0.5, 0.04, p.z + 0.5);
      m.receiveShadow = true;
      const label = makeLabelSprite(p.letter.toUpperCase(), '#' + color.toString(16).padStart(6, '0'));
      label.position.set(0, 0.55, 0);
      label.scale.multiplyScalar(0.8);
      m.add(label);
      this.roomGroup.add(m);
      this.plateMeshes[p.letter] = { mesh: m, mat, down: 0, target: 0, x: p.x + 0.5, z: p.z + 0.5, color };
      const link = room.links[p.letter] || {};
      const targets = [];
      for (const k of ['open', 'close', 'off']) for (const letter of link[k] || []) {
        for (const d of room.doors) if (d.letter === letter) targets.push(d);
        for (const l of room.lasers) if (l.letter === letter) targets.push(l);
      }
      const pts = [];
      for (const t of targets) pts.push(new THREE.Vector3(p.x + 0.5, 0.02, p.z + 0.5), new THREE.Vector3(t.x + 0.5, 0.02, t.z + 0.5));
      if (pts.length) {
        const line = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.45 }));
        line.computeLineDistances();
        this.roomGroup.add(line);
      }
    }

    // Shadow camera fitted to the room.
    this.sun.position.set(w * 0.3, 14, h * 1.1);
    this.sun.target.position.set(w / 2, 0, h / 2);
    const sc = this.sun.shadow.camera;
    const r = Math.hypot(w, h) * 0.6;
    sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = 40;
    sc.updateProjectionMatrix();
    this.sun.shadow.needsUpdate = true;

    this.lootHome = new THREE.Vector3(room.loot.x + 0.5, 0.6, room.loot.z + 0.5);
    this.fitCamera();
  }

  // ---- Per-loop setup: colours and recorded paths for each runner ----
  setRunners(count, echoes) {
    for (let i = 0; i < MAX_LOOPS; i++) {
      const r = this.runners[i];
      r.group.visible = i < count;
      if (r.path) { this.scene.remove(r.path); r.path.geometry.dispose(); r.path.material.dispose(); r.path = null; }
      if (i >= count) continue;
      const live = i === count - 1;
      const color = live ? LIVE_COLOR : ECHO_COLORS[i % ECHO_COLORS.length];
      r.baseColor.setHex(color);
      r.mat.color.setHex(color);
      r.mat.emissive.setHex(live ? 0x401500 : color);
      r.mat.emissiveIntensity = live ? 1 : 0.35;
      r.mat.opacity = live ? 1 : 0.62;
      r.mat.depthWrite = live;
      r.tag.visible = !live;
      r.tag.material.color.setHex(color);
      r.ring.material.color.setHex(color);
      r.ring.material.opacity = live ? 0.95 : 0.5;
      r.ring.scale.setScalar(live ? 1.15 : 1);
      r.offScript = false;
      if (!live && echoes[i]) {
        const pos = echoes[i].positions;
        const pts = [];
        for (let t = 0; t < pos.length / 2; t += 3) pts.push(new THREE.Vector3(pos[t * 2] * S, 0.03, pos[t * 2 + 1] * S));
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.4, depthWrite: false }));
        line.renderOrder = 1;
        this.scene.add(line);
        r.path = line;
      }
    }
  }

  setOffScript(i, on) {
    const r = this.runners[i];
    r.offScript = on;
  }

  // ---- Camera ----
  resize(width, height) {
    this.width = width;
    this.height = height;
    const dpr = window.devicePixelRatio || 1;
    // Pixel budget: never draw more than pixelBudget device pixels, whatever the DPR.
    const budgetRatio = Math.sqrt((this.pixelBudget * this.renderScale) / Math.max(1, width * height));
    const ratio = Math.max(0.5, Math.min(dpr, budgetRatio));
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.fitCamera();
  }

  fitCamera() {
    if (!this.room || !this.width) return;
    const w = this.room.w, h = this.room.h;
    const pitch = THREE.MathUtils.degToRad(63);
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.camera.aspect);
    // Distance that fits the room's width and depth (with a margin for the HUD).
    const dW = (w * 0.5 + 0.6) / Math.tan(hfov / 2);
    const dH = ((h * Math.sin(pitch)) * 0.5 + 1.4) / Math.tan(vfov / 2);
    const d = Math.max(dW, dH) * 1.02;
    this.camBase = new THREE.Vector3(w / 2, Math.sin(pitch) * d, h / 2 + 0.35 + Math.cos(pitch) * d);
    this.camLook = new THREE.Vector3(w / 2, 0, h / 2 + 0.35);
    this.camera.position.copy(this.camBase);
    this.camera.lookAt(this.camLook);
  }

  setShadows(on) {
    if (this.shadows === on) return;
    this.shadows = on;
    this.renderer.shadowMap.enabled = on;
    this.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  }

  // ---- Frame ----
  // `frame` carries interpolated runner positions and the world state to draw.
  draw(frame, dt) {
    this.time += dt;
    const k = 1 - Math.exp(-dt * 14);
    // Doors, lasers, plates.
    if (frame.state) {
      for (const letter in this.doorMeshes) for (const d of this.doorMeshes[letter]) {
        d.target = frame.state.doorOpen[letter] ? 1 : 0;
        d.open += (d.target - d.open) * k;
        d.mesh.position.y = 0.42 - d.open * 0.84;
        d.mesh.visible = d.open < 0.985;
      }
      for (const letter in this.laserMeshes) for (const l of this.laserMeshes[letter]) {
        const off = !!frame.state.laserOff[letter];
        const flicker = frame.alarm ? (Math.sin(this.time * 40) > 0 ? 1 : 0.2) : 0.85 + 0.15 * Math.sin(this.time * 18);
        for (const b of l.beams) {
          if (b.visible === off) b.visible = !off;
          b.material.opacity = flicker * (b.geometry.type === 'PlaneGeometry' ? 0.55 : 0.9);
        }
      }
      for (const letter in this.plateMeshes) {
        const p = this.plateMeshes[letter];
        p.target = frame.pressed && frame.pressed.has(letter) ? 1 : 0;
        p.down += (p.target - p.down) * k;
        p.mesh.position.y = 0.04 - p.down * 0.035;
        p.mat.emissiveIntensity = 0.35 + p.down * 1.6;
      }
    }
    // Runners.
    for (let i = 0; i < frame.runners.length; i++) {
      const fr = frame.runners[i];
      const r = this.runners[i];
      r.group.position.set(fr.x * S, 0, fr.z * S);
      const moving = fr.vx !== 0 || fr.vz !== 0;
      if (moving) {
        const target = Math.atan2(fr.vx, fr.vz);
        let diff = target - r.heading;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        r.heading += diff * (1 - Math.exp(-dt * 18));
        r.phase += dt * 13;
      } else {
        r.phase += (Math.round(r.phase / Math.PI) * Math.PI - r.phase) * k;
      }
      r.rig.rotation.y = r.heading;
      const swing = moving ? Math.sin(r.phase) * 0.7 : Math.sin(r.phase) * 0.7 * 0.2;
      r.legL.rotation.x = swing;
      r.legR.rotation.x = -swing;
      r.rig.position.y = moving ? Math.abs(Math.cos(r.phase)) * 0.05 : 0;
      r.rig.rotation.x = moving ? 0.12 : 0;
      if (r.offScript) {
        const on = Math.sin(this.time * 22) > 0;
        r.mat.emissive.setHex(on ? 0xff2040 : r.baseColor.getHex());
        r.mat.emissiveIntensity = on ? 1.2 : 0.3;
        r.group.position.x += (Math.random() - 0.5) * 0.04;
      }
      r.group.scale.setScalar(fr.scale ?? 1);
    }
    // Loot rides above whoever carries it.
    if (frame.carrier >= 0 && frame.runners[frame.carrier]) {
      const fr = frame.runners[frame.carrier];
      this.loot.position.set(fr.x * S, 1.62 + Math.sin(this.time * 6) * 0.05, fr.z * S);
    } else {
      this.loot.position.set(this.lootHome.x, this.lootHome.y + Math.sin(this.time * 2.4) * 0.08, this.lootHome.z);
    }
    this.loot.rotation.y += dt * 1.8;
    this.lootHalo.position.copy(this.loot.position);
    this.exitBeam.material.opacity = (frame.carrier >= 0 ? 0.22 : 0.1) + Math.sin(this.time * 3) * 0.03;
    // Pulses.
    for (const p of this.pulses) {
      if (!p.mesh.visible) continue;
      p.t += dt * 1.6;
      if (p.t >= 1) { p.mesh.visible = false; continue; }
      p.mesh.scale.setScalar((1 + p.t * 2.4) * p.size);
      p.mesh.material.opacity = (1 - p.t) * 0.9;
    }
    // Camera: a gentle drift toward the live runner, plus shake.
    if (this.camBase) {
      const live = frame.runners[frame.focus ?? frame.runners.length - 1];
      const fx = live ? (live.x * S - this.room.w / 2) * 0.05 : 0;
      const fz = live ? (live.z * S - this.room.h / 2) * 0.04 : 0;
      this.shake = Math.max(0, this.shake - dt * 1.8);
      const s = this.reducedMotion ? 0 : this.shake * this.shake * 0.25;
      const t = this.time;
      this.camera.position.set(
        this.camBase.x + fx + s * Math.sin(t * 37.1),
        this.camBase.y + (frame.zoom || 0) + s * Math.sin(t * 29.3 + 1),
        this.camBase.z + fz,
      );
      this.camera.lookAt(this.camLook.x + fx, 0, this.camLook.z + fz);
    }
    this.renderer.render(this.scene, this.camera);
  }

  addShake(amount) { this.shake = Math.min(1, this.shake + amount); }

  // Compile every material and shadow variant before the player sees a frame.
  warm() {
    for (const r of this.runners) r.group.visible = true;
    for (const letter in this.laserMeshes) for (const l of this.laserMeshes[letter]) for (const b of l.beams) b.visible = true;
    for (const p of this.pulses) p.mesh.visible = true;
    this.renderer.compile(this.scene, this.camera);
    this.renderer.render(this.scene, this.camera);
    for (const p of this.pulses) p.mesh.visible = false;
  }
}

// Colour every vertex of a geometry from its normal.
function paint(g, fn) {
  const n = g.attributes.normal;
  const cols = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    const c = fn(n.getX(i), n.getY(i), n.getZ(i));
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  if (g.index) return g;
  return g;
}

function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeNumberTexture(text) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(8,12,22,0.85)';
  ctx.beginPath();
  ctx.arc(32, 32, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 32, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeLabelSprite(text, color) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(5,8,15,0.9)';
  ctx.strokeText(text, 64, 34);
  ctx.fillStyle = color;
  ctx.fillText(text, 64, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(0.8, 0.4, 1);
  return s;
}
