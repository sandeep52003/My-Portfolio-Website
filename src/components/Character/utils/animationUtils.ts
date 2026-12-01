import * as THREE from "three";
import { GLTF } from "three-stdlib";
import { eyebrowBoneNames, typingBoneNames } from "../../../data/boneData";

const setAnimations = (gltf: GLTF) => {
  let character = gltf.scene;
  const avatarTarget = character.getObjectByName("avatarScene") || character;
  let mixer = new THREE.AnimationMixer(avatarTarget);
  const deskScene = character.userData?.deskScene as THREE.Object3D | undefined;
  const deskAnimations =
    (character.userData?.deskAnimations as THREE.AnimationClip[]) || [];
  const deskMixer = deskScene ? new THREE.AnimationMixer(deskScene) : null;

  const morphMeshes: THREE.Mesh[] = [];
  avatarTarget.traverse((child: any) => {
    if (child.isMesh && child.morphTargetDictionary && child.morphTargetInfluences) {
      morphMeshes.push(child);
    }
  });

  const setMorph = (name: string, value: number) => {
    for (const mesh of morphMeshes) {
      const idx = mesh.morphTargetDictionary?.[name];
      if (idx !== undefined && mesh.morphTargetInfluences) {
        mesh.morphTargetInfluences[idx] = value;
      }
    }
  };

  const spine1 = character.getObjectByName("Spine1");
  const baseSpine1X = spine1 ? spine1.rotation.x : 0;

  const hips = avatarTarget.getObjectByName("Hips");
  const spine = avatarTarget.getObjectByName("Spine");
  const neck = avatarTarget.getObjectByName("Neck");
  const leftUpLeg = avatarTarget.getObjectByName("LeftUpLeg");
  const leftLeg = avatarTarget.getObjectByName("LeftLeg");
  const rightUpLeg = avatarTarget.getObjectByName("RightUpLeg");
  const rightLeg = avatarTarget.getObjectByName("RightLeg");
  const leftArm = avatarTarget.getObjectByName("LeftArm");
  const leftForeArm = avatarTarget.getObjectByName("LeftForeArm");
  const leftHand = avatarTarget.getObjectByName("LeftHand");
  const rightArm = avatarTarget.getObjectByName("RightArm");
  const rightForeArm = avatarTarget.getObjectByName("RightForeArm");
  const rightHand = avatarTarget.getObjectByName("RightHand");

  const makeTargetQuat = (
    bone: THREE.Object3D | undefined,
    rx: number,
    ry: number,
    rz: number
  ) => {
    if (!bone) return null;
    const tmp = new THREE.Object3D();
    tmp.quaternion.copy(bone.quaternion);
    if (rx) tmp.rotateX(rx);
    if (ry) tmp.rotateY(ry);
    if (rz) tmp.rotateZ(rz);
    return tmp.quaternion.clone();
  };

  // Capture clean bind-pose targets BEFORE IdleV4.2 animation modifies local transforms
  const seatedTargets = {
    hips: hips ? hips.quaternion.clone() : null,
    spine: makeTargetQuat(spine, 0.12, 0, 0),
    spine1: makeTargetQuat(spine1 ?? undefined, 0.06, 0, 0),
    neck: makeTargetQuat(neck, 0.08, 0, 0),
    leftUpLeg: makeTargetQuat(leftUpLeg, 1.5, 0, -0.08),
    rightUpLeg: makeTargetQuat(rightUpLeg, 1.5, 0, 0.08),
    leftLeg: makeTargetQuat(leftLeg, -1.48, 0, 0),
    rightLeg: makeTargetQuat(rightLeg, -1.48, 0, 0),
    leftArm: makeTargetQuat(leftArm, 0.85, -0.18, 0.72),
    rightArm: makeTargetQuat(rightArm, 0.85, 0.18, -0.72),
    leftForeArm: makeTargetQuat(leftForeArm, 0.06, 0.15, 1.32),
    rightForeArm: makeTargetQuat(rightForeArm, 0.06, -0.15, -1.32),
    leftHand: makeTargetQuat(leftHand, -0.25, 0, 0),
    rightHand: makeTargetQuat(rightHand, -0.25, 0, 0),
  };

  let elapsed = 0;
  let nextBlinkAt = 2.5;
  let hoverWeight = 0;
  let isHovering = false;
  let sitBlend = 0;

  if (gltf.animations && gltf.animations.length > 0) {
    const introClip = gltf.animations.find(
      (clip) => clip.name === "introAnimation"
    );
    if (introClip) {
      const introAction = mixer.clipAction(introClip);
      introAction.setLoop(THREE.LoopOnce, 1);
      introAction.clampWhenFinished = true;
      introAction.play();
    } else {
      // Play baked avatar idle animation (e.g. IdleV4.2(maya_head))
      const idleClip = gltf.animations[0];
      if (idleClip) {
        const idleAction = mixer.clipAction(idleClip);
        idleAction.setLoop(THREE.LoopRepeat, Infinity);
        idleAction.play();
      }
    }
    const clipNames = ["key1", "key2", "key5", "key6"];
    clipNames.forEach((name) => {
      const clip = THREE.AnimationClip.findByName(gltf.animations, name);
      if (clip) {
        const action = mixer?.clipAction(clip);
        action!.play();
        action!.timeScale = 1.2;
      }
    });
    if (THREE.AnimationClip.findByName(gltf.animations, "typing")) {
      const typingAction = createBoneAction(
        gltf,
        mixer,
        "typing",
        typingBoneNames
      );
      if (typingAction) {
        typingAction.enabled = true;
        typingAction.play();
        typingAction.timeScale = 1.2;
      }
    }
    if (deskMixer && deskAnimations.length > 0) {
      ["key1", "key2", "key5", "key6"].forEach((name) => {
        const clip = THREE.AnimationClip.findByName(deskAnimations, name);
        if (clip) {
          const action = deskMixer.clipAction(clip);
          action.play();
          action.timeScale = 1.2;
        }
      });
    }
  }

  function update(delta: number) {
    elapsed += delta;
    if (deskMixer && deskScene?.visible) {
      deskMixer.update(delta);
    }

    // Smoothly blend into seated typing posture synchronized with About -> Desk scroll transition
    const targetSit =
      typeof avatarTarget.userData?.sitProgress === "number"
        ? avatarTarget.userData.sitProgress
        : deskScene?.visible
        ? 1
        : 0;
    sitBlend += (targetSit - sitBlend) * Math.min(1, delta * 12);
    if (sitBlend > 0.01) {
      const k = sitBlend;
      if (hips && seatedTargets.hips) hips.quaternion.slerp(seatedTargets.hips, k);
      if (spine && seatedTargets.spine) spine.quaternion.slerp(seatedTargets.spine, k);
      if (spine1 && seatedTargets.spine1) spine1.quaternion.slerp(seatedTargets.spine1, k);
      if (neck && seatedTargets.neck) neck.quaternion.slerp(seatedTargets.neck, k);
      if (leftUpLeg && seatedTargets.leftUpLeg) leftUpLeg.quaternion.slerp(seatedTargets.leftUpLeg, k);
      if (rightUpLeg && seatedTargets.rightUpLeg) rightUpLeg.quaternion.slerp(seatedTargets.rightUpLeg, k);
      if (leftLeg && seatedTargets.leftLeg) leftLeg.quaternion.slerp(seatedTargets.leftLeg, k);
      if (rightLeg && seatedTargets.rightLeg) rightLeg.quaternion.slerp(seatedTargets.rightLeg, k);
      if (leftArm && seatedTargets.leftArm) leftArm.quaternion.slerp(seatedTargets.leftArm, k);
      if (rightArm && seatedTargets.rightArm) rightArm.quaternion.slerp(seatedTargets.rightArm, k);
      if (leftForeArm && seatedTargets.leftForeArm) leftForeArm.quaternion.slerp(seatedTargets.leftForeArm, k);
      if (rightForeArm && seatedTargets.rightForeArm) rightForeArm.quaternion.slerp(seatedTargets.rightForeArm, k);
      if (leftHand && seatedTargets.leftHand) leftHand.quaternion.slerp(seatedTargets.leftHand, k);
      if (rightHand && seatedTargets.rightHand) rightHand.quaternion.slerp(seatedTargets.rightHand, k);

      const typeMask = Math.max(0, (k - 0.7) / 0.3);
      const typeBobL = Math.sin(elapsed * 9) * 0.045 * typeMask;
      const typeBobR = Math.cos(elapsed * 9) * 0.045 * typeMask;
      if (leftForeArm) leftForeArm.rotateZ(typeBobL);
      if (rightForeArm) rightForeArm.rotateZ(typeBobR);
      if (leftHand) leftHand.rotateX(typeBobL * 1.4);
      if (rightHand) rightHand.rotateX(-typeBobR * 1.4);
    }

    // Subtle idle breathing fallback only if there is no baked animation
    if (spine1 && (!gltf.animations || gltf.animations.length === 0)) {
      spine1.rotation.x = baseSpine1X + Math.sin(elapsed * 1.4) * 0.012;
    }

    // Natural periodic eye blinking via ARKit morph targets
    if (morphMeshes.length > 0) {
      let blinkValue = 0;
      const timeSinceBlink = elapsed - nextBlinkAt;
      if (timeSinceBlink >= 0 && timeSinceBlink < 0.18) {
        blinkValue = Math.sin((timeSinceBlink / 0.18) * Math.PI);
      } else if (timeSinceBlink >= 0.18) {
        nextBlinkAt = elapsed + 2.8 + Math.random() * 2.5;
      }
      setMorph("eyeBlinkLeft", blinkValue);
      setMorph("eyeBlinkRight", blinkValue);

      // Smooth hover expression (brow lift + subtle smile)
      const targetHover = isHovering ? 1 : 0;
      hoverWeight += (targetHover - hoverWeight) * Math.min(1, delta * 8);
      setMorph("browInnerUp", hoverWeight * 0.45);
      setMorph("mouthSmileLeft", hoverWeight * 0.35);
      setMorph("mouthSmileRight", hoverWeight * 0.35);
    }
  }

  function startIntro() {
    if (gltf.animations && gltf.animations.length > 0) {
      const introClip = gltf.animations.find(
        (clip) => clip.name === "introAnimation"
      );
      if (introClip) {
        const introAction = mixer.clipAction(introClip);
        introAction.clampWhenFinished = true;
        introAction.reset().play();
      }
      setTimeout(() => {
        const blink = gltf.animations.find((clip) => clip.name === "Blink");
        if (blink) {
          mixer.clipAction(blink).play().fadeIn(0.5);
        }
      }, 2500);
    }
  }

  function hover(gltf: GLTF, hoverDiv: HTMLDivElement) {
    let eyeBrowUpAction =
      gltf.animations &&
      THREE.AnimationClip.findByName(gltf.animations, "browup")
        ? createBoneAction(gltf, mixer, "browup", eyebrowBoneNames)
        : null;
    if (eyeBrowUpAction) {
      eyeBrowUpAction.setLoop(THREE.LoopOnce, 1);
      eyeBrowUpAction.clampWhenFinished = true;
      eyeBrowUpAction.enabled = true;
    }
    const onHoverFace = () => {
      if (!isHovering) {
        isHovering = true;
        if (eyeBrowUpAction) {
          eyeBrowUpAction.reset();
          eyeBrowUpAction.enabled = true;
          eyeBrowUpAction.setEffectiveWeight(4);
          eyeBrowUpAction.fadeIn(0.5).play();
        }
      }
    };
    const onLeaveFace = () => {
      if (isHovering) {
        isHovering = false;
        eyeBrowUpAction?.fadeOut(0.6);
      }
    };
    if (!hoverDiv) return;
    hoverDiv.addEventListener("mouseenter", onHoverFace);
    hoverDiv.addEventListener("mouseleave", onLeaveFace);
    return () => {
      hoverDiv.removeEventListener("mouseenter", onHoverFace);
      hoverDiv.removeEventListener("mouseleave", onLeaveFace);
    };
  }
  return { mixer, update, startIntro, hover };
};

const createBoneAction = (
  gltf: GLTF,
  mixer: THREE.AnimationMixer,
  clip: string,
  boneNames: string[]
): THREE.AnimationAction | null => {
  const AnimationClip = THREE.AnimationClip.findByName(gltf.animations, clip);
  if (!AnimationClip) {
    console.error(`Animation "${clip}" not found in GLTF file.`);
    return null;
  }

  const filteredClip = filterAnimationTracks(AnimationClip, boneNames);

  return mixer.clipAction(filteredClip);
};

const filterAnimationTracks = (
  clip: THREE.AnimationClip,
  boneNames: string[]
): THREE.AnimationClip => {
  const filteredTracks = clip.tracks.filter((track) =>
    boneNames.some((boneName) => track.name.includes(boneName))
  );

  return new THREE.AnimationClip(
    clip.name + "_filtered",
    clip.duration,
    filteredTracks
  );
};

export default setAnimations;
