import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type HeroStatus = "loading" | "ready" | "unavailable";

type Props = {
  onStatus?: (status: HeroStatus) => void;
  className?: string;
};

const ASSETS = {
  house: "/assets/3d/desun-modern-house.glb",
  panel: "/assets/3d/desun-solar-panel.glb",
};

/**
 * Premium hero using ONLY the exact house + solar-panel GLBs supplied by you.
 * The structure GLB is intentionally not rendered because its original geometry
 * reads as a large freestanding frame and damages the visual hierarchy.
 */

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function fitObject(
  object: THREE.Object3D,
  targetWidth: number,
  center = true,
) {
  const box0 = new THREE.Box3().setFromObject(object);
  const size0 = box0.getSize(new THREE.Vector3());

  const scale = targetWidth / Math.max(size0.x, 0.0001);
  object.scale.multiplyScalar(scale);

  const box = new THREE.Box3().setFromObject(object);
  const c = box.getCenter(new THREE.Vector3());

  if (center) {
    object.position.x -= c.x;
    object.position.z -= c.z;
  }

  object.position.y -= box.min.y;

  return new THREE.Box3().setFromObject(object);
}

function prepareModel(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];

    materials.forEach((m) => {
      const material = m as THREE.MeshStandardMaterial;
      if ("envMapIntensity" in material) {
        material.envMapIntensity = 0.8;
      }

      if ("roughness" in material) {
        material.roughness = Math.min(
          Math.max(material.roughness || 0.65, 0.35),
          0.9,
        );
      }
    });
  });
}

