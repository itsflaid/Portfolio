<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';

	// Tinggi panel modal induk; dipakai menghitung sisa ruang di atasnya supaya
	// maskot tidak terpotong tepi layar di viewport pendek.
	let { panelHeight = 'min(85vh, 33rem)' }: { panelHeight?: string } = $props();

	let img: HTMLImageElement;
	let loop: gsap.core.Timeline | undefined;

	export function hide() {
		loop?.kill();
		gsap.to(img, { yPercent: 100, duration: 0.18, ease: 'power1.in' });
	}

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		gsap.set(img, { yPercent: 100 });
		// Naik pelan, bertahan 5 detik, turun, lalu 2 detik kemudian naik lagi.
		loop = gsap
			.timeline({ delay: 0.6, repeat: -1 })
			.to(img, { yPercent: 0, duration: 1.5, ease: 'power2.out' })
			.to(img, { yPercent: 100, duration: 0.7, ease: 'power2.in' }, '+=5')
			.to({}, { duration: 2 });

		return () => loop?.kill();
	});
</script>

<div
	class="peek"
	style="--peek-h: clamp(0rem, calc((100svh - {panelHeight}) / 2 - 0.6rem), 7.4rem)"
	aria-hidden="true"
>
	<img class="peek__img" bind:this={img} src="/maskot/peek.webp" alt="" width="640" height="465" draggable="false" />
</div>

<style>
	/* Kontainer memotong gambar di garis tepi modal, jadi maskot terlihat muncul dari baliknya. */
	.peek {
		position: absolute;
		left: 50%;
		bottom: calc(100% - 3px);
		z-index: 2;
		height: var(--peek-h);
		translate: -50% 0;
		overflow: hidden;
		pointer-events: none;
	}
	.peek__img {
		position: relative;
		/* Dasar telapak membulat dan transparan; digeser turun supaya tepi bawahnya terpotong rapat ke panel. */
		top: 3.5%;
		display: block;
		height: 100%;
		width: auto;
		user-select: none;
		will-change: transform;
	}
</style>
