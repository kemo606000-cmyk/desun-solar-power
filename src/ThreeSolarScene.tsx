import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeSolarScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#bfe0f3");
    scene.fog = new THREE.Fog("#bfe0f3", 16, 34);

    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
    camera.position.set(8.8, 6.1, 10.8);
    camera.lookAt(0, 1.65, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";
    mount.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight("#eaf6ff", "#315a45", 2.0);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight("#fff3cf", 4.2);
    sun.position.set(-7, 11, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -12;
    sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 12;
    sun.shadow.camera.bottom = -8;
    scene.add(sun);

    const fill = new THREE.DirectionalLight("#8ecbff", 1.35);
    fill.position.set(8, 5, -8);
    scene.add(fill);

    const group = new THREE.Group();
    group.rotation.y = -0.16;
    scene.add(group);

    const mat = (color: string, roughness = 0.5, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    const wall = mat("#e9eef1", 0.72);
    const wallSide = mat("#c8d4d9", 0.75);
    const roof = mat("#172e43", 0.42, 0.15);
    const glass = new THREE.MeshPhysicalMaterial({ color: "#74b8dc", roughness: 0.14, metalness: 0.08, transmission: 0.05, transparent: true, opacity: 0.88 });
    const dark = mat("#10263a", 0.4, 0.1);
    const white = mat("#f5f8fa", 0.35);
    const blue = mat("#0d4d83", 0.25, 0.35);
    const green = mat("#3b9860", 0.8);
    const road = mat("#586b73", 0.9);

    const box = (w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return m;
    };

    // Ground / driveway
    box(18, 0.18, 14, mat("#6fa17a", 0.95), 0, -0.1, 0);
    box(8.2, 0.08, 13.5, road, -0.8, 0.01, 2.7);
    const lawn = new THREE.Mesh(new THREE.CircleGeometry(7.8, 64), mat("#6eaa72", 0.98));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(0, 0.02, 0);
    lawn.scale.set(1.5, 1, 0.9);
    lawn.receiveShadow = true;
    group.add(lawn);

    // House body
    box(6.7, 3.15, 4.5, wall, 0, 1.52, 0);
    box(2.9, 3.0, 0.25, wallSide, 3.25, 1.55, 0);

    // Roof slabs
    const roofA = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.24, 2.9), roof);
    roofA.position.set(0, 3.45, -0.52);
    roofA.rotation.x = -0.28;
    roofA.castShadow = true;
    roofA.receiveShadow = true;
    group.add(roofA);

    const roofB = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.24, 2.9), roof);
    roofB.position.set(0, 3.45, 0.52);
    roofB.rotation.x = 0.28;
    roofB.castShadow = true;
    roofB.receiveShadow = true;
    group.add(roofB);

    // Solar panels, real meshes on the roof
    const panelMat = new THREE.MeshStandardMaterial({ color: "#0b3e68", roughness: 0.22, metalness: 0.42, emissive: "#041b2d", emissiveIntensity: 0.18 });
    const panelGroup = new THREE.Group();
    panelGroup.position.set(-0.05, 3.72, -0.72);
    panelGroup.rotation.x = -0.28;
    group.add(panelGroup);

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 0.9), panelMat);
        p.position.set((col - 1.5) * 1.62, row * 0.96 - 0.45, 0);
        p.castShadow = true;
        p.receiveShadow = true;
        panelGroup.add(p);

        const frame = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(1.55, 0.061, 0.9)),
          new THREE.LineBasicMaterial({ color: "#7cb9df", transparent: true, opacity: 0.55 })
        );
        frame.position.copy(p.position);
        panelGroup.add(frame);
      }
    }

    // Windows
    for (const x of [-2.15, -0.75, 0.75, 2.15]) {
      box(0.95, 1.15, 0.08, glass, x, 1.85, -2.27);
    }
    box(1.05, 1.65, 0.09, dark, 0, 0.9, -2.29);
    box(0.76, 1.4, 0.11, glass, 0, 1.95, -2.31);
    box(1.55, 0.72, 0.09, dark, -2.35, 0.65, -2.3);

    // Warm interior lights
    const warm = new THREE.PointLight("#ffd68a", 2.4, 5.2);
    warm.position.set(0, 1.6, -2.0);
    group.add(warm);

    // Inverter + battery stack
    const inverter = box(0.92, 1.55, 0.38, white, 3.65, 1.45, -0.8);
    const inverterScreen = box(0.52, 0.28, 0.03, dark, 3.65, 1.75, -1.01);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), new THREE.MeshBasicMaterial({ color: "#19d08a" }));
    led.position.set(3.4, 1.82, -1.04);
    group.add(led);
    void inverter; void inverterScreen;

    const battery = box(1.05, 1.05, 0.48, white, 3.65, 0.52, -0.8);
    const batteryFill = box(0.66, 0.08, 0.04, new THREE.MeshStandardMaterial({ color: "#19d08a", emissive: "#0b6f49", emissiveIntensity: 0.7 }), 3.65, 0.48, -1.06);
    void battery; void batteryFill;

    // EV + charger
    const car = new THREE.Group();
    car.position.set(-4.0, 0.34, 2.25);
    group.add(car);
    const carBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 1.25), white);
    carBody.position.y = 0.28;
    carBody.castShadow = true;
    car.add(carBody);
    const carCabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.48, 1.05), glass);
    carCabin.position.set(0.15, 0.67, 0);
    carCabin.castShadow = true;
    car.add(carCabin);
    for (const x of [-0.85, 0.95]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 24), dark);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.08, 0.58);
      car.add(wheel);
      const wheel2 = wheel.clone(); wheel2.position.z = -0.58; car.add(wheel2);
    }

    // Simple landscaping
    for (const x of [-5.7, 5.3]) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.2, 10), mat("#6a4a2f", 0.9));
      trunk.position.set(x, 1.1, -0.8);
      trunk.castShadow = true;
      group.add(trunk);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), green);
      crown.position.set(x, 2.45, -0.8);
      crown.scale.set(1.15, 0.75, 1.15);
      crown.castShadow = true;
      group.add(crown);
    }

    // Energy-flow curves using real 3D tubes
    const flowMats = [
      new THREE.MeshBasicMaterial({ color: "#1ed3ff" }),
      new THREE.MeshBasicMaterial({ color: "#26e69a" }),
      new THREE.MeshBasicMaterial({ color: "#ffad32" }),
    ];
    const curves: THREE.Mesh[] = [];
    const makeCurve = (points: THREE.Vector3[], material: THREE.Material) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.035, 6, false), material);
      tube.position.y += 0.03;
      group.add(tube);
      curves.push(tube);
    };
    makeCurve([new THREE.Vector3(0, 3.78, -1.15), new THREE.Vector3(0, 2.8, -1.1), new THREE.Vector3(0.9, 2.2, -1.5), new THREE.Vector3(3.55, 1.8, -1.1)], flowMats[1]);
    makeCurve([new THREE.Vector3(-3.8, 0.65, 2.0), new THREE.Vector3(-2.2, 0.8, 0.7), new THREE.Vector3(0, 1.0, -1.8)], flowMats[0]);
    makeCurve([new THREE.Vector3(3.65, 1.0, -1.2), new THREE.Vector3(2.2, 0.7, -1.4), new THREE.Vector3(1.0, 0.4, -1.2)], flowMats[2]);

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let raf = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const t = (now - start) * 0.001;
      panelGroup.rotation.z = Math.sin(t * 0.18) * 0.004;
      led.material = led.material as THREE.MeshBasicMaterial;
      (led.material as THREE.MeshBasicMaterial).opacity = 0.72 + Math.sin(t * 3) * 0.25;
      curves.forEach((m, i) => {
        m.position.x = Math.sin(t * 0.7 + i) * 0.006;
      });
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="monitor-three-scene" aria-label="Interactive 3D solar home" />;
}
