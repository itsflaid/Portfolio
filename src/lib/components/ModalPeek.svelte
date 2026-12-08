<script lang="ts">
	import { onMount } from 'svelte';
	import { canUseAlphaVideo } from '$lib/alphaVideo';
	import { gsap } from 'gsap';
	import Blink from '$lib/components/Blink.svelte';

	// Tinggi panel modal induk; dipakai menghitung sisa ruang di atasnya supaya
	// maskot tidak terpotong tepi layar di viewport pendek.
	let { panelHeight = 'min(85vh, 33rem)' }: { panelHeight?: string } = $props();

	let img: HTMLElement;
	let lines: HTMLElement[] = $state([]);
	let loop: gsap.core.Timeline | undefined;
	let useVideo = $state(false);
	let playing = $state(false);

	export function hide() {
		loop?.kill();
		gsap.killTweensOf([img, ...lines]);
		gsap.to(img, { yPercent: 100, duration: 0.18, ease: 'power1.in' });
		gsap.to(lines, { autoAlpha: 0, duration: 0.1 });
	}

	onMount(() => {
		useVideo = canUseAlphaVideo();
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		// skewX memiringkan badan dengan telapak tetap menempel di tepi panel;
		// rotasi akan mengangkat salah satu sisi bawah gambar dan membuka celah.
		gsap.set(img, { yPercent: 100, transformOrigin: '50% 100%' });
		gsap.set(lines, { autoAlpha: 0, transformOrigin: '50% 100%' });

		const flick = gsap
			.timeline()
			.fromTo(
				lines,
				{ autoAlpha: 1, scale: 0.2 },
				{ scale: 1, duration: 0.22, ease: 'back.out(3)', stagger: 0.05 }
			)
			.to(lines, { autoAlpha: 0, duration: 0.25, stagger: 0.05 }, '+=0.35');

		const lookAround = gsap
			.timeline()
			.to(img, { skewX: -3, duration: 0.9, ease: 'sine.inOut' })
			.to(img, { skewX: 3, duration: 1.3, ease: 'sine.inOut' }, '+=0.4')
			.to(img, { skewX: 0, duration: 0.9, ease: 'sine.inOut' }, '+=0.4')
			.to(img, { scaleY: 1.03, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 });

		// Naik pelan, bertahan sekitar 5 detik, turun, lalu 2 detik kemudian naik lagi.
		loop = gsap
			.timeline({ delay: 0.6, repeat: -1 })
			.to(img, { yPercent: 0, duration: 1.3, ease: 'power3.out' })
			.to(img, { scaleY: 0.93, scaleX: 1.04, duration: 0.12, ease: 'power2.out' })
			.to(img, { scaleY: 1, scaleX: 1, duration: 0.8, ease: 'elastic.out(1,.3)' })
			.add(flick, '<')
			.add(lookAround, '-=0.5')
			.to(img, { yPercent: 100, skewX: 0, duration: 0.7, ease: 'power2.in' }, '+=1')
			.to({}, { duration: 2 });

		return () => {
			loop?.kill();
			flick.kill();
		};
	});
</script>

<div
	class="peek"
	style="--peek-h: clamp(0rem, calc((100svh - {panelHeight}) / 2 - 0.6rem), 7.4rem)"
	aria-hidden="true"
>
	<div class="peek__clip">
		<span class="peek__img" bind:this={img}>
			<img class:is-hidden={playing} src="/maskot/peek.webp" alt="" width="640" height="465" draggable="false" />
			{#if !playing}<Blink pose="peek" />{/if}
			{#if useVideo}
				<video
					class="peek__video"
					class:is-on={playing}
					src="/maskot/peek.webm"
					autoplay
					muted
					loop
					playsinline
					onplaying={() => (playing = true)}
				></video>
			{/if}
		</span>
	</div>
	{#each [0, 1, 2, 3] as i}
		<span class="peek__line peek__line--{i}" bind:this={lines[i]}></span>
	{/each}
</div>

<style>
	.peek {
		position: absolute;
		left: 50%;
		bottom: calc(100% - 3px);
		z-index: 2;
		height: var(--peek-h);
		translate: -50% 0;
		pointer-events: none;
	}
	/* Pemotong ada di sini, bukan di .peek, supaya garis efek boleh keluar dari lebar gambar. */
	.peek__clip {
		height: 100%;
		overflow: hidden;
	}
	.peek__img {
		position: relative;
		/* Dasar telapak membulat dan transparan; digeser turun supaya tepi bawahnya terpotong rapat ke panel. */
		top: 3.5%;
		display: block;
		height: 100%;
		aspect-ratio: 640 / 465;
		will-change: transform;
	}
	.peek__img img {
		display: block;
		width: 100%;
		height: 100%;
		user-select: none;
	}

	.peek__img img.is-hidden {
		visibility: hidden;
	}
	/* Kanvas video 648x470 dengan gambar 640x465 di tengah, 4px dari atas. */
	.peek__video {
		position: absolute;
		left: -0.625%;
		top: -0.86%;
		width: 101.25%;
		max-width: none;
		height: 101.075%;
		opacity: 0;
	}
	.peek__video.is-on {
		opacity: 1;
	}

	/* Garis kejut di kiri dan kanan kepala. */
	.peek__line {
		position: absolute;
		width: 3px;
		height: 22%;
		border-radius: 2px;
		background: var(--white);
		opacity: 0;
		visibility: hidden;
	}
	.peek__line--0 { left: -4%; top: 18%; rotate: -55deg; }
	.peek__line--1 { left: -9%; top: 42%; rotate: -80deg; }
	.peek__line--2 { right: -4%; top: 18%; rotate: 55deg; }
	.peek__line--3 { right: -9%; top: 42%; rotate: 80deg; }
</style>
