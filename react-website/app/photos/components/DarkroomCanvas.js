"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const PRINT_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PRINT_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uReveal;
  uniform float uWorkLight;
  uniform vec3 uLightPos;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec4 tex = texture2D(uMap, vUv);

    float d = distance(vWorldPos.xy, uLightPos.xy);
    float spot = clamp(1.22 - d * 0.11, 0.36, 1.18);

    // Authentic OC / red darkroom safelight illumination
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 redLit = vec3(
      pow(luma, 0.90) * 1.06 + 0.045,
      pow(luma, 1.50) * 0.20 + 0.008,
      pow(luma, 1.70) * 0.13 + 0.006
    ) * spot;

    vec3 trueColor = tex.rgb * mix(1.0, 1.04, uWorkLight);
    float mixAmt = clamp(max(uReveal, uWorkLight), 0.0, 1.0);
    vec3 finalCol = mix(redLit, trueColor, mixAmt);

    // Subtle vignette only under red safelight; zero darkening when viewing true color
    vec2 edge = abs(vUv - 0.5) * 2.0;
    float vig = 1.0 - smoothstep(0.88, 1.02, max(edge.x, edge.y)) * (0.14 * (1.0 - mixAmt));

    gl_FragColor = vec4(finalCol * vig, 1.0);
  }
`;

const CONE_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CONE_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float vertical = smoothstep(0.0, 0.96, vUv.y);
    float radial = sin(vUv.x * 3.14159265);
    gl_FragColor = vec4(uColor, vertical * radial * uOpacity);
  }
`;

const LIQUID_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LIQUID_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uTint;
  varying vec2 vUv;
  void main() {
    float w1 = sin(vUv.x * 16.0 + uTime * 1.4) * cos(vUv.y * 12.0 - uTime * 1.1);
    float w2 = sin((vUv.x + vUv.y) * 22.0 - uTime * 1.9);
    float shimmer = 0.5 + 0.5 * (w1 * 0.6 + w2 * 0.4);
    vec3 base = uTint * (0.28 + shimmer * 0.24);
    gl_FragColor = vec4(base, 0.92);
  }
