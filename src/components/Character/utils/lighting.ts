import * as THREE from "three";
import { RGBELoader } from "three-stdlib";
import { gsap } from "gsap";

const setLighting = (scene: THREE.Scene) => {
  const keyLight = new THREE.DirectionalLight(0xfff5ec, 0);
  keyLight.position.set(2.5, 16, 11);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 50;
  scene.add(keyLight);

  // Violet rim light matching website accent (#c2a4ff)
  const directionalLight = new THREE.DirectionalLight(0xc27bff, 0);
  directionalLight.intensity = 0;
  directionalLight.position.set(-4, 15.5, -4);
  scene.add(directionalLight);

  // Cool cyan/indigo cyber rim on opposite edge for hi-tech studio contrast
  const cyberRimLight = new THREE.DirectionalLight(0x6ecbff, 0);
  cyberRimLight.position.set(4.5, 14.5, -3.5);
  scene.add(cyberRimLight);

  const fillLight = new THREE.PointLight(0xfff4ea, 0, 100, 2);
  fillLight.position.set(-3, 13, 8);
  scene.add(fillLight);

  const pointLight = new THREE.PointLight(0xd8b4fe, 0, 26, 1.2);
  pointLight.position.set(0, 11.4, 3.6);
  pointLight.castShadow = false;
  scene.add(pointLight);
  const screenWorldPos = new THREE.Vector3();

  new RGBELoader()
    .setPath("/models/")
    .load("char_enviorment.hdr", function (texture) {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = texture;
      scene.environmentIntensity = 0;
      scene.environmentRotation.set(5.76, 85.85, 1);
    });

  function setPointLight(screenLight: any) {
    if (screenLight?.material && screenLight.material.opacity > 0.05) {
      screenWorldPos.set(0, 2.2, -1.7);
      screenLight.localToWorld(screenWorldPos);
      pointLight.position.copy(screenWorldPos);
      const flicker = Math.max(0.6, screenLight.material.emissiveIntensity || 1);
      pointLight.intensity = screenLight.material.opacity * (18 + flicker * 7);
    } else {
      pointLight.intensity = 0;
    }
  }
  const duration = 2;
  const ease = "power2.inOut";
  function turnOnLights() {
    gsap.to(scene, {
      environmentIntensity: 0.95,
      duration: duration,
      ease: ease,
    });
    gsap.to(keyLight, {
      intensity: 1.55,
      duration: duration,
      ease: ease,
    });
    gsap.to(directionalLight, {
      intensity: 2.4,
      duration: duration,
      ease: ease,
    });
    gsap.to(cyberRimLight, {
      intensity: 1.35,
      duration: duration,
      ease: ease,
    });
    gsap.to(fillLight, {
      intensity: 0.65,
      duration: duration,
      ease: ease,
    });
    gsap.to(".character-rim", {
      y: "55%",
      opacity: 1,
      delay: 0.2,
      duration: 2,
    });
    gsap.to(".character-hud", {
      opacity: 1,
      scale: 1,
      delay: 0.3,
      duration: 1.6,
      ease: "power2.out",
    });
  }

  return { setPointLight, turnOnLights };
};

export default setLighting;
