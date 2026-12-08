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

    // Distance falloff from swinging safelight
    float d = distance(vWorldPos.xy, uLightPos.xy);
    float spot = clamp(1.18 - d * 0.14, 0.34, 1.15);

    // Authentic darkroom red safelight grade (preserves tonal depth)
    float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 redLit = vec3(
      pow(luma, 0.92) * 1.02 + 0.04,
      pow(luma, 1.48) * 0.21 + 0.008,
      pow(luma, 1.65) * 0.14 + 0.006
    ) * spot;

    // Subtle warm tungsten viewing lamp under work light
    vec3 trueColor = tex.rgb * mix(1.0, 1.03, uWorkLight);

    float mixAmt = clamp(max(uReveal, uWorkLight), 0.0, 1.0);
    vec3 finalCol = mix(redLit, trueColor, mixAmt);

    // Soft vignette inside print edge
    vec2 edge = abs(vUv - 0.5) * 2.0;
    float vig = 1.0 - smoothstep(0.86, 1.02, max(edge.x, edge.y)) * 0.16;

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
    // Fade smoothly from lamp apex (vUv.y = 1) down toward floor (vUv.y = 0)
    float vertical = smoothstep(0.0, 0.95, vUv.y);
    float softEdge = sin(vUv.x * 3.14159265);
    float alpha = vertical * softEdge * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function getSameOriginThumb(url) {
  return `/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`;
}

