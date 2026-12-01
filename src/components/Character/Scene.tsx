import { useEffect, useRef } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";
import { setProgress } from "../Loading";
import { setAllTimeline } from "../utils/GsapScroll";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());
  const { setLoading } = useLoading();

  useEffect(() => {
    const containerEl = canvasDiv.current;
    if (containerEl) {
      let isDisposed = false;
      let animationFrameId = 0;
      let introTimer: ReturnType<typeof setTimeout> | undefined;
      let loadedCharacter: THREE.Object3D | null = null;

      let rect = containerEl.getBoundingClientRect();
      let container = {
        width: rect.width || window.innerWidth,
        height: rect.height || window.innerHeight,
      };
      const aspect = container.width / Math.max(1, container.height);
      const scene = sceneRef.current;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
        });
      } catch {
        setAllTimeline();
        setLoading(100);
        return;
      }
      renderer.setSize(container.width, container.height);
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, window.innerWidth <= 1024 ? 1 : 1.35)
      );
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      containerEl.appendChild(renderer.domElement);

      const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
      camera.position.z = 10;
      camera.position.set(0, 13.1, 24.7);
      camera.zoom = 1.1;
      camera.updateProjectionMatrix();

      let headBone: THREE.Object3D | null = null;
      let screenLight: any | null = null;
      let mixer: THREE.AnimationMixer;
      let updateAnimations: ((delta: number) => void) | null = null;

      const clock = new THREE.Clock();

      const light = setLighting(scene);
      let progress = setProgress((value) => setLoading(value));
      const { loadCharacter } = setCharacter(renderer, scene, camera);

      const onResize = () => {
        if (loadedCharacter) {
          handleResize(renderer, camera, canvasDiv, loadedCharacter);
        }
      };

      loadCharacter().then((gltf) => {
        if (isDisposed) return;
        if (gltf) {
          const animations = setAnimations(gltf);
          hoverDivRef.current && animations.hover(gltf, hoverDivRef.current);
          mixer = animations.mixer;
          updateAnimations = animations.update;
          let character = gltf.scene;
          loadedCharacter = character;
          scene.add(character);
          headBone =
            character.getObjectByName("Head") ||
            character.getObjectByName("spine006") ||
            null;
          if (headBone) {
            headBone.userData.baseRotX = headBone.rotation.x;
            headBone.userData.baseRotY = headBone.rotation.y;
            headBone.userData.hasBakedTrack = Boolean(
              gltf.animations?.some((a) =>
                a.tracks.some((t) => t.name.startsWith("Head."))
              )
            );
          }
          screenLight = character.getObjectByName("screenlight") || null;
          progress.loaded().then(() => {
            if (isDisposed) return;
            introTimer = setTimeout(() => {
              light.turnOnLights();
              animations.startIntro();
            }, 2500);
          });
          window.addEventListener("resize", onResize);
        } else {
          progress.loaded();
        }
      }).catch(() => {
        if (!isDisposed) {
          progress.loaded();
        }
      });

      let mouse = { x: 0, y: 0 },
        interpolation = { x: 0.1, y: 0.2 };

      const onMouseMove = (event: MouseEvent) => {
        handleMouseMove(event, (x, y) => (mouse = { x, y }));
      };
      let debounce: number | undefined;
      const onTouchMove = (e: TouchEvent) =>
        handleTouchMove(e, (x, y) => (mouse = { x, y }));
      const onTouchStart = (event: TouchEvent) => {
        const element = event.target as HTMLElement;
        debounce = setTimeout(() => {
          element?.addEventListener("touchmove", onTouchMove);
        }, 200);
      };

      const onTouchEnd = () => {
        handleTouchEnd((x, y, interpolationX, interpolationY) => {
          mouse = { x, y };
          interpolation = { x: interpolationX, y: interpolationY };
        });
      };

      document.addEventListener("mousemove", onMouseMove, { passive: true });
      const landingDiv = document.getElementById("landingDiv");
      if (landingDiv) {
        landingDiv.addEventListener("touchstart", onTouchStart, {
          passive: true,
        });
        landingDiv.addEventListener("touchend", onTouchEnd, { passive: true });
      }
      const animate = () => {
        if (isDisposed) return;
        animationFrameId = requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), 0.05);
        // Skip WebGL draw calls once scrolled past the 3D character sections
        const offscreenLimit =
          window.innerWidth > 1024
            ? window.innerHeight * 2.7
            : window.innerHeight * 1.35;
        if (window.scrollY > offscreenLimit) {
          return;
        }
        if (mixer) {
          mixer.update(delta);
        }
        if (updateAnimations) {
          updateAnimations(delta);
        }
        if (headBone) {
          handleHeadRotation(
            headBone,
            mouse.x,
            mouse.y,
            interpolation.x,
            interpolation.y,
            THREE.MathUtils.lerp
          );
          light.setPointLight(screenLight);
        }
        renderer.render(scene, camera);
      };
      animate();
      return () => {
        isDisposed = true;
        cancelAnimationFrame(animationFrameId);
        clearTimeout(debounce);
        if (introTimer) clearTimeout(introTimer);
        progress.stop();
        scene.clear();
        renderer.dispose();
        window.removeEventListener("resize", onResize);
        if (renderer.domElement.parentNode === containerEl) {
          containerEl.removeChild(renderer.domElement);
        }
        document.removeEventListener("mousemove", onMouseMove);
        if (landingDiv) {
          landingDiv.removeEventListener("touchstart", onTouchStart);
          landingDiv.removeEventListener("touchend", onTouchEnd);
        }
      };
    }
  }, []);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div className="character-hud"></div>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
    </>
  );
};

export default Scene;
