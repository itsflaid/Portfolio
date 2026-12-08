<script lang="ts" module>
	// Koordinat dalam persen kanvas gambar; r = kemiringan mata (derajat). Ganti gambar = ukur ulang.
	export const EYES = {
		peek: {
			patch: '#070707',
			list: [
				{ x: 33.18, y: 77.2, w: 7.11, h: 19.55, r: 9.2 },
				{ x: 59.61, y: 77.35, w: 7.97, h: 19.43, r: 0.5 }
			]
		},
		pointDown: {
			patch: '#0f0e0e',
			list: [
				{ x: 34.18, y: 39.96, w: 4.53, h: 8, r: -18.7 },
				{ x: 51.68, y: 37.39, w: 5.59, h: 8.2, r: -16.6 }
			]
		},
		sit: {
			patch: '#120f10',
			list: [
				{ x: 30.04, y: 48.81, w: 1.52, h: 8.53, r: -1.6 },
				{ x: 44.37, y: 45.75, w: 6.36, h: 11.4, r: -0.2 }
			]
		},
		sitNote: {
			patch: '#141213',
			list: [
				{ x: 52.25, y: 47.73, w: 3.71, h: 9.5, r: 0 },
				{ x: 63.88, y: 45.37, w: 3.27, h: 9, r: 0 }
			]
		},
		sleep: {
			patch: '#141414',
			list: [
				{ x: 24.46, y: 65.06, w: 3.72, h: 13.88, r: -25.7 },
				{ x: 36.16, y: 56.21, w: 4.09, h: 14.77, r: -27.1 }
			]
		}
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	// Dipasang di dalam pembungkus yang ukurannya persis sama dengan gambar, supaya ikut bergerak.
	let { pose, closed = false }: { pose: keyof typeof EYES; closed?: boolean } = $props();

	let blinking = $state(false);

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let timer: ReturnType<typeof setTimeout>;
		const wait = () => {
			timer = setTimeout(() => {
				blinking = true;
				timer = setTimeout(() => {
					blinking = false;
					wait();
				}, 110);
			}, 2500 + Math.random() * 2500);
		};
		wait();
		return () => clearTimeout(timer);
	});
</script>

{#each EYES[pose].list as eye}
	<span
		class="blink"
		class:is-closed={closed || blinking}
		aria-hidden="true"
		style="left:{eye.x - eye.w / 2}%;top:{eye.y - eye.h / 2}%;width:{eye.w}%;height:{eye.h}%;rotate:{eye.r}deg"
	>
		<span class="blink__patch" style:background={EYES[pose].patch}></span>
		<span class="blink__eye"></span>
	</span>
{/each}

<style>
	.blink {
		position: absolute;
		display: block;
		pointer-events: none;
	}
	.blink__patch,
	.blink__eye {
		position: absolute;
		display: block;
		border-radius: 50%;
	}
	/* Sedikit lebih besar dari mata asli supaya sisa putihnya tidak mengintip. */
	.blink__patch {
		inset: -2.5px;
	}
	.blink__eye {
		inset: 0;
		background: #fcfcfc;
		transition: scale 0.08s;
	}
	.is-closed .blink__eye {
		scale: 1 0.09;
	}
</style>
