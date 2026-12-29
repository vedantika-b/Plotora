"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";

const CARDS = ".lift, figure, article, .tilt3d";

export default function Depth() {
  const ref = useRef<HTMLDivElement>(null);
  const home = usePathname() === "/";

  // cards lean towards the mouse
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let last: HTMLElement | null = null;
    const reset = () => { if (last) last.style.transform = ""; last = null; };
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>(CARDS) ?? null;
      if (card !== last) reset();
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateZ(12px)`;
      last = card;
    };
    window.addEventListener("pointermove", move);
    return () => { window.removeEventListener("pointermove", move); reset(); };
  }, []);

  // floating plots behind the inner pages
  useEffect(() => {
    if (home || !window.matchMedia("(min-width: 1024px)").matches) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch { return; }
    renderer.setSize(window.innerWidth, window.innerHeight);
    ref.current!.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 14;
    const geometry = new THREE.BoxGeometry(1.4, 0.18, 1.4);
    const edges = new THREE.EdgesGeometry(geometry);
    const material = new THREE.LineBasicMaterial({ color: 0x9c7c35, transparent: true, opacity: 0.45 });
    const tiles = Array.from({ length: 18 }, (_, i) => {
      const tile = new THREE.LineSegments(edges, material);
      const side = i % 2 ? 1 : -1;
      tile.position.set(side * (6 + ((i * 7) % 5)), ((i * 5) % 13) - 6, -((i * 3) % 7));
      scene.add(tile);
      return tile;
    });
    const resize = () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); };
    window.addEventListener("resize", resize);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (t: number) => {
      tiles.forEach((tile, i) => tile.rotation.set(0.6 + t / 5000 + i, t / 7000 + i, 0));
      camera.position.y = -window.scrollY / 400;
      renderer.render(scene, camera);
    };
    if (still) draw(0); else renderer.setAnimationLoop(draw);
    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      geometry.dispose(); edges.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [home]);

  return <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />;
}