`;

function getSameOriginPrint(url, width = 1080, quality = 90) {
  return `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=${quality}`;
}

function createDustTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTimerTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex };
}

function drawTimer(ctx, text, isWorkLight) {
  ctx.fillStyle = "#100c0b";
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = "#2b201e";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = isWorkLight ? "#c9a45a" : "#e5392a";
  ctx.font = "600 44px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 52);
}

export default function DarkroomCanvas({
  trips,
  workLight,
  focusedIdx,
  targetWalkIdx,
  onHoverTrip,
  onFocusTrip,
  onOpenTrip,
  onToggleLight,
}) {
  const hostRef = useRef(null);
  const workLightRef = useRef(workLight);
  const focusedIdxRef = useRef(focusedIdx);
  const onHoverRef = useRef(onHoverTrip);
  const onFocusRef = useRef(onFocusTrip);
  const onOpenRef = useRef(onOpenTrip);
  const onToggleLightRef = useRef(onToggleLight);
  const walkTargetXRef = useRef(0);
  const printPositionsRef = useRef([]);
  const [webglFailed, setWebglFailed] = useState(false);

  workLightRef.current = workLight;
  focusedIdxRef.current = focusedIdx;
  onHoverRef.current = onHoverTrip;
  onFocusRef.current = onFocusTrip;
  onOpenRef.current = onOpenTrip;
  onToggleLightRef.current = onToggleLight;

  // Respond when user clicks a trip pill in the scrubber strip
  useEffect(() => {
    if (targetWalkIdx == null) return;
    const x = printPositionsRef.current[targetWalkIdx];
    if (typeof x === "number") {
      walkTargetXRef.current = x;
    }
  }, [targetWalkIdx]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const safelightBg = new THREE.Color(0x080404);
    const worklightBg = new THREE.Color(0x12100d);
    const currentBg = safelightBg.clone();
    scene.background = currentBg;
    scene.fog = new THREE.FogExp2(0x080404, 0.052);

    const camera = new THREE.PerspectiveCamera(
      44,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      60
    );
    camera.position.set(0, 0.05, 7.6);

    // ─── Dynamic room dimensions that scale smoothly as trips grow ──────────
    const PRINT_SPACING = 2.55;
    const count = Math.max(trips.length, 1);
    const printsSpan = (count - 1) * PRINT_SPACING;
    const lineHalf = Math.max(5.8, printsSpan / 2 + 2.4);
    const roomWidth = lineHalf * 2 + 8;
    const roomHeight = 6.8;
    const roomDepth = 10.5;
    const maxWalkX = Math.max(2.2, printsSpan / 2 + 0.6);

    // ─── Architectural Darkroom Shell (walls, floor, ceiling rafters) ───────
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x150f0e,
      roughness: 0.94,
      metalness: 0.04,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x100c0b,
      roughness: 0.72,
      metalness: 0.14,
    });
    const beamMat = new THREE.MeshStandardMaterial({
      color: 0x1b1412,
      roughness: 0.88,
      metalness: 0.08,
    });

    // Back wall
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(roomWidth, roomHeight),
      wallMat
    );
    backWall.position.set(0, 0.6, -2.9);
    scene.add(backWall);

    // Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(roomWidth, roomDepth),
      floorMat
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -2.45, 2.2);
    scene.add(floor);

    // Ceiling
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(roomWidth, roomDepth),
      beamMat
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 3.65, 2.2);
    scene.add(ceiling);

    // Side walls closing the room
    const sideWallGeo = new THREE.PlaneGeometry(roomDepth, roomHeight);
    const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-roomWidth / 2, 0.6, 2.2);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(roomWidth / 2, 0.6, 2.2);
    scene.add(rightWall);

    // Ceiling rafters running front-to-back along the corridor
    const rafterGeo = new THREE.BoxGeometry(0.18, 0.24, roomDepth);
    for (let rx = -roomWidth / 2 + 2; rx <= roomWidth / 2 - 2; rx += 3.6) {
      const rafter = new THREE.Mesh(rafterGeo, beamMat);
      rafter.position.set(rx, 3.52, 2.0);
      scene.add(rafter);
    }

    // ─── Darkroom Workbench + Chemical Trays + 35mm Enlarger ────────────────
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0x1a1311,
      roughness: 0.85,
      metalness: 0.08,
    });
    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(roomWidth - 1.5, 0.14, 1.9),
      benchMat
    );
    benchTop.position.set(0, -1.55, -1.85);
    scene.add(benchTop);

    const benchFront = new THREE.Mesh(
      new THREE.BoxGeometry(roomWidth - 1.8, 0.9, 1.7),
      new THREE.MeshStandardMaterial({ color: 0x110c0b, roughness: 0.95 })
    );
    benchFront.position.set(0, -2.02, -1.9);
    scene.add(benchFront);

    // Three darkroom chemical developing trays (Developer · Stop · Fixer)
    const trayMat = new THREE.MeshStandardMaterial({
      color: 0x261d1b,
      roughness: 0.55,
      metalness: 0.2,
    });
    const liquidMat = new THREE.ShaderMaterial({
      vertexShader: LIQUID_VERTEX_SHADER,
      fragmentShader: LIQUID_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uTint: { value: new THREE.Color(0xd93829) },
      },
      transparent: true,
    });

    const trayOffsets = [-2.2, 0, 2.2];
    trayOffsets.forEach((tx) => {
      const trayGroup = new THREE.Group();
      trayGroup.position.set(tx, -1.44, -1.65);

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 1.05), trayMat);
      trayGroup.add(base);

      // Subtle rim walls
      const rimLong = new THREE.BoxGeometry(1.55, 0.14, 0.05);
      const rimShort = new THREE.BoxGeometry(0.05, 0.14, 1.05);
      const r1 = new THREE.Mesh(rimLong, trayMat);
      r1.position.set(0, 0.05, 0.5);
      const r2 = new THREE.Mesh(rimLong, trayMat);
      r2.position.set(0, 0.05, -0.5);
      const r3 = new THREE.Mesh(rimShort, trayMat);
      r3.position.set(-0.75, 0.05, 0);
      const r4 = new THREE.Mesh(rimShort, trayMat);
      r4.position.set(0.75, 0.05, 0);
      trayGroup.add(r1, r2, r3, r4);

      const liquid = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.92), liquidMat);
      liquid.rotation.x = -Math.PI / 2;
      liquid.position.y = 0.085;
      trayGroup.add(liquid);

      scene.add(trayGroup);
    });

    // Vintage 35mm Film Enlarger on the left end of the bench
    const enlarger = new THREE.Group();
    const enlargerX = -lineHalf + 1.0;
    enlarger.position.set(enlargerX, -1.48, -1.75);
    const metalDark = new THREE.MeshStandardMaterial({
      color: 0x24201f,
      roughness: 0.45,
      metalness: 0.65,
    });
    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.08, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x2a1f1a, roughness: 0.8 })
    );
    enlarger.add(baseboard);

    const easelPaper = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x3b2a26, roughness: 0.9 })
    );
    easelPaper.rotation.x = -Math.PI / 2;
    easelPaper.position.set(0.08, 0.045, 0.08);
    enlarger.add(easelPaper);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.85, 12), metalDark);
    col.position.set(-0.36, 0.94, -0.32);
    col.rotation.z = -0.08;
    enlarger.add(col);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.42), metalDark);
    head.position.set(0.04, 1.48, 0.04);
    enlarger.add(head);

    const bellows = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 4), metalDark);
    bellows.rotation.x = Math.PI;
    bellows.rotation.y = Math.PI / 4;
    bellows.position.set(0.04, 1.08, 0.04);
    enlarger.add(bellows);

    const enlargerBeamMat = new THREE.ShaderMaterial({
      vertexShader: CONE_VERTEX_SHADER,
      fragmentShader: CONE_FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: new THREE.Color(0xe55336) },
        uOpacity: { value: 0.16 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const enlargerBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.92, 20, 1, true),
      enlargerBeamMat
    );
    enlargerBeam.position.set(0.04, 0.5, 0.04);
    enlarger.add(enlargerBeam);
    scene.add(enlarger);

    // Chemical bottles on the right end of the workbench
    const bottleMat = new THREE.MeshStandardMaterial({
      color: 0x2d1b14,
      roughness: 0.3,
      metalness: 0.15,
    });
    const bottlesX = lineHalf - 1.1;
    [0, 0.34, 0.66].forEach((bx, bi) => {
      const h = 0.56 + (bi % 2) * 0.14;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, h, 14), bottleMat);
      b.position.set(bottlesX + bx - 0.3, -1.48 + h / 2, -1.85 + (bi % 2) * 0.16);
      scene.add(b);
    });

    // Glowing darkroom exposure timer on back wall
    const timer = createTimerTexture();
    drawTimer(timer.ctx, "00:18", workLightRef.current);
    const timerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 0.33),
      new THREE.MeshBasicMaterial({ map: timer.tex })
    );
    timerMesh.position.set(enlargerX + 1.5, -0.35, -2.84);
    scene.add(timerMesh);

    // ─── Overhead Hanging Safelights (always centered + auto-scaled to room width) ──
    const rawCount = Math.max(3, Math.ceil(count / 2));
    const lampCount = Math.min(7, rawCount % 2 === 0 ? rawCount + 1 : rawCount);
    const lampPivots = [];
    const bulbHitTargets = [];
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xe5392a });
    const hoodMat = new THREE.MeshStandardMaterial({
      color: 0x1b1514,
      roughness: 0.65,
      metalness: 0.45,
      side: THREE.DoubleSide,
    });
    const coneMat = new THREE.ShaderMaterial({
      vertexShader: CONE_VERTEX_SHADER,
      fragmentShader: CONE_FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: new THREE.Color(0xd93829) },
        uOpacity: { value: 0.13 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    for (let li = 0; li < lampCount; li++) {
      const lx =
        lampCount === 1
          ? 0
          : -lineHalf * 0.72 + (li / (lampCount - 1)) * (lineHalf * 1.44);
      const pivot = new THREE.Group();
      pivot.position.set(lx, 3.35, 0.25);
      scene.add(pivot);

      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 1.05, 8),
        beamMat
      );
      cord.position.y = -0.52;
      pivot.add(cord);

      const hood = new THREE.Mesh(
        new THREE.ConeGeometry(0.36, 0.26, 24, 1, true),
        hoodMat
      );
      hood.position.y = -1.06;
      pivot.add(hood);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        bulbMat
      );
      bulb.position.y = -1.12;
      bulb.userData = { kind: "lamp" };
      pivot.add(bulb);
      bulbHitTargets.push(bulb);

      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(3.8, 6.2, 32, 1, true),
        coneMat
      );
      cone.position.y = -4.22;
      pivot.add(cone);

      lampPivots.push({ pivot, baseX: lx, phase: li * 1.4 });
    }

    // Dynamic lights that track the active viewing zone
    const ambient = new THREE.AmbientLight(0x3a1412, 0.8);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xe5392a, 8.5, 18, 1.45);
    keyLight.position.set(0, 2.2, 1.8);
    scene.add(keyLight);

    const benchBounce = new THREE.PointLight(0xd93829, 3.8, 12, 1.5);
    benchBounce.position.set(0, -0.8, -0.9);
    scene.add(benchBounce);

    // ─── Curved Hanging Drying Wire (expands automatically for N trips) ──────
    const wirePoints = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const x = -lineHalf + t * (lineHalf * 2);
      const sag = Math.sin(t * Math.PI) * -0.28;
      wirePoints.push(new THREE.Vector3(x, 1.38 + sag, 0));
    }
    const wireCurve = new THREE.CatmullRomCurve3(wirePoints);
    const wireMesh = new THREE.Mesh(
      new THREE.TubeGeometry(wireCurve, 48, 0.012, 6, false),
      new THREE.MeshStandardMaterial({
        color: 0x6b605b,
        roughness: 0.35,
        metalness: 0.85,
      })
    );
    scene.add(wireMesh);

    // ─── Hanging 35mm Film Prints along the wire ────────────────────────────
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const clipGeo = new THREE.BoxGeometry(0.11, 0.24, 0.08);
    const clipMat = new THREE.MeshStandardMaterial({
      color: 0x57443a,
      roughness: 0.72,
    });
    const unitPlaneGeo = new THREE.PlaneGeometry(1, 1);
    const backingMat = new THREE.MeshStandardMaterial({
      color: 0x1a1412,
      roughness: 0.88,
    });

    // Compute balanced 3D print dimensions preserving exact natural aspect ratio
    const fitPrintSize = (aspect) => {
      const safeAspect = Math.max(0.5, Math.min(2.2, aspect || 1.5));
      const area = 2.55;
      let w = Math.sqrt(area * safeAspect);
      let h = w / safeAspect;
      if (w > 2.15) {
        w = 2.15;
        h = w / safeAspect;
      }
      if (h > 2.05) {
        h = 2.05;
        w = h * safeAspect;
      }
      return { w, h };
    };

    const printEntries = [];
    const printHitTargets = [];
    const xs = [];

    trips.forEach((trip, idx) => {
      const worldX = -printsSpan / 2 + idx * PRINT_SPACING;
      xs.push(worldX);
      const u = THREE.MathUtils.clamp((worldX + lineHalf) / (lineHalf * 2), 0.06, 0.94);
      const anchor = wireCurve.getPoint(u);

      const pivot = new THREE.Group();
      pivot.position.set(worldX, anchor.y, idx % 2 === 0 ? 0.14 : -0.14);
      scene.add(pivot);

      const clip = new THREE.Mesh(clipGeo, clipMat);
      clip.position.set(0, -0.04, 0.03);
      pivot.add(clip);

      // Use real server-supplied coverAspect on frame 0 (no stretch flash)
      const initialSize = fitPrintSize(trip.coverAspect || 1.5);
      const borderX = 0.14;
      const borderY = 0.16;

      const backing = new THREE.Mesh(unitPlaneGeo, backingMat);
      backing.scale.set(initialSize.w + borderX, initialSize.h + borderY, 1);
      backing.position.set(0, -(initialSize.h + borderY) / 2 - 0.06, -0.01);
      pivot.add(backing);

      const entry = {
        trip,
        idx,
        worldX,
        pivot,
        mat: null,
        tex: null,
        w: initialSize.w + borderX,
        h: initialSize.h + borderY,
        centerYOffset: -(initialSize.h + borderY) / 2 - 0.06,
        baseZ: pivot.position.z,
        baseRotZ: (idx % 2 === 0 ? -1 : 1) * (0.02 + (idx % 3) * 0.008),
        phase: idx * 1.15,
        reveal: 0,
      };

      const photoMesh = new THREE.Mesh(unitPlaneGeo);
      photoMesh.scale.set(initialSize.w, initialSize.h, 1);
      photoMesh.position.set(0, -(initialSize.h + borderY) / 2 - 0.05, 0.01);

      const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const applyTextureProps = (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.anisotropy = maxAniso;
        return t;
      };
      const syncPrintAspect = (loadedTex) => {
        const img = loadedTex.image;
        const iw = img?.naturalWidth || img?.width;
        const ih = img?.naturalHeight || img?.height;
        if (!iw || !ih) return;
        const { w, h } = fitPrintSize(iw / ih);
        const yOff = -(h + borderY) / 2 - 0.06;
        photoMesh.scale.set(w, h, 1);
        photoMesh.position.y = yOff + 0.01;
        backing.scale.set(w + borderX, h + borderY, 1);
        backing.position.y = yOff;
        entry.w = w + borderX;
        entry.h = h + borderY;
        entry.centerYOffset = yOff;
      };
      const tex = applyTextureProps(
        loader.load(
          getSameOriginPrint(trip.cover, 1080, 90),
          syncPrintAspect,
          undefined,
          () => {
            if (!trip.thumb) return;
            const fallbackTex = applyTextureProps(
              loader.load(getSameOriginPrint(trip.thumb, 828, 90), syncPrintAspect)
            );
            if (entry.mat) {
              entry.mat.uniforms.uMap.value = fallbackTex;
              entry.tex = fallbackTex;
            }
          }
        )
      );

      const mat = new THREE.ShaderMaterial({
        vertexShader: PRINT_VERTEX_SHADER,
        fragmentShader: PRINT_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: tex },
          uReveal: { value: 0 },
          uWorkLight: { value: workLightRef.current ? 1 : 0 },
          uLightPos: { value: new THREE.Vector3(0, 2.2, 1.8) },
        },
      });

      photoMesh.material = mat;
      photoMesh.userData = { kind: "print", trip, idx };
      pivot.add(photoMesh);

      entry.mat = mat;
      entry.tex = tex;

      printHitTargets.push(photoMesh);
      printEntries.push(entry);
    });
    printPositionsRef.current = xs;

    // ─── Floating Darkroom Dust Motes ────────────────────────────────────────
    const dustCount = 120;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * (roomWidth - 4);
      dustPositions[i * 3 + 1] = -2.0 + Math.random() * 5.2;
      dustPositions[i * 3 + 2] = -2.2 + Math.random() * 5.5;
      dustSpeeds[i] = 0.08 + Math.random() * 0.14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustTex = createDustTexture();
    const dustMat = new THREE.PointsMaterial({
      color: 0xe66558,
      map: dustTex,
      size: 0.065,
      transparent: true,
      opacity: 0.42,
      alphaTest: 0.01,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ─── Walk, Drag, Keyboard & Raycasting Interactions ──────────────────────
    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let hoveredIdx = -1;
    let hoveredLamp = false;
    let pointerInside = false;

    let isDragging = false;
    let dragMoved = 0;
    let dragStartX = 0;
    let dragBaseWalkX = 0;
    let currentCamX = 0;
    let currentCamY = 0.05;
    let currentCamZ = 7.6;
    let baseCamZ = 7.6;
    let baseCamY = 0.05;
    const lookTarget = new THREE.Vector3(0, -0.05, 0);

    const clampWalk = (x) => THREE.MathUtils.clamp(x, -maxWalkX, maxWalkX);

    const updatePointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerInside = true;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        dragMoved = Math.max(dragMoved, Math.abs(dx));
        if (focusedIdxRef.current === null) {
          walkTargetXRef.current = clampWalk(dragBaseWalkX - dx * 0.015);
        }
      }
    };

    const handleDown = (e) => {
      if (e.button !== 0) return;
      isDragging = true;
      dragMoved = 0;
      dragStartX = e.clientX;
      dragBaseWalkX = walkTargetXRef.current;
      renderer.domElement.style.cursor = "grabbing";
    };

    const handleUp = () => {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor =
        hoveredIdx >= 0 || hoveredLamp ? "pointer" : "grab";

      // Click (not drag)
      if (dragMoved < 6) {
        raycaster.setFromCamera(pointer, camera);
        const allHits = raycaster.intersectObjects(
          [...bulbHitTargets, ...printHitTargets],
          false
        );
        if (allHits.length > 0) {
          const hit = allHits[0].object.userData;
          if (hit.kind === "lamp") {
            onToggleLightRef.current?.();
            return;
          }
          if (hit.kind === "print") {
            if (focusedIdxRef.current === hit.idx) {
              // Second click on focused print opens full roll
              onOpenRef.current?.(hit.trip);
            } else {
              walkTargetXRef.current = clampWalk(printEntries[hit.idx].worldX);
              onFocusRef.current?.(hit.idx);
            }
            return;
          }
        } else if (focusedIdxRef.current !== null) {
          // Clicking darkroom background steps back out
          onFocusRef.current?.(null);
        }
      }
    };

    const handleLeave = () => {
      pointerInside = false;
      isDragging = false;
      if (hoveredIdx !== -1) {
        hoveredIdx = -1;
        onHoverRef.current?.(null);
      }
      hoveredLamp = false;
      renderer.domElement.style.cursor = "grab";
    };

    const handleWheel = (e) => {
      // Only capture horizontal scroll or Shift+wheel so vertical scroll to Contact Sheet stays natural
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault();
        if (focusedIdxRef.current === null) {
          const delta = Math.abs(e.deltaX) > 0 ? e.deltaX : e.deltaY;
          walkTargetXRef.current = clampWalk(walkTargetXRef.current + delta * 0.006);
        }
      }
    };

    const handleKey = (e) => {
      if (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA") return;
      if (e.key === "l" || e.key === "L") {
        onToggleLightRef.current?.();
      } else if (e.key === "Escape" && focusedIdxRef.current !== null) {
        onFocusRef.current?.(null);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        if (focusedIdxRef.current !== null) {
          const next = Math.min(printEntries.length - 1, focusedIdxRef.current + 1);
          walkTargetXRef.current = clampWalk(printEntries[next].worldX);
          onFocusRef.current?.(next);
        } else {
          walkTargetXRef.current = clampWalk(walkTargetXRef.current + 1.8);
        }
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        if (focusedIdxRef.current !== null) {
          const prev = Math.max(0, focusedIdxRef.current - 1);
          walkTargetXRef.current = clampWalk(printEntries[prev].worldX);
          onFocusRef.current?.(prev);
        } else {
          walkTargetXRef.current = clampWalk(walkTargetXRef.current - 1.8);
        }
      } else if (e.key === "Enter" && focusedIdxRef.current !== null) {
        const entry = printEntries[focusedIdxRef.current];
        if (entry) onOpenRef.current?.(entry.trip);
      }
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointermove", updatePointer, { passive: true });
    renderer.domElement.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointerup", handleUp);
    renderer.domElement.addEventListener("pointerleave", handleLeave);
    renderer.domElement.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKey);

    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth;
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      baseCamZ = w < 640 ? 9.6 : w < 1024 ? 8.4 : 7.4;
      // Lift camera target slightly on portrait phones so the center safelight bulb sits cleanly below top controls
      baseCamY = w < 640 ? 0.55 : 0.05;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();

    const ro = new ResizeObserver(handleResize);
    ro.observe(host);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    // ─── Animation Loop ──────────────────────────────────────────────────────
    let rafId = 0;
    let lastRender = 0;
    let lastTimerSec = -1;
    let workFactor = workLightRef.current ? 1 : 0;

    const redColor = new THREE.Color(0xe5392a);
    const warmColor = new THREE.Color(0xf6ead3);
    const redAmbient = new THREE.Color(0x3a1412);
    const warmAmbient = new THREE.Color(0x5a5248);
    const redDust = new THREE.Color(0xe66558);
    const warmDust = new THREE.Color(0xd8ccb8);

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (!inView || document.hidden) return;

      const minInterval = pointerInside || isDragging ? 16 : 33;
      if (now - lastRender < minInterval) return;
      lastRender = now;

      const t = now * 0.001;
      const targetWork = workLightRef.current ? 1 : 0;
      workFactor += (targetWork - workFactor) * 0.08;

      // Live ticking darkroom exposure clock (updates 1x/sec)
      const sec = Math.floor(t) % 60;
      if (sec !== lastTimerSec) {
        lastTimerSec = sec;
        const mm = String(Math.floor(t / 60) % 10).padStart(2, "0");
        const ss = String(sec).padStart(2, "0");
        drawTimer(timer.ctx, `${mm}:${ss}`, workFactor > 0.5);
        timer.tex.needsUpdate = true;
      }

      // Smooth lighting transitions
      currentBg.lerpColors(safelightBg, worklightBg, workFactor);
      scene.fog.color.copy(currentBg);
      bulbMat.color.lerpColors(redColor, warmColor, workFactor);
      keyLight.color.lerpColors(redColor, warmColor, workFactor);
      keyLight.intensity = 8.5 + workFactor * 4.5;
      benchBounce.color.lerpColors(redColor, warmColor, workFactor);
      benchBounce.intensity = 3.8 + workFactor * 2.2;
      ambient.color.lerpColors(redAmbient, warmAmbient, workFactor);
      ambient.intensity = 0.8 + workFactor * 0.9;
      const isFocused = focusedIdxRef.current !== null;
      coneMat.uniforms.uColor.value.lerpColors(redColor, warmColor, workFactor);
      const targetConeOpacity = isFocused
        ? 0.025
        : 0.13 - workFactor * 0.075;
      coneMat.uniforms.uOpacity.value +=
        (targetConeOpacity - coneMat.uniforms.uOpacity.value) * 0.1;
      enlargerBeamMat.uniforms.uColor.value.lerpColors(redColor, warmColor, workFactor);
      liquidMat.uniforms.uTime.value = t;
      liquidMat.uniforms.uTint.value.lerpColors(redColor, warmColor, workFactor);
      dustMat.color.lerpColors(redDust, warmDust, workFactor);
      dustMat.opacity = isFocused ? 0.12 : 0.42 - workFactor * 0.18;

      // Damped pointer look-around
      const targetPx = pointerInside ? pointer.x : Math.sin(t * 0.28) * 0.14;
      const targetPy = pointerInside ? pointer.y : 0;
      smoothPointer.x += (targetPx - smoothPointer.x) * 0.06;
      smoothPointer.y += (targetPy - smoothPointer.y) * 0.06;

      // Camera target: either walking the room or stepped up close to focused print
      const focusIdx = focusedIdxRef.current;
      let goalCamX = walkTargetXRef.current + (prefersReduced ? 0 : smoothPointer.x * 0.42);
      let goalCamY = baseCamY + (prefersReduced ? 0 : smoothPointer.y * 0.18);
      let goalCamZ = baseCamZ;
      let goalLookX = walkTargetXRef.current + (prefersReduced ? 0 : smoothPointer.x * 0.65);
      let goalLookY = baseCamY - 0.13 + (prefersReduced ? 0 : smoothPointer.y * 0.25);

      if (focusIdx !== null && printEntries[focusIdx]) {
        const entry = printEntries[focusIdx];
        const printCenterY = entry.pivot.position.y + entry.centerYOffset;
        const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distForHeight = entry.h / (2 * tanHalfFov * 0.62);
        const distForWidth =
          entry.w / (2 * tanHalfFov * Math.max(camera.aspect, 0.45) * 0.84);
        const printZ = entry.baseZ + 0.65;
        goalCamX = entry.worldX + (prefersReduced ? 0 : smoothPointer.x * 0.08);
        goalCamY = printCenterY + (prefersReduced ? 0 : smoothPointer.y * 0.05);
        goalCamZ = printZ + Math.max(2.6, distForHeight, distForWidth);
        goalLookX = entry.worldX;
        goalLookY = printCenterY;
      }

      currentCamX += (goalCamX - currentCamX) * 0.085;
      currentCamY += (goalCamY - currentCamY) * 0.085;
      currentCamZ += (goalCamZ - currentCamZ) * 0.085;
      lookTarget.x += (goalLookX - lookTarget.x) * 0.1;
      lookTarget.y += (goalLookY - lookTarget.y) * 0.1;

      camera.position.set(currentCamX, currentCamY, currentCamZ);
      camera.lookAt(lookTarget);

      // Move active point lights with viewer zone so even 20+ trip corridors stay evenly lit
      keyLight.position.set(currentCamX + smoothPointer.x * 2.2, 2.2, 1.9);
      benchBounce.position.set(currentCamX, -0.8, -0.9);

      // Gentle swing on overhead safelights
      if (!prefersReduced) {
        lampPivots.forEach(({ pivot, phase }) => {
          pivot.rotation.z = smoothPointer.x * 0.12 + Math.sin(t * 0.5 + phase) * 0.015;
          pivot.rotation.x = -smoothPointer.y * 0.04;
        });
      }

      // Raycast hover over prints & overhead safelight bulbs
      if (pointerInside && !isDragging) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(
          [...bulbHitTargets, ...printHitTargets],
          false
        );
        const top = hits.length > 0 ? hits[0].object.userData : null;
        const nextLamp = top?.kind === "lamp";
        const nextIdx = top?.kind === "print" ? top.idx : -1;

        if (nextIdx !== hoveredIdx || nextLamp !== hoveredLamp) {
          hoveredIdx = nextIdx;
          hoveredLamp = nextLamp;
          renderer.domElement.style.cursor =
            nextIdx >= 0 || nextLamp ? "pointer" : "grab";
          onHoverRef.current?.(
            nextIdx >= 0 ? printEntries[nextIdx].trip : null
          );
        }
      }

      // Animate hanging prints
      for (let i = 0; i < printEntries.length; i++) {
        const entry = printEntries[i];
        const isActive = i === hoveredIdx || i === focusIdx;
        const targetReveal = isActive ? 1 : 0;
        entry.reveal += (targetReveal - entry.reveal) * 0.12;

        entry.mat.uniforms.uReveal.value = entry.reveal;
        entry.mat.uniforms.uWorkLight.value = workFactor;
        entry.mat.uniforms.uLightPos.value.copy(keyLight.position);

        const targetZ =
          i === focusIdx
            ? entry.baseZ + 0.65
            : i === hoveredIdx
            ? entry.baseZ + 0.42
            : entry.baseZ;
        entry.pivot.position.z += (targetZ - entry.pivot.position.z) * 0.12;

        if (!prefersReduced) {
          const sway = Math.sin(t * 0.85 + entry.phase) * 0.015;
          const targetRotZ = isActive ? 0 : entry.baseRotZ + sway;
          const targetRotX = isActive
            ? -0.02
            : Math.cos(t * 0.65 + entry.phase) * 0.022;
          entry.pivot.rotation.z += (targetRotZ - entry.pivot.rotation.z) * 0.1;
          entry.pivot.rotation.x += (targetRotX - entry.pivot.rotation.x) * 0.1;
        }
      }

      // Drift dust motes
      if (!prefersReduced) {
        const pos = dustGeo.attributes.position.array;
        for (let i = 0; i < dustCount; i++) {
          pos[i * 3 + 1] += dustSpeeds[i] * 0.0055;
          pos[i * 3] += Math.sin(t * 0.35 + i) * 0.0012;
          if (pos[i * 3 + 1] > 3.1) pos[i * 3 + 1] = -2.0;
        }
        dustGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener("pointermove", updatePointer);
      renderer.domElement.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      renderer.domElement.removeEventListener("pointerleave", handleLeave);
      renderer.domElement.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKey);
      printEntries.forEach((e) => {
        e.tex.dispose();
        e.mat.dispose();
      });
      timer.tex.dispose();
      clipGeo.dispose();
      clipMat.dispose();
      unitPlaneGeo.dispose();
      backingMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      dustTex.dispose();
      coneMat.dispose();
      enlargerBeamMat.dispose();
      liquidMat.dispose();
      wallMat.dispose();
      floorMat.dispose();
      beamMat.dispose();
      benchMat.dispose();
      trayMat.dispose();
      metalDark.dispose();
      bottleMat.dispose();
      hoodMat.dispose();
      bulbMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [trips]);

  if (webglFailed) {
    return (
      <div
        className="w-full h-full flex items-center justify-center bg-[#090505] text-[#b58d88] text-[15px]"
        role="img"
        aria-label="35mm film darkroom"
      >
        Browse all film rolls in the contact sheet below.
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="w-full h-full select-none"
      style={{ touchAction: "pan-y" }}
      aria-label="Interactive walkable 3D red-safelight darkroom"
    />
  );
}
