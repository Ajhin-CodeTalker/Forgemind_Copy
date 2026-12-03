import React, { useEffect, useMemo, useState } from 'react';
import { Asset } from 'expo-asset';
import * as THREE from 'three';
import { GLTFLoader } from 'three-stdlib';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useGLTF } from './threeRuntime';
import { getCostumeBodyAsset } from '../config/bodyAssets';

export type FemaleTestPiece = 'off' | 'tunic' | 'bob' | 'twotone' | 'missing';
const assets = {
  tunic: require('../../assets/models/female-export/templates/tops/adventurer_leather_tunic.glb'),
  bob: require('../../assets/models/female-export/templates/hair/bob_curly.glb'),
  twotone: require('../../assets/models/female-export/templates/hair/tt_cruella.glb'),
};

export default function FemaleTemplateTest({ piece, onError, tintRed, pose }: { piece: FemaleTestPiece; onError: (message: string) => void; tintRed: boolean; pose: { arm: { left?: boolean; right?: boolean }; head?: boolean } }) {
  const body = useGLTF(Asset.fromModule(getCostumeBodyAsset('female').glb).uri);
  const scene = useMemo(() => clone(body.scene), [body.scene]);
  const [garment, setGarment] = useState<THREE.Object3D | null>(null);
  const testBones = useMemo(() => {
    const arm = scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('upperarm.L')) as THREE.Bone | undefined;
    const head = scene.getObjectByName('head') as THREE.Bone | undefined;
    return { arm, head, armRest: arm?.quaternion.clone(), headRest: head?.quaternion.clone() };
  }, [scene]);

  // Test-only poses always start from the saved rest pose.
  useEffect(() => {
    if (testBones.arm && testBones.armRest) {
      testBones.arm.quaternion.copy(testBones.armRest);
      if (pose.arm.left) testBones.arm.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 4));
      else if (pose.arm.right) testBones.arm.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 4));
    }
    if (testBones.head && testBones.headRest) {
      testBones.head.quaternion.copy(testBones.headRest);
      if (pose.head) testBones.head.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4));
    }
  }, [testBones, pose]);

  useEffect(() => {
    garment?.traverse(node => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach(material => {
        const colorMaterial = material as THREE.MeshStandardMaterial;
        if (!colorMaterial.color) return;
        colorMaterial.color.copy(tintRed ? new THREE.Color('red') : material.userData.testOriginalColor);
        material.vertexColors = !!mesh.geometry.getAttribute('color') && !tintRed;
        material.needsUpdate = true;
      });
    });
  }, [garment, tintRed]);

  useEffect(() => {
    let active = true;
    setGarment(null);
    onError('');
    if (piece === 'off') return () => { active = false; };
    void (async () => {
      let stage = 'asset resolution';
      try {
        let uri = 'file:///forgemind-missing-test-template.glb';
        if (piece !== 'missing') {
          uri = Asset.fromModule(assets[piece]).uri;
        }
        stage = 'GLB load and parse';
        const gltf = await new GLTFLoader().loadAsync(uri);
        stage = 'skeleton binding and material setup';
        let bodyMesh: THREE.SkinnedMesh | undefined;
        scene.traverse(node => {
          const mesh = node as THREE.SkinnedMesh;
          if (mesh.isSkinnedMesh && mesh.skeleton.bones.length === 23) bodyMesh = mesh;
        });
        if (!bodyMesh) throw new Error('Body skeleton unavailable');
        const bodySkeleton = bodyMesh.skeleton;
        let count = 0;
        gltf.scene.traverse(node => {
          const mesh = node as THREE.SkinnedMesh;
          if (!mesh.isSkinnedMesh) return;
          const names = mesh.skeleton.bones.map(bone => bone.name);
          const bodyNames = bodySkeleton.bones.map(bone => bone.name);
          const matches = names.length === bodyNames.length && names.every((name, i) => name === bodyNames[i]);
          console.log(`[Female template test] ${piece}: joints match V3: ${matches}`);
          if (!matches) throw new Error('Template joints do not match body');
          const bones = names.map(name => bodySkeleton.bones.find(bone => bone.name === name)!);
          mesh.bind(new THREE.Skeleton(bones, mesh.skeleton.boneInverses), mesh.bindMatrix);
          const prepareMaterial = (original: THREE.Material) => {
            const material = original.clone() as THREE.MeshStandardMaterial;
            if (piece === 'bob' && material.color) material.color.setRGB(0.95, 0.52, 0.15);
            material.userData.testOriginalColor = material.color?.clone();
            material.vertexColors = !!mesh.geometry.getAttribute('color');
            material.needsUpdate = true;
            return material;
          };
          mesh.material = Array.isArray(mesh.material) ? mesh.material.map(prepareMaterial) : prepareMaterial(mesh.material);
          count++;
        });
        if (!count) throw new Error('Template has no skinned mesh');
        if (active) setGarment(gltf.scene);
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        if (active) onError(`Test garment could not load.\nTest error (${piece}, ${stage}): ${detail}`);
        console.warn('[Female template test] load failed', error);
      }
    })();
    return () => { active = false; };
  }, [piece, scene, onError]);

  return <primitive object={scene} dispose={null}>{garment ? <primitive object={garment} /> : null}</primitive>;
}
