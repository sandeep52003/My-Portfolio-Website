import * as THREE from "three";
import { DRACOLoader, GLTF, GLTFLoader } from "three-stdlib";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";

const OLD_AVATAR_NODES = new Set([
  "metarig002",
  "metarig.002",
  "BODYSHIRT",
  "BODY.SHIRT",
  "Ear001",
  "Ear.001",
  "Eyebrow",
  "EYEs001",
  "EYEs.001",
  "Face002",
  "Face.002",
  "Hand",
  "Neck",
  "Pant",
  "Plane007",
  "Plane.007",
  "Shoe",
  "Sole",
  "hair",
]);

const setCharacter = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/draco/");
  loader.setDRACOLoader(dracoLoader);

  const loadGltf = (url: string) =>
    new Promise<GLTF>((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });

  const loadCharacter = () => {
    return new Promise<GLTF | null>(async (resolve, reject) => {
      try {
        const [avatarGltf, deskGltf] = await Promise.all([
          loadGltf("/models/avatar.glb"),
          loadGltf("/models/character.glb"),
        ]);

        const rootGroup = new THREE.Group();
        rootGroup.name = "characterRoot";

        // Configure Sandeep's VR avatar: cancel IdleV4.2's -31.6deg Hips yaw so it faces front & zooms to frame
        const avatarScene = avatarGltf.scene;
        avatarScene.name = "avatarScene";
        avatarScene.scale.setScalar(8.8);
        avatarScene.position.set(0, -0.85, 0);
        avatarScene.rotation.y = 0.55;

        avatarScene.traverse((child: any) => {
          if (child.isMesh) {
            const mesh = child as THREE.Mesh;
            const mat = mesh.material as THREE.MeshStandardMaterial;
            const isGlasses = mat?.name === "avaturn_glasses_1_material";
            child.castShadow = !isGlasses;
            child.receiveShadow = true;
            mesh.frustumCulled = true;
            if (mat) {
              mat.envMapIntensity = isGlasses ? 1.8 : 1.15;
              if (isGlasses) {
                mat.depthWrite = false;
              }
            }
          }
        });
        rootGroup.add(avatarScene);

        // Extract desk, chair, laptop/monitor, keyboard & screenlight from character.glb
        const deskScene = deskGltf.scene;
        deskScene.name = "deskScene";
        deskScene.traverse((child: any) => {
          if (OLD_AVATAR_NODES.has(child.name) || child.isSkinnedMesh) {
            child.visible = false;
            return;
          }
          if (child.isMesh) {
            child.castShadow = false;
            child.receiveShadow = true;
            child.frustumCulled = true;
          }
        });
        rootGroup.add(deskScene);

        rootGroup.userData.deskScene = deskScene;
        rootGroup.userData.deskAnimations = deskGltf.animations || [];

        // Keep deskScene visible during shader pre-compilation so toggling it mid-scroll has zero stall
        try {
          const gl = renderer.getContext();
          if (gl && !gl.isContextLost()) {
            await renderer.compileAsync(rootGroup, camera, scene);
          }
        } catch {
          // Ignore compileAsync errors if StrictMode disposed the renderer before load resolved
        }
        deskScene.visible = false;

        const combinedGltf: GLTF = {
          ...avatarGltf,
          scene: rootGroup,
          scenes: [rootGroup],
        };

        resolve(combinedGltf);
        setCharTimeline(rootGroup, camera);
        setAllTimeline();
        dracoLoader.dispose();
      } catch (err) {
        reject(err);
        console.error("Error loading GLTF model:", err);
      }
    });
  };

  return { loadCharacter };
};

export default setCharacter;
