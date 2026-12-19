import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, SunMedium } from 'lucide-react';

type LightingMode = 'studio' | 'violet';

const _vec3 = new THREE.Vector3();

export function HeroScene3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [lightingMode, setLightingMode] = useState<LightingMode>('studio');
  const [controlsOpen, setControlsOpen] = useState(false);

  const autoSpinRef = useRef(autoSpin);
  const lightingModeRef = useRef<LightingMode>(lightingMode);
  const resetCamRef = useRef<(() => void) | null>(null);
  const applyLightingRef = useRef<((mode: LightingMode) => void) | null>(null);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    lightingModeRef.current = lightingMode;
    applyLightingRef.current?.(lightingMode);
  }, [lightingMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const testCanvas = document.createElement('canvas');
    const testGl = testCanvas.getContext('webgl2');
    if (!testGl) {
      setWebglUnavailable(true);
      return;
    }

    const ext = testGl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      testGl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : testGl.RENDERER),
    );
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    testGl.getExtension('WEBGL_lose_context')?.loseContext();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      autoSpinRef.current = false;
      setAutoSpin(false);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const rect = container.getBoundingClientRect();
    const width = Math.max(rect.width, 320);
    const height = Math.max(rect.height, 360);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c0c0c, 0.055);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 7.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.68;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;

    // 3-point balanced studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xbccde0, 0x16141a, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.35);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9a42d6, 1.45);
    rimLight.position.set(-5.5, 2.5, -4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xd7e2ea, 6.0, 18);
    fillLight.position.set(3, -1.5, 4);
    scene.add(fillLight);

    applyLightingRef.current = (mode: LightingMode) => {
      if (mode === 'violet') {
        rimLight.color.setHex(0xb600a8);
        rimLight.intensity = 2.6;
        keyLight.color.setHex(0xe8def8);
        keyLight.intensity = 1.9;
        hemiLight.color.setHex(0x8e6ec2);
      } else {
        rimLight.color.setHex(0x9a42d6);
        rimLight.intensity = 1.45;
        keyLight.color.setHex(0xfff5e8);
        keyLight.intensity = 2.35;
        hemiLight.color.setHex(0xbccde0);
      }
    };

    // Composite procedural hero sculpture: Precision Creative Gimbal / Orrery
    const sculpture = new THREE.Group();
    sculpture.position.set(0, 0.1, 0);
    scene.add(sculpture);

    const brushedTitanium = new THREE.MeshPhysicalMaterial({
      color: 0xaab7c4,
      metalness: 0.94,
      roughness: 0.24,
      anisotropy: 0.7,
      clearcoat: 0.25,
    });

    const obsidianMetal = new THREE.MeshStandardMaterial({
      color: 0x1a1a22,
      metalness: 0.82,
      roughness: 0.42,
    });

    const satinBronze = new THREE.MeshPhysicalMaterial({
      color: 0xc29e76,
      metalness: 0.92,
      roughness: 0.28,
    });

    const sapphireGlass = new THREE.MeshPhysicalMaterial({
      color: 0xd7e2ea,
      metalness: 0.05,
      roughness: 0.06,
      ior: 1.72,
      thickness: 1.4,
      transmission: isSoftwareGl ? 0 : 0.92,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 1,
      attenuationColor: new THREE.Color(0x7621b0),
      attenuationDistance: 2.2,
      depthWrite: false,
    });

    const magentaEdge = new THREE.MeshStandardMaterial({
      color: 0xb600a8,
      emissive: 0x7621b0,
      emissiveIntensity: 0.65,
      metalness: 0.4,
      roughness: 0.3,
    });

    // 1. Outer precision machined ring
    const outerRingGroup = new THREE.Group();
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.075, 24, 96), brushedTitanium);
    outerRingGroup.add(outerRing);

    const outerCollar = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.018, 12, 96), magentaEdge);
    outerCollar.rotation.x = Math.PI * 0.5;
    outerCollar.position.z = 0.075;
    outerRingGroup.add(outerCollar);

    // 12 precision tick pins via InstancedMesh
    const pinGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.22, 12);
    const pins = new THREE.InstancedMesh(pinGeo, obsidianMetal, 12);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 2.15, Math.sin(a) * 2.15, 0);
      dummy.rotation.set(0, 0, a + Math.PI / 2);
      dummy.updateMatrix();
      pins.setMatrixAt(i, dummy.matrix);
    }
    pins.computeBoundingSphere();
    outerRingGroup.add(pins);
    outerRingGroup.rotation.set(0.32, -0.45, 0.15);
    sculpture.add(outerRingGroup);

    // 2. Mid articulated obsidian & titanium gimbal ring
    const midRingGroup = new THREE.Group();
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.095, 20, 72), obsidianMetal);
    midRingGroup.add(midRing);

    const midTrimA = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.016, 12, 72), satinBronze);
    midRingGroup.add(midTrimA);

    // Two axle caps
    for (const sign of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.28, 24), brushedTitanium);
      cap.position.set(sign * 1.58, 0, 0);
      cap.rotation.z = Math.PI / 2;
      midRingGroup.add(cap);
    }
    midRingGroup.rotation.set(-0.5, 0.65, 0.25);
    sculpture.add(midRingGroup);

    // 3. Inner horological gear ring
    const innerRingGroup = new THREE.Group();
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.055, 16, 64), satinBronze);
    innerRingGroup.add(innerRing);

    // 24 gear teeth via InstancedMesh
    const toothGeo = new THREE.BoxGeometry(0.055, 0.12, 0.08);
    const teeth = new THREE.InstancedMesh(toothGeo, satinBronze, 24);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 1.13, Math.sin(a) * 1.13, 0);
      dummy.rotation.set(0, 0, a + Math.PI / 2);
      dummy.updateMatrix();
      teeth.setMatrixAt(i, dummy.matrix);
    }
    teeth.computeBoundingSphere();
    innerRingGroup.add(teeth);
    sculpture.add(innerRingGroup);

    // 4. Sculpted core: faceted octahedral crystal + glass shell
    const coreGroup = new THREE.Group();
    const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), obsidianMetal);
    coreGroup.add(innerCore);

    const glassShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.76, 1), sapphireGlass);
    glassShell.renderOrder = 3;
    coreGroup.add(glassShell);

    const wireCore = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.62, 0)),
      new THREE.LineBasicMaterial({ color: 0xbbccd7, transparent: true, opacity: 0.72 }),
    );
    coreGroup.add(wireCore);
    sculpture.add(coreGroup);

    // 5. Six orbiting skill node satellites
    const satellites: THREE.Mesh[] = [];
    const satGeo = new THREE.OctahedronGeometry(0.085, 0);
    for (let i = 0; i < 6; i++) {
      const sat = new THREE.Mesh(
        satGeo,
        i % 2 === 0 ? brushedTitanium : magentaEdge,
      );
      sat.userData = {
        angle: (i / 6) * Math.PI * 2,
        radius: 2.65 + (i % 2) * 0.25,
        speed: 0.24 + (i % 3) * 0.08,
        yOffset: (i % 2 === 0 ? 1 : -1) * 0.45,
      };
      sculpture.add(sat);
      satellites.push(sat);
    }

    // Soft radial contact shadow plane below sculpture
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const g = sCtx.createRadialGradient(128, 128, 8, 128, 128, 120);
      g.addColorStop(0, 'rgba(118, 33, 176, 0.22)');
      g.addColorStop(0.45, 'rgba(0, 0, 0, 0.42)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = g;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.45;
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let resetting = false;
    resetCamRef.current = () => {
      resetting = true;
    };

    const onControlStart = () => {
      resetting = false;
    };
    controls.addEventListener('start', onControlStart);

    const onResize = () => {
      if (!container) return;
      const r = container.getBoundingClientRect();
      const w = Math.max(r.width, 320);
      const h = Math.max(r.height, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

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
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (autoSpinRef.current) {
        elapsed += dt;
        outerRingGroup.rotation.z += dt * 0.14;
        midRingGroup.rotation.y += dt * 0.28;
        midRingGroup.rotation.x += dt * 0.09;
        innerRingGroup.rotation.x -= dt * 0.36;
        innerRingGroup.rotation.z += dt * 0.18;
        coreGroup.rotation.y -= dt * 0.42;
        sculpture.position.y = 0.1 + Math.sin(elapsed * 0.9) * 0.1;

        for (let i = 0; i < satellites.length; i++) {
          const sat = satellites[i];
          const ud = sat.userData as { angle: number; radius: number; speed: number; yOffset: number };
          const a = ud.angle + elapsed * ud.speed;
          sat.position.set(
            Math.cos(a) * ud.radius,
            Math.sin(a * 1.3) * ud.yOffset,
            Math.sin(a) * ud.radius * 0.72,
          );
          sat.rotation.x += dt * 0.8;
          sat.rotation.y += dt * 0.5;
        }
      }

      if (resetting) {
        _vec3.set(0, 1.35, 7.6);
        camera.position.lerp(_vec3, 1 - Math.exp(-5 * dt));
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 1 - Math.exp(-5 * dt));
        if (camera.position.distanceTo(_vec3) < 0.02) {
          camera.position.copy(_vec3);
          resetting = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      shadowTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative h-full w-full min-h-[380px] lg:min-h-[540px] flex items-center justify-center">
      {webglUnavailable ? (
        <div className="relative w-full h-full min-h-[380px] overflow-hidden rounded-2xl border border-white/10 bg-[#121215]">
          <img
            src="/src/assets/images/skill_mechanical_watch_1797664078570.jpg"
            alt="ตัวอย่างฉากสตูดิโอ 3 มิติ"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0C] via-transparent to-transparent" />
        </div>
      ) : (
        <>
          <div ref={mountRef} className="w-full h-full min-h-[380px] lg:min-h-[540px] cursor-grab active:cursor-grabbing" />

          {/* Unified collapsible bottom control dock (solid/translucent without backdrop-filter over WebGL) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => setControlsOpen((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium tracking-wide text-[#9299A3] hover:text-[#D7E2EA] bg-[#121215]/90 border border-white/10 rounded-full transition-colors whitespace-nowrap shrink-0"
              aria-expanded={controlsOpen}
            >
              {controlsOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
              <span>{controlsOpen ? 'ซ่อนแผงควบคุมฉาก' : 'ควบคุมฉาก 3D'}</span>
            </button>

            {controlsOpen ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#121215]/95 border border-white/10">
                <button
                  type="button"
                  onClick={() => setAutoSpin((v) => !v)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#D7E2EA] hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {autoSpin ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{autoSpin ? 'หยุดหมุน' : 'หมุนต่อ'}</span>
                </button>
                <span className="h-4 w-px bg-white/10" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setLightingMode((m) => (m === 'studio' ? 'violet' : 'studio'))}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#D7E2EA] hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <SunMedium className="h-3.5 w-3.5" />
                  <span>{lightingMode === 'studio' ? 'แสงขอบม่วง' : 'แสงสตูดิโอ'}</span>
                </button>
                <span className="h-4 w-px bg-white/10" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => resetCamRef.current?.()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#D7E2EA] hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>รีเซ็ต</span>
                </button>
              </div>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
