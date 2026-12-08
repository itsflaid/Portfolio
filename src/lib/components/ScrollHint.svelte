<script lang="ts">
	import { onMount } from 'svelte';
	import Blink from '$lib/components/Blink.svelte';

	let {
		text = 'scroll kebawah dek',
		showMs = 3000,
		gapMs = 7000,
		dismissAt = 24
	}: { text?: string; showMs?: number; gapMs?: number; dismissAt?: number } = $props();

	const PUFFS = 8;

	let root: HTMLElement;
	let hop: HTMLElement;
	let body: HTMLElement;
	let img: HTMLElement;
	let bubble: HTMLElement;
	let puffEls: HTMLElement[] = $state([]);

	// Video transparan hanya dipakai di luar WebKit: Safari dan semua browser iOS memutar WebM tanpa
	// alpha, jadi latarnya hitam. Di sana (dan saat reduce motion) tetap gambar diam yang berkedip.
	let useVideo = $state(false);
	let playing = $state(false);

	// Maskot di area kosong atas halaman, mengajak scroll. Dipasang di halaman yang di-prerender, tapi
	// gsap tetap dimuat dinamis supaya aman kalau komponen ini suatu saat ikut dirender di server.
	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let cancelled = false;
		let dispose: (() => void) | undefined;
		useVideo =
			!reduce &&
			!navigator.vendor.includes('Apple') &&
			document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';

		void import('gsap').then(({ gsap }) => {
			if (cancelled) return;
			dispose = start(gsap, reduce);
		});

		return () => {
			cancelled = true;
			dispose?.();
		};
	});

	function start(gsap: typeof import('gsap').gsap, reduce: boolean) {
		let gone = window.scrollY > dismissAt;
		let cycle: ReturnType<typeof gsap.timeline> | undefined;
		let motion: ReturnType<typeof gsap.timeline> | undefined;
		const loops: Array<{ kill: () => void }> = [];

		gsap.set([hop, body, img], { transformOrigin: '50% 100%' });
		gsap.set(bubble, { autoAlpha: 0 });
		gsap.set(puffEls, { opacity: 0 });

		if (reduce) {
			gsap.set(root, { autoAlpha: gone ? 0 : 1 });
			const onScrollReduce = () => gsap.set(root, { autoAlpha: window.scrollY > dismissAt ? 0 : 1 });
			window.addEventListener('scroll', onScrollReduce, { passive: true });
			return () => window.removeEventListener('scroll', onScrollReduce);
		}

		const burst = () => {
			puffEls.forEach((el, i) => {
				const a = (i / PUFFS) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3);
				gsap.fromTo(
					el,
					{ scale: 0.3, opacity: 1, x: 0, y: 0 },
					{
						scale: gsap.utils.random(1, 1.5),
						opacity: 0,
						x: Math.cos(a) * 110,
						y: Math.sin(a) * 90,
						duration: 0.6,
						ease: 'power2.out'
					}
				);
			});
		};

		// Gerakan hidup: napas, melayang pelan, goyang kecil, dan lompat kecil sesekali.
		if (!useVideo) loops.push(
			gsap.to(img, { scaleY: 1.025, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
			gsap.to(body, { y: -8, duration: 1.7, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
			gsap.fromTo(
				body,
				{ rotation: -1.4 },
				{ rotation: 1.4, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }
			),
			gsap
				.timeline({ repeat: -1, repeatDelay: 3.4, delay: 3 })
				.to(hop, { scaleY: 0.93, scaleX: 1.04, duration: 0.14, ease: 'power2.in' })
				.to(hop, { y: -18, scaleY: 1.03, scaleX: 0.98, duration: 0.2, ease: 'power2.out' })
				.to(hop, { y: 0, scaleY: 1, scaleX: 1, duration: 0.6, ease: 'bounce.out' })
		);

		// Bubble: muncul showMs, hilang gapMs, ulang terus. Total tampil = masuk + tahan + keluar.
		const inT = 0.4;
		const outT = 0.25;
		const hold = Math.max(showMs / 1000 - inT - outT, 0.2);
		const makeCycle = (delay: number) =>
			gsap
				.timeline({ repeat: -1, delay })
				.fromTo(
					bubble,
					{ autoAlpha: 0, scale: 0.3, y: 6 },
					{ autoAlpha: 1, scale: 1, y: 0, duration: inT, ease: 'back.out(2)' }
				)
				.to(bubble, { autoAlpha: 0, scale: 0.6, duration: outT, ease: 'power1.in' }, `+=${hold}`)
				.to({}, { duration: gapMs / 1000 });

		const appear = (first: boolean) => {
			gone = false;
			motion?.kill();
			cycle?.kill();
			gsap.set([hop], { scaleX: 1, scaleY: 1 });
			motion = gsap
				.timeline({ delay: first ? 0.5 : 0.1 })
				.fromTo(
					root,
					{ autoAlpha: 0, scale: 0.5, y: 30 },
					{ autoAlpha: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)' }
				)
				.add(burst, 0);
			cycle = makeCycle((first ? 0.5 : 0.1) + 0.7 + 0.4);
		};

		// Mulai scroll: gepeng sebentar, lalu pecah jadi asap sambil mengecil dan naik. Tidak lenyap tiba-tiba.
		const dismiss = () => {
			gone = true;
			motion?.kill();
			cycle?.kill();
			motion = gsap
				.timeline()
				.to(bubble, { autoAlpha: 0, scale: 0.5, duration: 0.15, ease: 'power1.in' }, 0)
				.to(hop, { scaleY: 0.84, scaleX: 1.12, y: 0, duration: 0.14, ease: 'power2.in' }, 0)
				.add(burst)
				.to(root, { scale: 0.35, autoAlpha: 0, y: -18, duration: 0.4, ease: 'power2.in' }, '<');
		};

		const onScroll = () => {
			const y = window.scrollY;
			if (!gone && y > dismissAt) dismiss();
			else if (gone && y < 6) appear(false);
		};
		window.addEventListener('scroll', onScroll, { passive: true });

		if (gone) gsap.set(root, { autoAlpha: 0, scale: 0.35 });
		else appear(true);

		return () => {
			window.removeEventListener('scroll', onScroll);
			motion?.kill();
			cycle?.kill();
			loops.forEach((l) => l.kill());
			gsap.killTweensOf([root, hop, body, img, bubble, ...puffEls]);
		};
	}
</script>

<div class="hint" aria-hidden="true">
	<div class="hint__root" bind:this={root}>
		<span class="hint__say" bind:this={bubble}>{text}</span>
		<div class="hint__hop" bind:this={hop}>
			<div class="hint__body" bind:this={body}>
				<div class="hint__pose" bind:this={img}>
					<img
					class="hint__img"
						class:is-hidden={playing}
					src="/maskot/point-down.webp"
					alt=""
					width="560"
					height="840"
					draggable="false"
				/>
					{#if !playing}<Blink pose="pointDown" />{/if}
					{#if useVideo}
						<video
							class="hint__video"
							class:is-on={playing}
							src="/maskot/point-down.webm"
							autoplay
							muted
							loop
							playsinline
							onplaying={() => (playing = true)}
						></video>
					{/if}
				</div>
			</div>
		</div>
	</div>
	{#each { length: PUFFS } as _, i}
		<span class="hint__puff" bind:this={puffEls[i]}></span>
	{/each}
</div>

<style>
	.hint {
		--h: clamp(11rem, 34vh, 20rem);
		position: fixed;
		left: 50%;
		bottom: clamp(2rem, 11vh, 5rem);
		translate: -50% 0;
		z-index: 2;
		height: var(--h);
		aspect-ratio: 2 / 3;
		pointer-events: none;
		user-select: none;
	}
	.hint__root,
	.hint__hop,
	.hint__body {
		position: absolute;
		inset: 0;
	}
	.hint__root {
		opacity: 0;
		visibility: hidden;
	}
	.hint__pose {
		position: relative;
		height: 100%;
	}
	.hint__img {
		display: block;
		width: 100%;
		height: 100%;
		user-select: none;
	}
	.hint__img.is-hidden {
		visibility: hidden;
	}
	/* Kanvas video 900x864 dengan gambar lama 560x840 di tengah, 4px dari atas. */
	.hint__video {
		position: absolute;
		left: 50%;
		top: -0.476%;
		translate: -50% 0;
		width: 160.714%;
		max-width: none;
		height: 102.857%;
		opacity: 0;
	}
	.hint__video.is-on {
		opacity: 1;
	}
	.hint__say {
		position: absolute;
		left: 50%;
		bottom: 100%;
		translate: -50% 0;
		margin-bottom: 0.45rem;
		padding: 0.5rem 0.95rem;
		border-radius: 999px;
		background: var(--black);
		color: var(--white);
		font-family: var(--ff-body);
		font-size: 0.95rem;
		font-weight: 500;
		white-space: nowrap;
		transform-origin: 50% 100%;
		opacity: 0;
		visibility: hidden;
		z-index: 1;
	}
	.hint__say::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 100%;
		translate: -50% 0;
		border: 6px solid transparent;
		border-top-color: var(--black);
	}
	.hint__puff {
		position: absolute;
		left: 50%;
		top: 55%;
		width: 26%;
		aspect-ratio: 1;
		margin: -13% 0 0 -13%;
		border-radius: 50%;
		background: var(--white);
		border: 2px solid var(--black);
		opacity: 0;
	}
</style>
