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
		// Dipakai bersama oleh ask-idle dan ask-answer: mata keduanya identik.
		ask: {
			patch: '#101010',
			list: [
				{ x: 25.48, y: 47.38, w: 4.74, h: 9.63, r: -1.9 },
				{ x: 43.68, y: 46.58, w: 5.79, h: 10.12, r: -4.6 }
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

	// Tambalan gelap hanya 2.5px lebih besar dari mata; geser lebih jauh dari ini dan putih mata keluar dari tambalan.
	const MAX_SHIFT = 2.2;
	// Batas geser relatif ukuran mata, supaya mata yang tipis (sit kiri) tidak lari keluar kotaknya.
	const MAX_SHIFT_RATIO = 0.2;

	const unit = (v: number) => Math.max(-1, Math.min(1, v));
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	// Dipasang di dalam pembungkus yang ukurannya persis sama dengan gambar, supaya ikut bergerak.
	// closed = mata tertutup permanen (maskot tidur): kedip dan ikut kursor berhenti.
	// nudge: naik setiap kali maskot dicolek; mata berkedip sekali pada tiap kenaikan.
	let { pose, closed = false, nudge = 0 }: { pose: keyof typeof EYES; closed?: boolean; nudge?: number } = $props();

	let blinking = $state(false);
	let wraps: HTMLElement[] = [];
	let looks: HTMLElement[] = [];
	let pointer: { x: number; y: number } | null = null;
	let frame = 0;

	let flickTimer: ReturnType<typeof setTimeout>;
	let lastNudge = 0;

	$effect(() => {
		if (nudge === lastNudge) return;
		lastNudge = nudge;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		blinking = true;
		clearTimeout(flickTimer);
		flickTimer = setTimeout(() => (blinking = false), 160);
	});

	function rest() {
		for (const el of looks) if (el) el.style.translate = '0px 0px';
	}

	function look() {
		frame = 0;
		if (!pointer || closed) return;
		const halfW = window.innerWidth / 2;
		const halfH = window.innerHeight / 2;

		EYES[pose].list.forEach((eye, i) => {
			const wrap = wraps[i];
			const el = looks[i];
			if (!wrap || !el) return;

			const box = wrap.getBoundingClientRect();
			const dx = unit((pointer!.x - (box.left + box.width / 2)) / halfW);
			const dy = unit((pointer!.y - (box.top + box.height / 2)) / halfH);
			const sx = dx * Math.min(MAX_SHIFT, wrap.offsetWidth * MAX_SHIFT_RATIO);
			const sy = dy * Math.min(MAX_SHIFT, wrap.offsetHeight * MAX_SHIFT_RATIO);

			// Pembungkus mata miring sebesar eye.r, jadi geseran di dalamnya diputar balik agar arah di layar tetap lurus.
			const rad = (eye.r * Math.PI) / 180;
			const a = sx * Math.cos(rad) + sy * Math.sin(rad);
			const b = -sx * Math.sin(rad) + sy * Math.cos(rad);
			el.style.translate = `${a}px ${b}px`;
		});
	}

	function schedule() {
		if (!frame) frame = requestAnimationFrame(look);
	}

	// Tidur: mata kembali ke tengah. Bangun: langsung menghadap kursor terakhir tanpa menunggu gerakan baru.
	$effect(() => {
		if (closed) rest();
		else if (pointer) schedule();
	});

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

		// Layar sentuh tidak punya kursor; pointermove dari jari saat scroll tidak dipakai.
		const onMove = (e: PointerEvent) => {
			if (e.pointerType === 'touch') return;
			pointer = { x: e.clientX, y: e.clientY };
			if (!closed) schedule();
		};
		window.addEventListener('pointermove', onMove, { passive: true });

		return () => {
			clearTimeout(timer);
			clearTimeout(flickTimer);
			cancelAnimationFrame(frame);
			window.removeEventListener('pointermove', onMove);
		};
	});
</script>

{#each EYES[pose].list as eye, i}
	<span
		class="blink"
		class:is-closed={closed || blinking}
		aria-hidden="true"
		bind:this={wraps[i]}
		style="left:{eye.x - eye.w / 2}%;top:{eye.y - eye.h / 2}%;width:{eye.w}%;height:{eye.h}%;rotate:{eye.r}deg"
	>
		<span class="blink__patch" style:background={EYES[pose].patch}></span>
		<span class="blink__eye" bind:this={looks[i]}></span>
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
		transition:
			scale 0.08s,
			translate 0.2s ease-out;
	}
	.is-closed .blink__eye {
		scale: 1 0.09;
	}
</style>
