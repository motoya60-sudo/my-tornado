import * as THREE_VRM from '@pixiv/three-vrm';
import { Asset } from 'expo-asset';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Platform } from 'react-native';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type VrmPoseEuler = { x?: number; y?: number; z?: number };
export type VrmTarget = {
	expressions: Record<string, number>;
	pose: Record<string, VrmPoseEuler>;
};
export type GestureName =
    | 'NEUTRAL'
    | 'HAPPY'
    | 'ANGRY'
    | 'SAD'
    | 'RELAXED'
    | 'SURPRISED'
    | 'BLINK'
    | 'BLINK_LEFT'
    | 'BLINK_RIGHT'
    | 'LOOK_UP'
    | 'LOOK_DOWN'
    | 'LOOK_LEFT'
    | 'LOOK_RIGHT'
    | 'V_AA'
    | 'V_IH'
    | 'V_OU'
    | 'V_EE'
    | 'V_OH'
    | 'NOD'
    | 'HEAD_LEFT'
    | 'HEAD_RIGHT'
    | 'WAVE'
    | 'WAVE_RIGHT'
    | 'WAVE_LEFT';

type Props = {
	controllerId?: string;
	target?: VrmTarget;
	gesture?: GestureName;
};

export default function VRMViewer({ controllerId, target, gesture }: Props) {
	const vrmRef = useRef<THREE_VRM.VRM | null>(null);
	const clockRef = useRef(new THREE.Clock());
	const rafRef = useRef<number | null>(null);
	const isMountedRef = useRef(true);

	// Animated state caches
	const currentExpressionsRef = useRef<Record<string, number>>({});
	const targetExpressionsRef = useRef<Record<string, number>>({});
	const currentPoseRef = useRef<Record<string, THREE.Quaternion>>({});
	const targetPoseRef = useRef<Record<string, VrmPoseEuler>>({});
	const sequenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		isMountedRef.current = true;
		return () => {
			isMountedRef.current = false;
			if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
		};
	}, []);

// Preset gestures for the fixed model (uses common VRM preset expression names)
const gesturePresets = useMemo<Record<GestureName, VrmTarget>>(
    () => ({
        NEUTRAL: { expressions: {}, pose: {} },

        // Emotions (VRM standard often uses: joy, angry, sorrow, relaxed/sad, surprised)
        HAPPY: { expressions: { joy: 1 }, pose: {} },
        ANGRY: { expressions: { angry: 1 }, pose: {} },
        SAD: { expressions: { sorrow: 1 }, pose: {} },
        RELAXED: { expressions: { relaxed: 1 }, pose: {} },
        SURPRISED: { expressions: { surprised: 1 }, pose: {} },

        // Blinks
        BLINK: { expressions: { blink: 1 }, pose: {} },
        BLINK_LEFT: { expressions: { blinkLeft: 1 }, pose: {} },
        BLINK_RIGHT: { expressions: { blinkRight: 1 }, pose: {} },

        // Look directions (note: many models support expression-based look; we also provide head pose variants below)
        LOOK_UP: { expressions: { lookUp: 1 }, pose: {} },
        LOOK_DOWN: { expressions: { lookDown: 1 }, pose: {} },
        LOOK_LEFT: { expressions: { lookLeft: 1 }, pose: {} },
        LOOK_RIGHT: { expressions: { lookRight: 1 }, pose: {} },

        // Visemes (VRM 1.0 typical names)
        V_AA: { expressions: { aa: 1 }, pose: {} },
        V_IH: { expressions: { ih: 1 }, pose: {} },
        V_OU: { expressions: { ou: 1 }, pose: {} },
        V_EE: { expressions: { ee: 1 }, pose: {} },
        V_OH: { expressions: { oh: 1 }, pose: {} },

        // Simple head poses
        NOD: { expressions: {}, pose: { head: { x: -0.4 } } },
        HEAD_LEFT: { expressions: {}, pose: { head: { z: 0.5 } } },
        HEAD_RIGHT: { expressions: {}, pose: { head: { z: -0.5 } } },

        // Waves (right/left)
        WAVE: {
            expressions: { joy: 0.5 },
            pose: {
                rightUpperArm: { z: -2.5 },
                rightLowerArm: { x: -1.0 },
            },
        },
        WAVE_RIGHT: {
            expressions: { joy: 0.5 },
            pose: {
                rightUpperArm: { z: -2.5 },
                rightLowerArm: { x: -1.0 },
            },
        },
        WAVE_LEFT: {
            expressions: { joy: 0.5 },
            pose: {
                leftUpperArm: { z: 2.5 },
                leftLowerArm: { x: -1.0 },
            },
        },
    }),
    []
);

