declare module 'three' {
	export const MathUtils: any;
	export const SRGBColorSpace: any;
	export const sRGBEncoding: any;
	export class Scene { add: (...args: any[]) => void; }
	export class Clock { getDelta(): number; }
	export class PerspectiveCamera { constructor(fov: number, aspect: number, near: number, far: number); position: { set: (...args: any[]) => void }; }
	export class AmbientLight { constructor(color: number, intensity?: number); }
	export class DirectionalLight { constructor(color: number, intensity?: number); position: { set: (...args: any[]) => void; normalize: () => void } }
	export class Quaternion { setFromEuler: (e: any) => Quaternion; copy: (q: Quaternion) => Quaternion; slerp: (q: Quaternion, t: number) => Quaternion; }
	export class Euler { constructor(x?: number, y?: number, z?: number); }
}

