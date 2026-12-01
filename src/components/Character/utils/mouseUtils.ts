import * as THREE from "three";

export const handleMouseMove = (
  event: MouseEvent,
  setMousePosition: (x: number, y: number) => void
) => {
  const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
  const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
  setMousePosition(mouseX, mouseY);
};

export const handleTouchMove = (
  event: TouchEvent,
  setMousePosition: (x: number, y: number) => void
) => {
  const mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
  const mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
  setMousePosition(mouseX, mouseY);
};

export const handleTouchEnd = (
  setMousePosition: (
    x: number,
    y: number,
    interpolationX: number,
    interpolationY: number
  ) => void
) => {
  setTimeout(() => {
    setMousePosition(0, 0, 0.03, 0.03);
    setTimeout(() => {
      setMousePosition(0, 0, 0.1, 0.2);
    }, 1000);
  }, 2000);
};

export const handleHeadRotation = (
  headBone: THREE.Object3D,
  mouseX: number,
  mouseY: number,
  interpolationX: number,
  interpolationY: number,
  lerp: (x: number, y: number, t: number) => number
) => {
  if (!headBone) return;
  const baseX = headBone.userData.baseRotX ?? 0;
  const baseY = headBone.userData.baseRotY ?? 0;
  const prevOffsetX = headBone.userData.offsetX ?? 0;
  const prevOffsetY = headBone.userData.offsetY ?? 0;

  let targetOffsetX = 0;
  let targetOffsetY = 0;

  if (window.scrollY < 200) {
    const maxRotationY = 0.35;
    const maxRotationX = 0.2;
    const clampedY = Math.max(-1, Math.min(1, mouseY));
    targetOffsetY = mouseX * maxRotationY;
    targetOffsetX = -clampedY * maxRotationX;
  } else if (window.innerWidth > 1024) {
    targetOffsetX = -0.12;
    targetOffsetY = -0.25;
  }

  const nextOffsetX = lerp(prevOffsetX, targetOffsetX, interpolationX);
  const nextOffsetY = lerp(prevOffsetY, targetOffsetY, interpolationY);
  headBone.userData.offsetX = nextOffsetX;
  headBone.userData.offsetY = nextOffsetY;

  if (headBone.userData.hasBakedTrack) {
    headBone.rotation.x += nextOffsetX;
    headBone.rotation.y += nextOffsetY;
  } else {
    headBone.rotation.x = baseX + nextOffsetX;
    headBone.rotation.y = baseY + nextOffsetY;
  }
};
