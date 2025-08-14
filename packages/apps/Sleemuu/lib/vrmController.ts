import type { GestureName, VrmTarget } from '../components/VRMViewer';

export type GestureStep = {
	gesture?: GestureName;
	target?: VrmTarget;
	durationMs?: number;
};

export type VRMController = {
	setGesture: (gesture: GestureName) => void;
	setTarget: (target: VrmTarget) => void;
	playSequence: (steps: GestureStep[]) => void;
	resetPose: () => void;
};

const registry = new Map<string, VRMController>();

export function registerVrmController(id: string, controller: VRMController): void {
	registry.set(id, controller);
}

export function unregisterVrmController(id: string): void {
	registry.delete(id);
}

export function getVrmController(id: string): VRMController | undefined {
	return registry.get(id);
}

export function setGesture(id: string, gesture: GestureName): void {
	registry.get(id)?.setGesture(gesture);
}

export function setTarget(id: string, target: VrmTarget): void {
	registry.get(id)?.setTarget(target);
}

export function playSequence(id: string, steps: GestureStep[]): void {
	registry.get(id)?.playSequence(steps);
}

export function resetPose(id: string): void {
	registry.get(id)?.resetPose();
}

