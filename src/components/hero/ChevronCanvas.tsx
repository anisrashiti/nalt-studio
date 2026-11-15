"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* Chevron proportions (a plain Λ with no crossbar, like the logo symbol). */
const HALF_WIDTH = 1.15;
const LEG = 0.32;
const INNER_APEX_Y = 0.443;
const DEPTH = 0.62;
const BEVEL = 0.012;

/* Resting pose, matched to the Figma hero illustration. */
const BASE_ROT_X = -0.2;
const BASE_ROT_Y = 0.55;
const REST_Y = 0.07;

/** Reads a design token so no colour is hardcoded here. */
function token(name: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

function Chevron() {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  const { geometry, material, outline, edge } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 1);
    shape.lineTo(HALF_WIDTH, -1);
    shape.lineTo(HALF_WIDTH - LEG, -1);
    shape.lineTo(0, INNER_APEX_Y);
    shape.lineTo(-(HALF_WIDTH - LEG), -1);
    shape.lineTo(-HALF_WIDTH, -1);
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 2,
      curveSegments: 1,
    });
    geometry.translate(0, 0, -DEPTH / 2);

    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(token("--color-text-muted")),
      roughness: 0.92,
      metalness: 0.05,
    });

    // Hairlines on the front face: a faint ivory outline, and the one
    // orange detail along the inner edge.
    const z = DEPTH / 2 + BEVEL + 0.002;
    const outlineGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-HALF_WIDTH, -1, z),
      new THREE.Vector3(0, 1, z),
      new THREE.Vector3(HALF_WIDTH, -1, z),
    ]);
    const outline = new THREE.Line(
      outlineGeometry,
      new THREE.LineBasicMaterial({
        color: new THREE.Color(token("--color-text")),
        transparent: true,
        opacity: 0.22,
      }),
    );

    const edgeGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-(HALF_WIDTH - LEG), -1, z),
      new THREE.Vector3(0, INNER_APEX_Y, z),
      new THREE.Vector3(HALF_WIDTH - LEG, -1, z),
    ]);
    const edge = new THREE.Line(
      edgeGeometry,
      new THREE.LineBasicMaterial({
        color: new THREE.Color(token("--color-signal")),
        transparent: true,
        opacity: 0.9,
      }),
    );

    return { geometry, material, outline, edge };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      for (const line of [outline, edge]) {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      }
    };
  }, [geometry, material, outline, edge]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const ease = 1 - Math.exp(-Math.min(delta, 0.1) * 3);

    // Slight tilt toward the pointer, plus a slow idle drift.
    const targetY = BASE_ROT_Y + pointer.current.x * 0.16 + Math.sin(t * 0.35) * 0.03;
    const targetX = BASE_ROT_X + pointer.current.y * 0.09;
    g.rotation.y += (targetY - g.rotation.y) * ease;
    g.rotation.x += (targetX - g.rotation.x) * ease;

    // Slow float.
    g.position.y = REST_Y + Math.sin(t * 0.8) * 0.05;
  });

  return (
    <group ref={group} rotation={[BASE_ROT_X, BASE_ROT_Y, 0]}>
      <mesh geometry={geometry} material={material} />
      <primitive object={outline} />
      <primitive object={edge} />
    </group>
  );
}

export default function ChevronCanvas() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  // Pause rendering when the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    let visible = true;
    const update = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Cross-fade: hide the static chevron once the first 3D frame is on screen.
  useEffect(() => {
    const stage = wrapper.current?.closest(".hero-stage");
    if (!stage || !ready) return;
    stage.setAttribute("data-3d-ready", "");
    return () => stage.removeAttribute("data-3d-ready");
  }, [ready]);

  return (
    <div
      ref={wrapper}
      className="hero-canvas absolute"
      data-ready={ready ? "" : undefined}
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={active ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 26, position: [0, 0, 7.2], near: 0.1, far: 30 }}
        onCreated={() => {
          requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
        }}
      >
        <ambientLight intensity={0.05} />
        {/* Key light near the apex gives the front face its top-down falloff. */}
        <pointLight position={[0.6, 2.2, 2.2]} intensity={5} decay={2} />
        <directionalLight position={[-3, 1.5, 2]} intensity={0.08} />
        <Chevron />
      </Canvas>
    </div>
  );
}
