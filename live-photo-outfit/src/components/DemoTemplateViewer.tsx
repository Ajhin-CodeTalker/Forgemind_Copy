// Web demo only. Asset references are generated from both export manifests.
import React, { useEffect, useMemo, useRef } from 'react';
import { Asset } from 'expo-asset';
import * as THREE from 'three';
import { GLTFLoader } from 'three-stdlib';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from './threeRuntime';
import { getCostumeBodyAsset } from '../config/bodyAssets';
import type { BaseBodySelection } from '../constants/bodyType';
import type { DemoTemplate } from '../data/demoTemplates.generated';
import femaleContract from '../../assets/models/3D_Model_Female_V3_contract.json';
import maleContract from '../../assets/models/3D_Model_Male_V9_contract.json';

export type TestPose = { arm: { left?: boolean; right?: boolean }; head?: boolean };
export type PoseReport = { body: 'female' | 'male'; joint: 'left arm' | 'right arm' | 'head'; name: string; found: boolean; rotation: string }[];

function PoseDriver({ scene, bodyType, pose, onPoseReport }: { scene: THREE.Object3D; bodyType: BaseBodySelection; pose: TestPose; onPoseReport?: (report: PoseReport) => void }) {
  const joints = useMemo(() => {
    const contract = bodyType === 'female' ? femaleContract : maleContract;
    const names = contract.bones.map(b => b.name);
    const wanted = [names.find(n => /^upperarm[._]L$/i.test(n)), names.find(n => /^upperarm[._]R$/i.test(n)), contract.attach.wig[0]];
    if (__DEV__) scene.traverse(n => { if ((n as THREE.Bone).isBone || (n as THREE.SkinnedMesh).isSkinnedMesh) console.log('[pose scene]', bodyType, n.type, n.name); });
    return wanted.map(name => {
      const exact = name ? scene.getObjectByName(name) : undefined;
      const safe = name ? THREE.PropertyBinding.sanitizeNodeName(name) : '';
      const sanitized = safe ? scene.getObjectByName(safe) : undefined;
      if (__DEV__) console.log('[pose lookup]', bodyType, name, 'exact', exact?.name ?? 'undefined', 'sanitized', safe, sanitized?.name ?? 'undefined');
      const bone = (exact || sanitized) as THREE.Bone | undefined;
      return { name: name || '(missing from contract)', bone: bone?.isBone ? bone : undefined, rest: bone?.quaternion.clone() };
    });
  }, [scene, bodyType]);
  useEffect(() => {
    scene.updateMatrixWorld(true);
    joints.forEach(({ bone, rest }, i) => {
      if (!bone || !rest) return;
      const before = bone.rotation.toArray().slice(0, 3);
      bone.quaternion.copy(rest);
      const active = i === 0 ? pose.arm.left : i === 1 ? pose.arm.right : pose.head;
      if (active && i < 2 && bone.parent) {
        const parentWorld = new THREE.Quaternion();
        bone.parent.getWorldQuaternion(parentWorld);
        const axis = new THREE.Vector3(0, 0, 1).applyQuaternion(parentWorld.invert()).normalize();
        bone.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, (i === 0 ? 1 : -1) * Math.min(Math.PI / 3, Math.PI / 2)));
      } else if (active && i === 2) {
        bone.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4));
      }
      if (__DEV__) console.log('[pose rotation]', bodyType, bone.name, 'before', before, 'after', bone.rotation.toArray().slice(0, 3));
    });
    scene.updateMatrixWorld(true);
    onPoseReport?.(joints.map(({ name, bone }, i) => ({ body: bodyType, joint: (['left arm', 'right arm', 'head'] as const)[i], name: bone?.name || name, found: !!bone, rotation: bone ? bone.rotation.toArray().slice(0, 3).map(n => Number(n).toFixed(3)).join(', ') : 'missing' })));
  }, [scene, joints, pose, bodyType, onPoseReport]);
  return null;
}