// Update target on prop changes (gesture has priority)
useEffect(() => {
    if (gesture) {
        const preset = gesturePresets[gesture];
        targetExpressionsRef.current = { ...(preset?.expressions ?? {}) };
        targetPoseRef.current = { ...(preset?.pose ?? {}) };
        return;
    }
    if (target) {
        targetExpressionsRef.current = { ...(target.expressions ?? {}) };
        targetPoseRef.current = { ...(target.pose ?? {}) };
    }
}, [gesture, gesturePresets, target]);

	// Register controller for external control
	useEffect(() => {
		if (!controllerId) return;
		const { registerVrmController, unregisterVrmController } = require('../lib/vrmController') as typeof import('../lib/vrmController');
		registerVrmController(controllerId, {
			setGesture: (g) => {
				const preset = gesturePresets[g];
				targetExpressionsRef.current = { ...(preset?.expressions ?? {}) };
				targetPoseRef.current = { ...(preset?.pose ?? {}) };
			},
			setTarget: (t) => {
				targetExpressionsRef.current = { ...(t?.expressions ?? {}) };
				targetPoseRef.current = { ...(t?.pose ?? {}) };
			},
			playSequence: (steps) => {
				if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current);
				let i = 0;
				const run = () => {
					const s = steps[i];
					if (!s) return;
					if (s.gesture) {
						const preset = gesturePresets[s.gesture];
						targetExpressionsRef.current = { ...(preset?.expressions ?? {}) };
						targetPoseRef.current = { ...(preset?.pose ?? {}) };
					}
					if (s.target) {
						targetExpressionsRef.current = { ...(s.target.expressions ?? {}) };
						targetPoseRef.current = { ...(s.target.pose ?? {}) };
					}
					i += 1;
					if (i < steps.length) {
						sequenceTimerRef.current = setTimeout(run, s.durationMs ?? 800);
					}
				};
				run();
			},
			resetPose: () => {
				targetExpressionsRef.current = {};
				targetPoseRef.current = {};
			},
		});
		return () => {
			unregisterVrmController(controllerId);
			if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current);
		};
	}, [controllerId, gesturePresets]);

	const onContextCreate = useCallback(async (gl: WebGLRenderingContext) => {
		const { drawingBufferWidth: width, drawingBufferHeight: height } = gl as any;
		// Use expo-three Renderer (typed as any to avoid type gaps)
		const renderer: any = new Renderer({ gl } as any);
		renderer.setSize(width, height);
		renderer.setPixelRatio(Platform.OS === 'ios' ? 2 : 1);
		// Color management / tone mapping to avoid dark rendering
		// @ts-ignore - present at runtime
		renderer.outputEncoding = (THREE as any).sRGBEncoding ?? THREE.SRGBColorSpace;
		// @ts-ignore
		renderer.toneMappingExposure = 1.2;

		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
		camera.position.set(0, 1.2, 1.5);
		// Aim camera at head-height
		(camera as any).lookAt?.(0, 1.2, 0);

		// Improve visibility
		if (typeof (renderer as any).setClearColor === 'function') {
			(renderer as any).setClearColor(0x222222, 1);
		}

		// Controls
		const controls = new OrbitControls(camera, (renderer as any).domElement as unknown as HTMLElement);
		controls.target.set(0, 1.0, 0);

		// Lights
		// Brighter ambient + multiple lights to avoid fully black surfaces
		scene.add(new THREE.AmbientLight(0xffffff, 1.0));
		const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
		dirLight.position.set(1, 2, 1);
		scene.add(dirLight);
		const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.6);
		dirLight2.position.set(-1, 1, -1);
		scene.add(dirLight2);
		const Hemi = (THREE as any).HemisphereLight;
		if (typeof Hemi === 'function') {
			const hemi = new Hemi(0xffffff, 0x444444, 0.6);
			hemi.position.set(0, 2, 0);
			scene.add(hemi);
		}

		// Load VRM asset
		const asset = Asset.fromModule(require('../assets/avatar.vrm'));
		await asset.downloadAsync();
		const uri = (asset as any).localUri ?? asset.uri;

		const loader = new GLTFLoader();
		loader.register((parser: any) => new (THREE_VRM as any).VRMLoaderPlugin(parser));

		// In React Native, reliably fetch and parse the VRM (GLB) as ArrayBuffer
		const res = await fetch(uri);
		const arrayBuffer = await res.arrayBuffer();
		await new Promise<void>((resolve, reject) => {
			// @ts-ignore - parse exists at runtime on GLTFLoader
			(loader as any).parse(
				arrayBuffer,
				'',
				(gltf: any) => {
					const vrm: THREE_VRM.VRM = gltf.userData.vrm;
					vrm.scene.rotation.y = Math.PI;
					scene.add(vrm.scene);
					vrmRef.current = vrm;

					// Initialize expressions map to 0
					const exprManager: any = (vrm as any).expressionManager;
					if (exprManager) {
						const names: string[] = exprManager._expressionMap
							? Object.keys(exprManager._expressionMap)
							: Object.keys(exprManager.expressionMap ?? {});
						names.forEach((n) => {
							if (currentExpressionsRef.current[n] == null) currentExpressionsRef.current[n] = 0;
						});
					}

					resolve();
				},
				(err: unknown) => reject(err)
			);
		});

		const animate = () => {
			if (!isMountedRef.current) return;
			rafRef.current = requestAnimationFrame(animate);
			const delta = clockRef.current.getDelta();
			const vrm = vrmRef.current;
			if (vrm) {
				// Interpolate expressions
				const exprManager: any = (vrm as any).expressionManager;
				if (exprManager) {
					const names: string[] = exprManager._expressionMap
						? Object.keys(exprManager._expressionMap)
						: Object.keys(exprManager.expressionMap ?? {});
					names.forEach((n) => {
						const targetValue = targetExpressionsRef.current[n] ?? 0;
						const currentValue = currentExpressionsRef.current[n] ?? 0;
						const next = THREE.MathUtils.lerp(currentValue, targetValue, 0.1);
						currentExpressionsRef.current[n] = next;
						if (typeof exprManager.setValue === 'function') exprManager.setValue(n, next);
					});
					if (typeof exprManager.update === 'function') exprManager.update();
				}

				// Interpolate pose
				const humanoid: any = (vrm as any).humanoid;
				if (humanoid) {
					Object.keys(targetPoseRef.current).forEach((boneName) => {
						const euler = targetPoseRef.current[boneName] ?? {};
						const boneNode: any = humanoid.getBoneNode?.(boneName);
						if (boneNode) {
							const targetQuat = new THREE.Quaternion().setFromEuler(
								new THREE.Euler(euler.x ?? 0, euler.y ?? 0, euler.z ?? 0)
							);
							const currentQuat =
								currentPoseRef.current[boneName] ?? boneNode.quaternion.clone();
							currentQuat.slerp(targetQuat, 0.1);
							boneNode.quaternion.copy(currentQuat);
							currentPoseRef.current[boneName] = currentQuat;
						}
					});
				}

				if (typeof (vrm as any).update === 'function') (vrm as any).update(delta);
			}
			controls.update();
			renderer.render(scene, camera);
			// @ts-ignore
			gl.endFrameEXP();
		};

		animate();
	}, []);

	return <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />;
}