export default function MonitorHero3D({
  onStatus,
  className,
}: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const statusRef = useRef(onStatus);
  statusRef.current = onStatus;

  useEffect(() => {
    const host = hostRef.current;

    if (!host || !supportsWebGL()) {
      statusRef.current?.("unavailable");
      return;
    }

    let disposed = false;
    let raf = 0;

    statusRef.current?.("loading");

    host.style.position = "relative";
    host.style.overflow = "hidden";
    host.style.background =
      "linear-gradient(180deg,#dcefff 0%,#eef8f9 52%,#d5e5d6 100%)";

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.35),
    );
    renderer.setSize(
      Math.max(host.clientWidth, 1),
      Math.max(host.clientHeight, 1),
      false,
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "pan-y";

    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Soft atmospheric depth.
    scene.fog = new THREE.Fog(0xdcecf4, 10, 24);

    const camera = new THREE.PerspectiveCamera(
      29,
      1,
      0.1,
      70,
    );

    // Premium reflection environment.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(
      new RoomEnvironment(),
      0.025,
    );

    scene.environment = env.texture;

    // Key / fill / rim lighting.
    scene.add(
      new THREE.HemisphereLight(
        0xf2fbff,
        0x7b9279,
        1.35,
      ),
    );

    const key = new THREE.DirectionalLight(
      0xfff1d0,
      2.8,
    );

    key.position.set(-5.5, 8, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.bias = -0.0008;
    key.shadow.normalBias = 0.012;

    const keyCam = key.shadow.camera as THREE.OrthographicCamera;
    keyCam.left = -9;
    keyCam.right = 9;
    keyCam.top = 9;
    keyCam.bottom = -9;
    keyCam.near = 0.5;
    keyCam.far = 30;

    scene.add(key);
    scene.add(key.target);

    const fill = new THREE.DirectionalLight(
      0xb8ddff,
      0.72,
    );

    fill.position.set(5, 4.5, -6);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(
      0xffffff,
      0.28,
    );

    rim.position.set(0, 7, -9);
    scene.add(rim);

    // Ground disc with soft shadow.
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(8.5, 64),
      new THREE.MeshStandardMaterial({
        color: 0xcbdcc9,
        roughness: 0.98,
        metalness: 0,
      }),
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.03;
    ground.receiveShadow = true;

    scene.add(ground);

    // Very subtle horizon backdrop.
    const horizon = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 9),
      new THREE.MeshBasicMaterial({
        color: 0xd8edf6,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    );

    horizon.position.set(0, 4.1, -7);
    horizon.rotation.x = -0.03;
    scene.add(horizon);

    const root = new THREE.Group();

    // Tiny perspective turn makes the scene feel designed,
    // not like a flat frontal object.
    root.rotation.y = -0.10;

    scene.add(root);

    const loader = new GLTFLoader();

    const load = (url: string) =>
      loader.loadAsync(url).then((gltf) => gltf.scene);

    const render = () => {
      raf = 0;

      if (!disposed) {
        renderer.render(scene, camera);
      }
    };

    const invalidate = () => {
      if (!raf && !disposed) {
        raf = requestAnimationFrame(render);
      }
    };

    const resize = () => {
      if (disposed) return;

      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);

      renderer.setSize(width, height, false);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      invalidate();
    };

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    Promise.all([
      load(ASSETS.house),
      load(ASSETS.panel),
    ])
      .then(([house, panelSource]) => {
        if (disposed) return;

        prepareModel(house);
        prepareModel(panelSource);

        // ----------------------------
        // 1) HOUSE — visual anchor
        // ----------------------------
        const houseBox = fitObject(house, 7.0, true);
        root.add(house);

        // Give the house a tiny premium perspective.
        house.rotation.y = -0.06;

        const roofY =
          houseBox.min.y +
          (houseBox.max.y - houseBox.min.y) * 0.985;

        // ----------------------------
        // 2) SOLAR PANELS — same GLB
        // ----------------------------
        const panelTargetWidth = 1.18;

        const panelOffsets = [
          -1.83,
          -0.61,
          0.61,
          1.83,
        ];

        panelOffsets.forEach((x) => {
          const panel = panelSource.clone(true);

          fitObject(
            panel,
            panelTargetWidth,
            true,
          );

          // Keep the original panel's designed tilt,
          // with only a gentle extra roof pitch.
          panel.rotation.x = -0.06;
          panel.rotation.y = 0;

          panel.position.set(
            x,
            roofY + 0.075,
            -0.03,
          );

          root.add(panel);
        });

        // ----------------------------
        // 3) CAMERA
        // ----------------------------
        const allBounds = new THREE.Box3().setFromObject(
          root,
        );

        const center = allBounds.getCenter(
          new THREE.Vector3(),
        );

        const size = allBounds.getSize(
          new THREE.Vector3(),
        );

        const verticalAngle =
          THREE.MathUtils.degToRad(
            camera.fov * 0.5,
          );

        // Portrait hero: fit mostly to height.
        const desiredHeight = Math.max(
          size.y * 1.12,
          3.8,
        );

        const verticalDistance =
          desiredHeight /
          (2 * Math.tan(verticalAngle));

        const horizontalDistance =
          Math.max(size.x * 0.78, 4.8);

        const distance = Math.max(
          verticalDistance,
          horizontalDistance,
        ) * 1.02;

        const direction = new THREE.Vector3(
          0.34,
          0.20,
          0.94,
        ).normalize();

        camera.position.copy(center).addScaledVector(
          direction,
          distance,
        );

        camera.lookAt(
          center.x,
          Math.max(center.y * 0.70, 1.0),
          center.z,
        );

        camera.near = 0.1;
        camera.far = Math.max(
          60,
          distance * 4,
        );

        camera.updateProjectionMatrix();

        key.target.position.set(
          center.x,
          center.y * 0.2,
          center.z,
        );

        statusRef.current?.("ready");
        invalidate();
      })
      .catch((error) => {
        console.error(
          "DESUN MonitorHero3D failed to load assets:",
          error,
        );

        if (!disposed) {
          statusRef.current?.("unavailable");
        }
      });

    // Redraw only when visible / resized.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          invalidate();
        }
      },
      {
        rootMargin: "160px",
      },
    );

    io.observe(host);

    const onContextLost = (event: Event) => {
      event.preventDefault();

      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onContextRestored = () => invalidate();

    renderer.domElement.addEventListener(
      "webglcontextlost",
      onContextLost,
    );

    renderer.domElement.addEventListener(
      "webglcontextrestored",
      onContextRestored,
    );

    return () => {
      disposed = true;

      if (raf) {
        cancelAnimationFrame(raf);
      }

      io.disconnect();
      ro.disconnect();

      renderer.domElement.removeEventListener(
        "webglcontextlost",
        onContextLost,
      );

      renderer.domElement.removeEventListener(
        "webglcontextrestored",
        onContextRestored,
      );

      // Dispose all scene resources.
      const geometries =
        new Set<THREE.BufferGeometry>();

      const materials =
        new Set<THREE.Material>();

      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;

        if (!mesh.isMesh) return;

        if (mesh.geometry) {
          geometries.add(mesh.geometry);
        }

        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];

        mats.forEach((mat) => {
          if (mat) {
            materials.add(mat);
          }
        });
      });

      geometries.forEach((geometry) =>
        geometry.dispose(),
      );

      materials.forEach((material) =>
        material.dispose(),
      );

      env.texture.dispose();
      pmrem.dispose();
      renderer.dispose();

      if (
        renderer.domElement.parentNode === host
      ) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={
        className ?? "mon-hero-canvas"
      }
      aria-hidden="true"
    />
  );
}

export { MonitorHero3D };
