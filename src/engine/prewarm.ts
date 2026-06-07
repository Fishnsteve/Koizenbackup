export interface ModuleProgress {
	loaded: number;
	total: number;
	percentage: number;
	currentModule: string;
}

export async function prewarmAll(onProgress?: (p: ModuleProgress) => void) {
	const modules = [
		() => import('./GameEngine'),
		() => import('./PerformanceManager'),
		() => import('./FluidFishEngine'),
		() => import('./renderers/WaterBackgroundRenderer'),
		() => import('./renderers/PondFloorRenderer'),
		() => import('./renderers/ParallaxGardenRenderer'),
		() => import('./renderers/RippleRenderer'),
		() => import('./renderers/LilyPadRenderer'),
	];

	const total = modules.length;
	let loaded = 0;

	for (const load of modules) {
		const name = load.toString();
		try {
			await load();
		} finally {
			loaded += 1;
			onProgress?.({
				loaded,
				total,
				percentage: Math.round((loaded / total) * 100),
				currentModule: name,
			});
		}
	}
}