export default function DarkroomCanvas({
  trips,
  workLight,
  onHoverTrip,
  onSelectTrip,
}) {
  const hostRef = useRef(null);
  const workLightRef = useRef(workLight);
  const onHoverRef = useRef(onHoverTrip);
  const onSelectRef = useRef(onSelectTrip);
  const [webglFailed, setWebglFailed] = useState(false);

  workLightRef.current = workLight;
  onHoverRef.current = onHoverTrip;
  onSelectRef.current = onSelectTrip;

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
    const safelightBg = new THREE.Color(0x090505);
    const worklightBg = new THREE.Color(0x110f0d);
    const currentBg = safelightBg.clone();
    scene.background = currentBg;
    scene.fog = new THREE.FogExp2(0x090505, 0.068);

    const camera = new THREE.PerspectiveCamera(
      38,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0.12, 8.6);

    // ─── Overhead hanging safelight fixture ──────────────────────────────────
    const lampPivot = new THREE.Group();
    lampPivot.position.set(0, 3.05, 0.45);
    scene.add(lampPivot);

    const cordMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.9, 8),
      new THREE.MeshBasicMaterial({ color: 0x261d1b })
    );
    cordMesh.position.y = -0.45;
    lampPivot.add(cordMesh);

    const hoodMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.24, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x1a1514,
        roughness: 0.7,
        metalness: 0.4,
        side: THREE.DoubleSide,
      })
    );
    hoodMesh.position.y = -0.92;
    lampPivot.add(hoodMesh);

    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xe5392a });
    const bulbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      bulbMat
    );
    bulbMesh.position.y = -0.98;
    lampPivot.add(bulbMesh);

    // Volumetric light cone
    const coneMat = new THREE.ShaderMaterial({
      vertexShader: CONE_VERTEX_SHADER,
      fragmentShader: CONE_FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: new THREE.Color(0xd93829) },
        uOpacity: { value: 0.14 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const coneMesh = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 5.4, 32, 1, true),
      coneMat
    );
    coneMesh.position.y = -3.72;
    lampPivot.add(coneMesh);

    // Scene lights (for subtle metal clips, frames & back wall)
    const ambient = new THREE.AmbientLight(0x3a1412, 0.75);
    scene.add(ambient);

    const pointLight = new THREE.PointLight(0xe5392a, 6.5, 14, 1.5);
    pointLight.position.set(0, 1.9, 1.6);
    scene.add(pointLight);

    // Subtle darkroom back wall plane for spatial depth
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x140e0d,
      roughness: 0.95,
      metalness: 0.05,
    });
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), wallMat);
    wallMesh.position.set(0, 0, -2.4);
    scene.add(wallMesh);

    // ─── Hanging drying wire (catenary curve) ────────────────────────────────
    const wirePoints = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = -6.8 + t * 13.6;
      const sag = Math.sin(t * Math.PI) * -0.26;
      wirePoints.push(new THREE.Vector3(x, 1.18 + sag, 0));
    }
    const wireCurve = new THREE.CatmullRomCurve3(wirePoints);
    const wireMesh = new THREE.Mesh(
      new THREE.TubeGeometry(wireCurve, 32, 0.011, 6, false),
      new THREE.MeshStandardMaterial({
        color: 0x5c524d,
        roughness: 0.4,
        metalness: 0.8,
      })
    );
    scene.add(wireMesh);

    // ─── 6 Hanging 35mm film prints ──────────────────────────────────────────
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const clipGeo = new THREE.BoxGeometry(0.11, 0.24, 0.08);
    const clipMat = new THREE.MeshStandardMaterial({
      color: 0x4b3b33,
      roughness: 0.75,
    });
    const backingGeo = new THREE.PlaneGeometry(1.56, 1.98);
    const backingMat = new THREE.MeshStandardMaterial({
      color: 0x191412,
      roughness: 0.9,
    });
    const photoGeo = new THREE.PlaneGeometry(1.42, 1.78);

    const printEntries = [];
    const hitTargets = [];
    const count = trips.length;

    trips.forEach((trip, idx) => {
      const u = count > 1 ? 0.14 + (idx / (count - 1)) * 0.72 : 0.5;
      const anchor = wireCurve.getPoint(u);

      const pivot = new THREE.Group();
      pivot.position.set(anchor.x, anchor.y, (idx % 2 === 0 ? 0.12 : -0.14));
      scene.add(pivot);

      const clip = new THREE.Mesh(clipGeo, clipMat);
      clip.position.set(0, -0.04, 0.03);
      pivot.add(clip);

      const backing = new THREE.Mesh(backingGeo, backingMat);
      backing.position.set(0, -1.08, -0.01);
      pivot.add(backing);

      const tex = loader.load(getSameOriginThumb(trip.cover));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;

      const mat = new THREE.ShaderMaterial({
        vertexShader: PRINT_VERTEX_SHADER,
        fragmentShader: PRINT_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: tex },
          uReveal: { value: 0 },
          uWorkLight: { value: workLightRef.current ? 1 : 0 },
          uLightPos: { value: new THREE.Vector3(0, 1.9, 1.6) },
        },
      });

      const photoMesh = new THREE.Mesh(photoGeo, mat);
      photoMesh.position.set(0, -1.06, 0.01);
      photoMesh.userData = { trip, idx };
      pivot.add(photoMesh);

      hitTargets.push(photoMesh);
      printEntries.push({
        trip,
        pivot,
        mat,
        tex,
        baseZ: pivot.position.z,
        baseRotZ: ((idx % 2 === 0 ? -1 : 1) * (0.022 + (idx % 3) * 0.008)),
        phase: idx * 1.15,
        reveal: 0,
      });
    });

    // ─── Floating darkroom dust motes ────────────────────────────────────────
    const dustCount = 84;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 9.5;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
      dustSpeeds[i] = 0.08 + Math.random() * 0.14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xe66558,
      size: 0.036,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ─── Pointer tracking & raycasting ───────────────────────────────────────
    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let hoveredIdx = -1;
    let pointerInside = false;

    const updatePointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerInside = true;
    };

    const handleLeave = () => {
      pointerInside = false;
      if (hoveredIdx !== -1) {
        hoveredIdx = -1;
        renderer.domElement.style.cursor = "default";
        onHoverRef.current?.(null);
      }
    };

    const handleClick = () => {
      if (hoveredIdx >= 0 && printEntries[hoveredIdx]) {
        onSelectRef.current?.(printEntries[hoveredIdx].trip);
      }
    };

    renderer.domElement.addEventListener("pointermove", updatePointer, { passive: true });
    renderer.domElement.addEventListener("pointerleave", handleLeave);
    renderer.domElement.addEventListener("click", handleClick);

    // ─── Resize & visibility handling ────────────────────────────────────────
    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth;
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      // Pull camera back slightly on narrower screens so prints stay framed
      camera.position.z = w < 640 ? 11.4 : w < 960 ? 9.8 : 8.4;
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

    // ─── Animation loop (capped ~30fps when idle, 60fps on pointer hover) ───
    let rafId = 0;
    let lastRender = 0;
    let workFactor = workLightRef.current ? 1 : 0;
    const redColor = new THREE.Color(0xe5392a);
    const warmColor = new THREE.Color(0xf6ead3);
    const redAmbient = new THREE.Color(0x3a1412);
    const warmAmbient = new THREE.Color(0x524c44);
    const redDust = new THREE.Color(0xe66558);
    const warmDust = new THREE.Color(0xd8ccb8);

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (!inView || document.hidden) return;

      const minInterval = pointerInside ? 16 : 33;
      if (now - lastRender < minInterval) return;
      lastRender = now;

      const t = now * 0.001;
      const targetWork = workLightRef.current ? 1 : 0;
      workFactor += (targetWork - workFactor) * 0.08;

      // Smoothly transition darkroom background, lamp & cone colors
      currentBg.lerpColors(safelightBg, worklightBg, workFactor);
      scene.fog.color.copy(currentBg);
      bulbMat.color.lerpColors(redColor, warmColor, workFactor);
      pointLight.color.lerpColors(redColor, warmColor, workFactor);
      pointLight.intensity = 6.5 + workFactor * 2.5;
      ambient.color.lerpColors(redAmbient, warmAmbient, workFactor);
      ambient.intensity = 0.75 + workFactor * 0.75;
      coneMat.uniforms.uColor.value.lerpColors(redColor, warmColor, workFactor);
      coneMat.uniforms.uOpacity.value = 0.14 - workFactor * 0.075;
      dustMat.color.lerpColors(redDust, warmDust, workFactor);
      dustMat.opacity = 0.36 - workFactor * 0.16;

      // Damped cursor-following lamp tilt & subtle camera parallax
      const targetPx = pointerInside ? pointer.x : Math.sin(t * 0.35) * 0.18;
      const targetPy = pointerInside ? pointer.y : 0;
      smoothPointer.x += (targetPx - smoothPointer.x) * 0.06;
      smoothPointer.y += (targetPy - smoothPointer.y) * 0.06;

      if (!prefersReduced) {
        lampPivot.rotation.z = smoothPointer.x * 0.18;
        lampPivot.rotation.x = -smoothPointer.y * 0.06;
        camera.position.x = smoothPointer.x * 0.38;
        camera.position.y = 0.12 + smoothPointer.y * 0.14;
        camera.lookAt(0, -0.05, 0);
      }

      pointLight.position.set(
        smoothPointer.x * 3.6,
        1.75 + smoothPointer.y * 0.4,
        1.85
      );

      // Raycast hovering over prints
      if (pointerInside) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        const nextIdx = hits.length > 0 ? hits[0].object.userData.idx : -1;
        if (nextIdx !== hoveredIdx) {
          hoveredIdx = nextIdx;
          renderer.domElement.style.cursor = nextIdx >= 0 ? "pointer" : "default";
          onHoverRef.current?.(
            nextIdx >= 0 ? printEntries[nextIdx].trip : null
          );
        }
      }

      // Animate hanging prints
      for (let i = 0; i < printEntries.length; i++) {
        const entry = printEntries[i];
        const isHovered = i === hoveredIdx;
        const targetReveal = isHovered ? 1 : 0;
        entry.reveal += (targetReveal - entry.reveal) * 0.12;

        entry.mat.uniforms.uReveal.value = entry.reveal;
        entry.mat.uniforms.uWorkLight.value = workFactor;
        entry.mat.uniforms.uLightPos.value.copy(pointLight.position);

        const targetZ = isHovered ? entry.baseZ + 0.55 : entry.baseZ;
        entry.pivot.position.z += (targetZ - entry.pivot.position.z) * 0.12;

        if (!prefersReduced) {
          const sway = Math.sin(t * 0.9 + entry.phase) * 0.016;
          const targetRotZ = isHovered ? 0 : entry.baseRotZ + sway;
          const targetRotX = isHovered
            ? -0.04
            : Math.cos(t * 0.7 + entry.phase) * 0.025;
          entry.pivot.rotation.z += (targetRotZ - entry.pivot.rotation.z) * 0.1;
          entry.pivot.rotation.x += (targetRotX - entry.pivot.rotation.x) * 0.1;
        }
      }

      // Drift dust motes
      if (!prefersReduced) {
        const pos = dustGeo.attributes.position.array;
        for (let i = 0; i < dustCount; i++) {
          pos[i * 3 + 1] += dustSpeeds[i] * 0.006;
          pos[i * 3] += Math.sin(t * 0.4 + i) * 0.0012;
          if (pos[i * 3 + 1] > 2.4) pos[i * 3 + 1] = -2.2;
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
      renderer.domElement.removeEventListener("pointerleave", handleLeave);
      renderer.domElement.removeEventListener("click", handleClick);
      printEntries.forEach((e) => {
        e.tex.dispose();
        e.mat.dispose();
      });
      clipGeo.dispose();
      clipMat.dispose();
      backingGeo.dispose();
      backingMat.dispose();
      photoGeo.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      coneMat.dispose();
      wallMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [trips]);

  if (webglFailed) {
    return (
      <div
        className="w-full h-full flex items-center justify-center bg-[#120808] text-[#b58d88] text-[14px]"
        role="img"
        aria-label="35mm film darkroom preview"
      >
        Interactive darkroom preview unavailable — browse all rolls below.
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="w-full h-full"
      aria-label="Interactive 3D red-safelight darkroom displaying hanging 35mm film rolls"
    />
  );
}
