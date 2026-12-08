<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';

	let { srcs }: { srcs: string[] } = $props();

	const PUFFS = 7;

	let root: HTMLElement;
	let hop: HTMLElement;
	let drift: HTMLElement;
	let puffEls: HTMLElement[] = $state([]);
	let current = $state(0);
	let reduce = false;

	function burst() {
		if (reduce) return;
		puffEls.forEach((el, i) => {
			const a = (i / PUFFS) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3);
			gsap.fromTo(
				el,
				{ scale: 0.3, opacity: 1, x: 0, y: 0 },
				{
					scale: gsap.utils.random(1, 1.5),
					opacity: 0,
					x: Math.cos(a) * 90,
					y: Math.sin(a) * 70,
					duration: 0.6,
					ease: 'power2.out'
				}
			);
		});
	}

	export function set(i: number) {
		current = i;
	}

	// Kostum berganti di titik terendah squash, ditutup awan supaya tukarnya tidak terlihat.
	export function swap(i: number) {
		if (i === current) return;
		if (reduce) {
			current = i;
			return;
		}
		gsap
			.timeline()
			.to(hop, { scaleY: 0.82, scaleX: 1.14, duration: 0.12, ease: 'power2.in' })
			.add(() => {
				current = i;
				burst();
			})
			.to(hop, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1,.35)' });
	}

	let leanTo: (v: number) => void = () => {};
	let bobTo: (v: number) => void = () => {};

	// Dipanggil saat scroll menggerakkan maskot: miring ke arah jalan dan memantul seperti melangkah.
	// velocity dalam px/s, dir = arah gerak horizontal (+1 kanan, -1 kiri), progress 0..1 pada segmen.
	export function travel(velocity: number, dir: number, progress: number) {
		const amp = Math.min(Math.abs(velocity) / 700, 1);
		leanTo(Math.sign(velocity) * dir * amp * 7);
		bobTo(-Math.abs(Math.sin(progress * Math.PI * 10)) * 14 * amp);
	}

	export function enter() {
		gsap.killTweensOf(root);
		if (reduce) {
			gsap.set(root, { autoAlpha: 1 });
			return;
		}
		gsap.fromTo(
			root,
			{ autoAlpha: 0, scale: 0.6 },
			{ autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }
		);
		burst();
	}

	// Tampil/sembunyi tanpa animasi: dipakai saat maskot masuk dan keluar lewat tepi layar.
	export function show() {
		gsap.killTweensOf(root);
		gsap.set(root, { autoAlpha: 1, scale: 1 });
	}

	export function hide() {
		gsap.killTweensOf(root);
		gsap.set(root, { autoAlpha: 0 });
	}

	export function leave() {
		gsap.killTweensOf(root);
		gsap.to(root, { autoAlpha: 0, scale: 0.8, duration: 0.25, ease: 'power1.in' });
	}

	onMount(() => {
		reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		gsap.set([hop, drift], { transformOrigin: '50% 100%' });
		leanTo = gsap.quickTo(hop, 'rotation', { duration: 0.4, ease: 'power2.out' });
		bobTo = gsap.quickTo(hop, 'y', { duration: 0.15, ease: 'power1.out' });
		if (!reduce) {
			gsap.to(drift, {
				y: -6,
				scaleY: 1.02,
				duration: 1.8,
				ease: 'sine.inOut',
				yoyo: true,
				repeat: -1
			});
		}
		return () => gsap.killTweensOf([root, hop, drift, ...puffEls]);
	});
</script>

<div class="cm" bind:this={root}>
	<div class="cm__hop" bind:this={hop}>
		<div class="cm__drift" bind:this={drift}>
			{#each srcs as src, i}
				<img
					class="cm__img"
					class:is-on={i === current}
					{src}
					alt=""
					width="720"
					height="720"
					draggable="false"
				/>
			{/each}
		</div>
	</div>
	{#each { length: PUFFS } as _, i}
		<span class="cm__puff" bind:this={puffEls[i]}></span>
	{/each}
</div>

<style>
	.cm {
		position: relative;
		width: 100%;
		height: 100%;
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.cm__hop,
	.cm__drift {
		position: absolute;
		inset: 0;
	}
	.cm__img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		user-select: none;
	}
	.cm__img.is-on {
		opacity: 1;
	}
	.cm__puff {
		position: absolute;
		left: 50%;
		top: 55%;
		width: 26%;
		height: 26%;
		margin: -13% 0 0 -13%;
		border-radius: 50%;
		background: var(--white);
		border: 2px solid var(--black);
		opacity: 0;
	}
</style>
