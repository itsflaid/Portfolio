import type { Project } from './data/project';

let openFn: ((project: Project) => void) | null = null;
let closeFn: (() => void) | null = null;

export function registerPreviewLightbox(fn: (project: Project) => void) {
	openFn = fn;
}

export function openPreviewLightbox(project: Project) {
	openFn?.(project);
}

export function registerPreviewLightboxClose(fn: () => void) {
	closeFn = fn;
}

export function onPreviewLightboxClose() {
	closeFn?.();
}
