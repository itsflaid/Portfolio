<script lang="ts">
	import { onMount } from 'svelte';
	import Lenis from 'lenis';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { setLenis } from '$lib/scroll';

	let lenis: Lenis | null = null;

	onMount(() => {
		if ('scrollRestoration' in history) {
			history.scrollRestoration = 'manual';
		}
		window.scrollTo(0, 0);

		gsap.registerPlugin(ScrollTrigger);

		ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });

		let cancelled = false;
		const fontsReady = document.fonts?.ready ?? Promise.resolve();
		const loadReady =
			document.readyState === 'complete'
				? Promise.resolve()
				: new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }));

		Promise.all([fontsReady, loadReady]).then(() => {
			if (!cancelled) ScrollTrigger.refresh();
		});

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			return () => {
				cancelled = true;
			};
		}

		lenis = new Lenis({
			lerp: 0.085,
			wheelMultiplier: 0.9
		});
		setLenis(lenis);

		lenis.on('scroll', ScrollTrigger.update);

		// Satu jam untuk Lenis dan GSAP. `time` dari ticker sudah dihaluskan lagSmoothing:
		// gap frame > 50 ms dihitung 33 ms oleh KEDUANYA.
		const raf = (time: number) => lenis?.raf(time * 1000);
		gsap.ticker.add(raf);
		gsap.ticker.lagSmoothing(50, 33);

		return () => {
			cancelled = true;
			gsap.ticker.remove(raf);
			lenis?.destroy();
			lenis = null;
			setLenis(null);
		};
	});
</script>

<slot />