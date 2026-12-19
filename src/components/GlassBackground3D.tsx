import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const WALLPAPER_SRC = '/src/assets/images/studio_glass_wallpaper_1797666433939.jpg';

/**
 * Full-viewport ambient 3D glass prism animation layered over the dark
 * smoked-glass architectural wallpaper.
 * - Zero backdrop-filter over WebGL
 * - Safe fallback for software WebGL, unavailable WebGL, and prefers-reduced-motion
 */
export function GlassBackground3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglOff, setWebglOff] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const testCanvas = document.createElement('canvas');
    const testGl = testCanvas.getContext('webgl2');
    if (!testGl) {
      setWebglOff(true);
      return;
    }

    const ext = testGl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      testGl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : testGl.RENDERER),
    );
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    testGl.getExtension('WEBGL_lose_context')?.loseContext();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglOff(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglOff(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, window.innerWidth / Math.max(window.innerHeight, 1), 0.1, 100);
    camera.position.set(0, 0, 14);

    // Subtle smoked glass lighting rig (obsidian + silver + restrained violet/magenta)
    const ambient = new THREE.AmbientLight(0xbccde0, 0.55);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xf3f7fb, 1.9);
    key.position.set(8, 10, 8);
    scene.add(key);

    const violetRim = new THREE.DirectionalLight(0x8e2de2, 2.1);
    violetRim.position.set(-10, -4, 6);
    scene.add(violetRim);

    const magentaPoint = new THREE.PointLight(0xb600a8, 18, 36);
    magentaPoint.position.set(6, -6, 6);
    scene.add(magentaPoint);

    const silverPoint = new THREE.PointLight(0xd7e2ea, 14, 34);
    silverPoint.position.set(-7, 6, 7);
    scene.add(silverPoint);

    // Frosted/smoked glass materials (no transmission so it runs smoothly everywhere including SwiftShader)
    const glassMatPrimary = new THREE.MeshPhysicalMaterial({
      color: 0xd7e2ea,
      metalness: 0.18,
      roughness: 0.14,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const glassMatViolet = new THREE.MeshPhysicalMaterial({
      color: 0x9b4de0,
      metalness: 0.25,
      roughness: 0.18,
      transparent: true,
      opacity: 0.15,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      emissive: 0x3b0e5e,
      emissiveIntensity: 0.35,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const edgeLineMat = new THREE.LineBasicMaterial({
      color: 0xbbccd7,
      transparent: true,
      opacity: 0.24,
    });

    const magentaLineMat = new THREE.LineBasicMaterial({
      color: 0xb600a8,
      transparent: true,
      opacity: 0.28,
    });

    interface GlassPiece {
      group: THREE.Group;
      basePos: THREE.Vector3;
      rotSpeed: THREE.Vector3;
      bobFreq: number;
      bobAmp: number;
      phase: number;
      parallax: number;
    }

    const pieces: GlassPiece[] = [];

    const specs: {
      geo: THREE.BufferGeometry;
      pos: [number, number, number];
      rot: [number, number, number];
      violet?: boolean;
      speed: [number, number, number];
      bobAmp: number;
      parallax: number;
    }[] = [
      // Large floating bevel glass slabs framing the viewport edges
      {
        geo: new THREE.BoxGeometry(3.8, 5.4, 0.26),
        pos: [-8.2, 2.2, -3.2],
        rot: [0.22, 0.48, -0.18],
        speed: [0.03, 0.05, 0.02],
        bobAmp: 0.45,
        parallax: 0.9,
      },
      {
        geo: new THREE.BoxGeometry(4.2, 3.2, 0.22),
        pos: [8.6, -2.5, -2.8],
        rot: [-0.18, -0.52, 0.24],
        violet: true,
        speed: [0.025, -0.04, 0.02],
        bobAmp: 0.5,
        parallax: 1.1,
      },
      {
        geo: new THREE.OctahedronGeometry(1.7, 0),
        pos: [6.8, 3.8, -4.5],
        rot: [0.4, 0.3, 0.1],
        speed: [0.06, 0.09, 0.04],
        bobAmp: 0.4,
        parallax: 0.65,
      },
      {
        geo: new THREE.IcosahedronGeometry(1.9, 0),
        pos: [-7.0, -3.8, -4.8],
        rot: [0.1, 0.6, 0.25],
        violet: true,
        speed: [-0.04, 0.07, 0.03],
        bobAmp: 0.55,
        parallax: 0.75,
      },
      {
        geo: new THREE.BoxGeometry(2.6, 2.6, 0.18),
        pos: [-2.4, 5.1, -6.5],
        rot: [0.55, 0.2, 0.4],
        speed: [0.04, -0.03, 0.02],
        bobAmp: 0.35,
        parallax: 0.5,
      },
      {
        geo: new THREE.BoxGeometry(2.8, 1.9, 0.2),
        pos: [2.8, -5.2, -5.8],
        rot: [-0.35, 0.45, -0.2],
        speed: [-0.03, 0.04, 0.02],
        bobAmp: 0.35,
        parallax: 0.55,
      },
      {
        geo: new THREE.TorusGeometry(2.8, 0.055, 16, 64),
        pos: [0, 0.4, -8.5],
        rot: [0.58, -0.24, 0.12],
        violet: true,
        speed: [0.02, 0.035, 0.015],
        bobAmp: 0.25,
        parallax: 0.35,
      },
      {
        geo: new THREE.TorusGeometry(4.9, 0.032, 12, 84),
        pos: [0.6, -0.3, -10.5],
        rot: [-0.38, 0.3, -0.2],
        speed: [-0.012, 0.018, -0.01],
        bobAmp: 0.2,
        parallax: 0.25,
      },
    ];

    specs.forEach((s, idx) => {
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(s.geo, s.violet ? glassMatViolet : glassMatPrimary);
      group.add(mesh);

      if (!(s.geo instanceof THREE.TorusGeometry)) {
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(s.geo),
          s.violet ? magentaLineMat : edgeLineMat,
        );
        group.add(edges);
      }

      group.position.set(s.pos[0], s.pos[1], s.pos[2]);
      group.rotation.set(s.rot[0], s.rot[1], s.rot[2]);
      scene.add(group);

      pieces.push({
        group,
        basePos: new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]),
        rotSpeed: new THREE.Vector3(s.speed[0], s.speed[1], s.speed[2]),
        bobFreq: 0.32 + idx * 0.07,
        bobAmp: s.bobAmp,
        phase: idx * 1.15,
        parallax: s.parallax,
      });
    });

    // Subtle drifting light dust particles
    const starCount = isSoftwareGl ? 60 : 120;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 28;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      starPositions[i * 3 + 2] = -2 - Math.random() * 14;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xd7e2ea,
      size: 0.06,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouse.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = Math.max(window.innerWidth, 320);
      const h = Math.max(window.innerHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 120);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsed += dt;
        mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 2.5);
        mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 2.5);

        for (const p of pieces) {
          p.group.rotation.x += p.rotSpeed.x * dt;
          p.group.rotation.y += p.rotSpeed.y * dt;
          p.group.rotation.z += p.rotSpeed.z * dt;
          p.group.position.x = p.basePos.x + mouse.x * p.parallax * 0.65;
          p.group.position.y =
            p.basePos.y + Math.sin(elapsed * p.bobFreq + p.phase) * p.bobAmp - mouse.y * p.parallax * 0.45;
        }
        stars.rotation.z += dt * 0.012;
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      glassMatPrimary.dispose();
      glassMatViolet.dispose();
      edgeLineMat.dispose();
      magentaLineMat.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#0C0C0C]"
      aria-hidden="true"
    >
      {/* Bespoke smoked-glass architectural wallpaper */}
      <img
        src={WALLPAPER_SRC}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />

      {/* Deep obsidian vignette & subtle ambient color wash so text stays crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 15% 10%, rgba(118, 33, 176, 0.14), transparent 60%), radial-gradient(ellipse 70% 55% at 88% 82%, rgba(182, 0, 168, 0.11), transparent 60%), linear-gradient(180deg, rgba(12,12,12,0.52) 0%, rgba(12,12,12,0.44) 45%, rgba(12,12,12,0.72) 100%)',
        }}
      />

      {/* Live 3D floating glass prism layer */}
      {!webglOff ? <div ref={mountRef} className="absolute inset-0 h-full w-full" /> : null}
    </div>
  );
}
