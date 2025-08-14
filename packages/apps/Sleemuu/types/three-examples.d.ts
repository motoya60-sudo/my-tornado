declare module 'three/examples/jsm/controls/OrbitControls.js' {
	import { Camera, EventDispatcher } from 'three';
	export class OrbitControls extends EventDispatcher<any> {
		constructor(object: Camera, domElement?: HTMLElement);
		update(): void;
		target: any;
		enableDamping: boolean;
		dampingFactor: number;
		enableZoom: boolean;
		minDistance: number;
		maxDistance: number;
	}
}

declare module 'three/examples/jsm/loaders/GLTFLoader.js' {
	import { Loader } from 'three';
	export class GLTFLoader extends Loader {
		load(
			url: string,
			onLoad: (gltf: any) => void,
			onProgress?: (event: any) => void,
			onError?: (event: any) => void
		): void;
		register(parser: (p: any) => any): this;
	}
}

