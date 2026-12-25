"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Layout3D() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 7, 9);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(4, 8, 3);
    scene.add(sun);
    const group = new THREE.Group();
    const geometry = new THREE.BoxGeometry(1, 0.2, 1);
    const plots = Array.from({ length: 16 }, (_, i) => {
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: i === 5 ? 0xc2a25a : 0xf3ede3 }));
      mesh.position.set((i % 4) * 1.2 - 1.8, 0, Math.floor(i / 4) * 1.2 - 1.8);
      group.add(mesh);
      return mesh;
    });
    scene.add(group);
    let mouse = 0;
    const move = (e: MouseEvent) => { mouse = e.clientX / window.innerWidth - 0.5; };
    window.addEventListener("mousemove", move);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (t: number) => {
      group.rotation.y = 0.6 + (still ? 0 : Math.sin(t / 4000) * 0.25 + mouse * 0.6);
      plots.forEach((m, i) => { m.position.y = i === 5 ? 0.45 + (still ? 0 : Math.sin(t / 700) * 0.12) : 0; });
      renderer.render(scene, camera);
    };
    if (still) draw(0); else renderer.setAnimationLoop(draw);
    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("mousemove", move);
      geometry.dispose();
      plots.forEach((m) => m.material.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  return <div ref={ref} aria-hidden className="absolute right-[2%] top-1/2 hidden h-[420px] w-[460px] -translate-y-1/2 lg:block" />;
}