export default function DemoTemplateViewer({ bodyType, entry, entries, tint, onError, pose, onPoseReport }: { bodyType: BaseBodySelection; entry?: DemoTemplate; entries?: { slot: string; entry: DemoTemplate; color: string }[]; tint: boolean; onError: (message: string) => void; pose?: TestPose; onPoseReport?: (report: PoseReport) => void }) {
  const gltf = useGLTF(Asset.fromModule(getCostumeBodyAsset(bodyType).glb).uri);
  const scene = useMemo(() => clone(gltf.scene), [gltf.scene]);
  return <><primitive object={scene} dispose={null} />{pose ? <PoseDriver scene={scene} bodyType={bodyType} pose={pose} onPoseReport={onPoseReport} /> : null}{entry ? <TemplateAttachment scene={scene} entry={entry} tint={tint} onError={onError} /> : null}{entries?.map(piece => <TemplateAttachment key={piece.slot} scene={scene} entry={piece.entry} color={piece.color} onError={onError} />)}</>;
}

export function TemplateAttachment({ scene, entry, tint = false, color, onError }: { scene: THREE.Object3D; entry: DemoTemplate; tint?: boolean; color?: string; onError: (message: string) => void }) {
  const prop = useRef<THREE.Object3D | null>(null);
  useFrame((_, delta) => { if (prop.current) prop.current.rotation.y += delta * 0.5; });
  useEffect(() => {
    let active = true;
    let piece: THREE.Object3D | null = null;
    prop.current = null;
    void (async () => {
      try {
        const loaded = await new GLTFLoader().loadAsync(Asset.fromModule(entry.asset).uri);
        let body: THREE.SkinnedMesh | undefined;
        scene.traverse(n => { if (!body && (n as THREE.SkinnedMesh).isSkinnedMesh && (n as THREE.SkinnedMesh).skeleton.bones.length === 23) body = n as THREE.SkinnedMesh; });
        if (!body) throw new Error('Body skin missing');
        const skeleton = body.skeleton;
        let matched = 0;
        loaded.scene.traverse(n => {
          const mesh = n as THREE.SkinnedMesh;
          if (!mesh.isMesh) return;
          if (mesh.isSkinnedMesh) {
            const names = mesh.skeleton.bones.map(b => b.name);
            if (names.length !== skeleton.bones.length || !names.every((n, i) => n === skeleton.bones[i].name)) throw new Error('Template joint order differs from body');
            mesh.bind(new THREE.Skeleton(names.map(n => skeleton.bones.find(b => b.name === n)!), mesh.skeleton.boneInverses), mesh.bindMatrix);
            matched++;
          }
          const colors = (() => { try { return JSON.parse(entry.color || 'null'); } catch { return null; } })();
          const apply = (old: THREE.Material) => {
            const m = old.clone() as THREE.MeshStandardMaterial;
            if (color) m.color?.set(color);
            else if (tint) m.color?.set('red');
            else if (entry.twotone !== 'applied' && Array.isArray(colors) && colors.length >= 3) m.color?.setRGB(colors[0], colors[1], colors[2]);
            else if (entry.twotone !== 'applied') m.color?.set('#808080');
            m.vertexColors = !!mesh.geometry.getAttribute('color') && !tint && !color;
            m.needsUpdate = true;
            return m;
          };
          mesh.material = Array.isArray(mesh.material) ? mesh.material.map(apply) : apply(mesh.material);
        });
        if (!matched && entry.category !== 'hair_studio' && entry.category !== 'props') throw new Error('Template has no skin');
        if (!active) return;
        if (entry.category === 'hair_studio') {
          const head = skeleton.bones.find(b => b.name === 'head');
          if (!head) throw new Error('Head bone missing');
          scene.add(loaded.scene); scene.updateMatrixWorld(true); head.attach(loaded.scene);
        } else if (entry.category === 'props') {
          loaded.scene.position.set(0.9, 1.0, 0); prop.current = loaded.scene; scene.add(loaded.scene);
        } else scene.add(loaded.scene);
        piece = loaded.scene;
      } catch (error) { if (active) onError(`Template ${entry.id}: ${error instanceof Error ? error.message : String(error)}`); }
    })();
    return () => { active = false; piece?.removeFromParent(); prop.current = null; };
  }, [scene, entry, tint, color, onError]);
  return null;
}
