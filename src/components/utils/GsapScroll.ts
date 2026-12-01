import * as THREE from "three";
import gsap from "gsap";

export function setCharTimeline(
  character: THREE.Object3D<THREE.Object3DEventMap> | null,
  camera: THREE.PerspectiveCamera
) {
  let intensity: number = 0;
  setInterval(() => {
    intensity = Math.random();
  }, 200);
  const tl1 = gsap.timeline({
    scrollTrigger: {
      trigger: ".landing-section",
      start: "top top",
      end: "bottom top",
      scrub: 0.9,
      invalidateOnRefresh: true,
    },
  });
  const tl2 = gsap.timeline({
    scrollTrigger: {
      trigger: ".about-section",
      start: "center 35%",
      end: "bottom top",
      scrub: 0.9,
      invalidateOnRefresh: true,
    },
  });
  const tl3 = gsap.timeline({
    scrollTrigger: {
      trigger: ".whatIDO",
      start: "top top",
      end: "bottom top",
      scrub: 0.9,
      invalidateOnRefresh: true,
    },
  });
  let screenLight: any, monitor: any;
  const deskScene = character?.getObjectByName("deskScene");
  const avatarScene = character?.getObjectByName("avatarScene");
  character?.traverse((object: any) => {
    if (object.name === "Plane004" || object.name === "Plane.004") {
      const targets = object.children?.length ? object.children : [object];
      targets.forEach((child: any) => {
        if (child.material) {
          const mats = Array.isArray(child.material)
            ? child.material
            : [child.material];
          mats.forEach((mat: any) => {
            mat.transparent = true;
            mat.opacity = 0;
            if (mat.name === "Material.027") {
              monitor = child;
              mat.color.set("#FFFFFF");
            }
          });
        }
      });
    }
    if (object.name === "screenlight" && object.material) {
      object.material.transparent = true;
      object.material.opacity = 0;
      object.material.emissive.set("#C8BFFF");
      gsap.timeline({ repeat: -1, repeatRefresh: true }).to(object.material, {
        emissiveIntensity: () => intensity * 8,
        duration: () => Math.random() * 0.6,
        delay: () => Math.random() * 0.1,
      });
      screenLight = object;
    }
  });
  let neckBone =
    character?.getObjectByName("Neck") ||
    character?.getObjectByName("spine005");
  if (window.innerWidth > 1024) {
    if (character) {
      tl1
        .fromTo(character.rotation, { y: 0 }, { y: 0.7, duration: 1 }, 0)
        .to(camera.position, { z: 22 }, 0)
        .fromTo(".character-model", { x: 0 }, { x: "-25%", duration: 1 }, 0)
        .to(".landing-container", { opacity: 0, duration: 0.4 }, 0)
        .to(".landing-container", { y: "40%", duration: 0.8 }, 0)
        .fromTo(".about-me", { y: "-50%" }, { y: "0%" }, 0);

      if (avatarScene) {
        avatarScene.userData.sitProgress = 0;
      }

      tl2
        .to(
          camera.position,
          { z: 75, y: 8.4, duration: 5.5, delay: 1.8, ease: "power3.inOut" },
          0
        )
        .to(".about-section", { y: "28%", duration: 5.5, delay: 0.6 }, 0)
        .to(".about-section", { opacity: 0, delay: 2.8, duration: 2 }, 0)
        .fromTo(
          ".character-model",
          { pointerEvents: "inherit" },
          { pointerEvents: "none", x: "-12%", delay: 2, duration: 4.5 },
          0
        )
        .to(
          character.rotation,
          { y: 0.92, x: 0.12, delay: 2.5, duration: 3, ease: "power2.inOut" },
          0
        )
        .fromTo(
          ".what-box-in",
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.8, delay: 5.0 },
          0
        )
        .fromTo(
          ".character-rim",
          { opacity: 1, scaleX: 1.4 },
          { opacity: 0, scale: 0, y: "-70%", duration: 4.5, delay: 2.2 },
          0.3
        )
        .to(
          ".character-hud",
          { opacity: 0, scale: 0.7, duration: 0.8, delay: 1.8 },
          0
        );

      if (deskScene) {
        tl2
          .set(deskScene, { visible: true }, 2.2)
          .fromTo(
            deskScene.position,
            { y: -5.5 },
            { y: 0, delay: 2.2, duration: 2.5, ease: "power2.out" },
            0
          );
      }
      if (avatarScene) {
        tl2
          .to(
            avatarScene.userData,
            { sitProgress: 1, delay: 2.0, duration: 2.8, ease: "power2.inOut" },
            0
          )
          .to(
            avatarScene.position,
            {
              y: 0.15,
              z: -0.15,
              delay: 2.0,
              duration: 2.8,
              ease: "power2.inOut",
            },
            0
          )
          .to(
            avatarScene.scale,
            {
              x: 6.75,
              y: 6.75,
              z: 6.75,
              delay: 2.0,
              duration: 2.8,
              ease: "power2.inOut",
            },
            0
          );
      }
      if (neckBone) {
        tl2.to(neckBone.rotation, { x: 0.25, delay: 3.2, duration: 2.5 }, 0);
      }
      if (monitor) {
        tl2
          .to(monitor.material, { opacity: 1, duration: 0.9, delay: 3.8 }, 0)
          .fromTo(
            monitor.position,
            { y: -10, z: 2 },
            { y: 0, z: 0, delay: 3.2, duration: 2.0 },
            0
          );
      }
      if (screenLight) {
        tl2.to(screenLight.material, { opacity: 1, duration: 1, delay: 4.0 }, 0);
      }

      tl3
        .fromTo(
          ".character-model",
          { y: "0%" },
          { y: "-100%", duration: 4, ease: "none", delay: 1 },
          0
        )
        .fromTo(".whatIDO", { y: 0 }, { y: "15%", duration: 2 }, 0)
        .to(character.rotation, { x: -0.04, duration: 2, delay: 1 }, 0);
    }
  } else {
    if (character) {
      const tM2 = gsap.timeline({
        scrollTrigger: {
          trigger: ".what-box-in",
          start: "top 70%",
          end: "bottom top",
        },
      });
      tM2.fromTo(
        ".what-box-in",
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.4, delay: 0 },
        0
      );
    }
  }
}

export function setAllTimeline() {
  const careerTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: ".career-section",
      start: "top 30%",
      end: "100% center",
      scrub: 0.9,
      invalidateOnRefresh: true,
    },
  });
  careerTimeline
    .fromTo(
      ".career-timeline",
      { maxHeight: "10%" },
      { maxHeight: "100%", duration: 0.5 },
      0
    )

    .fromTo(
      ".career-timeline",
      { opacity: 0 },
      { opacity: 1, duration: 0.1 },
      0
    )
    .fromTo(
      ".career-info-box",
      { opacity: 0 },
      { opacity: 1, stagger: 0.1, duration: 0.5 },
      0
    )
    .fromTo(
      ".career-dot",
      { animationIterationCount: "infinite" },
      {
        animationIterationCount: "1",
        delay: 0.3,
        duration: 0.1,
      },
      0
    );

  if (window.innerWidth > 1024) {
    careerTimeline.fromTo(
      ".career-section",
      { y: 0 },
      { y: 0, duration: 0.5, delay: 0.2 },
      0
    );
  } else {
    careerTimeline.fromTo(
      ".career-section",
      { y: 0 },
      { y: 0, duration: 0.5, delay: 0.2 },
      0
    );
  }
}
