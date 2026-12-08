<script lang="ts">
	import { onMount } from 'svelte';

	// gsap dimuat dinamis di browser. Komponen ini ada di layout root, jadi ikut dirender di server
	// (termasuk halaman 404); import statis membuat serverless Vercel gagal memuat gsap (ESM) -> 500.
	type Gsap = typeof import('gsap').gsap;
	type Timeline = ReturnType<Gsap['timeline']>;
	let gsap: Gsap;

	const IDLE_MS = 15_000;
	// Abaikan peristiwa tepat setelah layar gelap muncul: scroll sisa dan layout bisa memicu event palsu.
	const GRACE_MS = 600;
	// Posisi huruf Z dalam persen dari kanvas gambar, dari yang terbesar ke yang terkecil.
	const ZS = [
		{ left: 37.25, top: 0, w: 9.39 },
		{ left: 34.53, top: 16.71, w: 6.61 },
		{ left: 38.96, top: 26.39, w: 4.72 }
	];

	let root: HTMLElement;
	let body: HTMLElement;
	let zEls: HTMLElement[] = $state([]);

	function start() {
		let timer: ReturnType<typeof setTimeout> | undefined;
		let active = false;
		let shownAt = 0;
		let pointer = { x: -1, y: -1 };
		let origin = { x: -1, y: -1 };
		let life: Timeline | undefined;

		function show() {
			if (active || document.visibilityState !== 'visible') {
				arm();
				return;
			}
			active = true;
			shownAt = performance.now();
			origin = { ...pointer };

			life?.kill();
			gsap.set(root, { visibility: 'visible' });
			gsap.set(body, { transformOrigin: '50% 100%' });
			gsap.set(zEls, { opacity: 0 });

			life = gsap.timeline();
			life
				.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power1.out' })
				.fromTo(body, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power2.out' }, 0.2);

			// Napas, goyang kepala sangat pelan, dan kedutan kecil sesekali.
			life.add(() => {
				gsap.to(body, { scaleY: 1.025, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
				gsap.to(body, { skewX: 0.8, duration: 3.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
				gsap
					.timeline({ repeat: -1, repeatDelay: 4.5 })
					.to(body, { y: -5, duration: 0.12, ease: 'power2.out' })
					.to(body, { y: 0, duration: 0.5, ease: 'bounce.out' });
			}, 1);

			// Huruf Z muncul dari yang terkecil, naik pelan sambil melayang, lalu memudar bersama.
			const order = [...zEls].reverse();
			gsap
				.timeline({ repeat: -1, delay: 1.2 })
				.fromTo(
					order,
					{ opacity: 0, scale: 0.5, y: 14, x: -6 },
					{ opacity: 1, scale: 1, y: 0, x: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.55 }
				)
				.to(order, { y: -10, x: 6, duration: 1.4, ease: 'sine.inOut', stagger: 0.1 }, '>-0.2')
				.to(order, { opacity: 0, y: -34, x: 14, duration: 0.8, ease: 'power1.in', stagger: 0.1 }, '>');
		}

		function hide() {
			active = false;
			life?.kill();
			gsap.killTweensOf([body, ...zEls]);
			gsap.to(root, {
				opacity: 0,
				duration: 0.25,
				ease: 'power1.out',
				overwrite: true,
				onComplete: () => void gsap.set(root, { visibility: 'hidden' })
			});
		}

		function arm() {
			clearTimeout(timer);
			timer = setTimeout(show, IDLE_MS);
		}

		function onActivity(e: Event) {
			if (e.type === 'pointermove') {
				const p = e as PointerEvent;
				pointer = { x: p.clientX, y: p.clientY };
			}
			if (active) {
				if (performance.now() - shownAt < GRACE_MS) return;
				// Getaran kecil kursor tidak dihitung; harus benar-benar digerakkan.
				if (e.type === 'pointermove' && Math.hypot(pointer.x - origin.x, pointer.y - origin.y) < 8) return;
				hide();
			}
			arm();
		}

		const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'];
		events.forEach((n) => window.addEventListener(n, onActivity, { passive: true }));
		arm();

		return () => {
			clearTimeout(timer);
			life?.kill();
			events.forEach((n) => window.removeEventListener(n, onActivity));
		};
	}

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let cancelled = false;
		let dispose: (() => void) | undefined;
		void import('gsap').then((mod) => {
			if (cancelled) return;
			gsap = mod.gsap;
			dispose = start();
		});

		return () => {
			cancelled = true;
			dispose?.();
		};
	});
</script>

<div class="idle" bind:this={root} aria-hidden="true">
	<div class="idle__stage">
		<div class="idle__body" bind:this={body}>
			<img class="idle__img" src="/maskot/sleep-bed.webp" alt="" width="1100" height="536" draggable="false" />
		</div>
		{#each ZS as z, i}
			<img
				class="idle__z"
				bind:this={zEls[i]}
				src="/maskot/sleep-z{i}.webp"
				alt=""
				draggable="false"
				style="left: {z.left}%; top: {z.top}%; width: {z.w}%"
			/>
		{/each}
	</div>
</div>

<style>
	.idle {
		position: fixed;
		inset: 0;
		z-index: 99990;
		display: grid;
		place-items: center;
		background: rgba(4, 4, 4, 0.88);
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.idle__stage {
		position: relative;
		width: min(88vw, 54rem);
		aspect-ratio: 1100 / 536;
	}
	.idle__body,
	.idle__img {
		display: block;
		width: 100%;
		height: 100%;
	}
	.idle__img {
		user-select: none;
	}
	.idle__z {
		position: absolute;
		height: auto;
		opacity: 0;
		user-select: none;
		pointer-events: none;
	}
</style>
