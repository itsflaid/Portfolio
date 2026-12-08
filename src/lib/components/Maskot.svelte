<script lang="ts">
	import { onMount } from 'svelte';

	let {
		touchLines = ['aduh!', 'jangan dicolek terus', 'JANGAN!!!'],
		ambientLines = [],
		wakeLine = 'eh, balik lagi!',
		calmLine = 'huft... yaudah',
		idleMs = 5000,
		angryMs = 3000
	}: {
		touchLines?: string[];
		ambientLines?: string[];
		wakeLine?: string;
		calmLine?: string;
		idleMs?: number;
		angryMs?: number;
	} = $props();

	// Mata digambar ulang di atas ilustrasi supaya bisa berkedip dan mengikuti kursor.
	// Koordinat dalam persen sisi gambar, diukur dari idle.webp; ganti gambar = ukur ulang.
	// poly = kontur bola mata (persen kotaknya), supaya mata tiruan sama persis dengan yang digambar,
	// termasuk sisi atasnya yang terpotong kelopak miring. Garis kelopak putihnya tetap di gambar.
	const EYES = [
		{
			x: 37.22,
			y: 47.54,
			w: 5.12,
			h: 8.28,
			poly: '97.8% 48.0%, 97.3% 54.6%, 94.4% 61.2%, 93.1% 69.2%, 89.0% 78.2%, 80.9% 87.7%, 68.0% 96.7%, 50.0% 99.3%, 31.7% 97.6%, 17.1% 90.1%, 8.3% 80.3%, 4.0% 70.6%, 1.0% 62.5%, -0.2% 55.0%, -0.0% 48.0%, -0.2% 40.9%, -0.4% 33.0%, 1.7% 24.1%, 4.1% 12.4%, 20.0% 9.5%, 34.6% 6.3%, 50.0% 3.4%, 67.5% 0.5%, 87.6% -0.4%, 96.3% 12.1%, 97.7% 24.4%, 99.0% 33.4%, 98.7% 41.1%'
		},
		{
			x: 51.6,
			y: 49.99,
			w: 6.17,
			h: 7.3,
			poly: '98.1% 50.9%, 95.6% 60.6%, 91.8% 69.7%, 87.1% 78.9%, 80.6% 88.0%, 70.8% 95.0%, 58.7% 99.2%, 45.7% 99.4%, 33.2% 97.2%, 22.6% 91.3%, 14.1% 84.4%, 8.0% 76.3%, 4.4% 67.7%, 2.3% 59.3%, 1.1% 50.9%, -0.1% 42.1%, -0.5% 32.1%, -0.6% 19.8%, 3.1% 5.8%, 16.5% -0.2%, 33.4% 5.7%, 45.7% 11.2%, 55.4% 14.7%, 64.2% 18.4%, 73.4% 21.5%, 83.3% 25.5%, 97.8% 29.7%, 99.2% 40.6%'
		}
	];

	// Gumpalan asap penutup saat maskot reda; x/y titik tengah, s lebar, semua persen sisi gambar.
	const PUFFS = [
		{ x: 50, y: 52, s: 46 },
		{ x: 30, y: 44, s: 34 },
		{ x: 70, y: 44, s: 34 },
		{ x: 34, y: 68, s: 36 },
		{ x: 66, y: 68, s: 36 },
		{ x: 50, y: 78, s: 38 },
		{ x: 50, y: 30, s: 32 },
		{ x: 22, y: 60, s: 26 },
		{ x: 78, y: 60, s: 26 }
	];

	const box = (e: (typeof EYES)[number], padW = 0, padH = 0) => {
		const w = e.w + padW;
		const h = e.h + padH;
		return `left:${e.x - w / 2}%;top:${e.y - h / 2}%;width:${w}%;height:${h}%`;
	};
	const shape = (e: (typeof EYES)[number]) => `${box(e)};clip-path:polygon(${e.poly})`;

	let root: HTMLElement;
	let bubble: HTMLElement;
	let hop: HTMLElement;
	let look: HTMLElement;
	let float: HTMLElement;
	let img: HTMLImageElement;

	let line = $state('');
	let shout = $state(false);
	let angry = $state(false);

	let poke = () => {};

	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let cancelled = false;
		let cleanup = () => {};

		void import('gsap').then(({ gsap }) => {
			if (cancelled) return;

			const q = gsap.utils.selector(root);
			const eyes = q('.maskot__eye');
			const zs = q('.maskot__z');
			const bang = q('.maskot__bang');
			const puffs = q('.maskot__puff');
			const clamp = (v: number) => Math.min(1, Math.max(-1, v));

			let asleep = false;
			let touches = 0;
			const timers = new Set<ReturnType<typeof setTimeout>>();
			let idleId: ReturnType<typeof setTimeout> | undefined;
			let hideId: ReturnType<typeof setTimeout> | undefined;
			let touchResetId: ReturnType<typeof setTimeout> | undefined;
			let blinkId: ReturnType<typeof setTimeout> | undefined;
			let calmId: ReturnType<typeof setTimeout> | undefined;

			gsap.set([float, hop], { transformOrigin: '50% 100%' });
			gsap.set(zs, { opacity: 0 });
			gsap.set(bang, { opacity: 0 });
			gsap.set(puffs, { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' });
			let calmTl: gsap.core.Timeline | undefined;
			gsap.set(bubble, { autoAlpha: 0 });

		const floatTween = reduce
			? null
			: gsap.to(float, {
					y: -5,
					scaleY: 1.025,
					duration: 1.7,
					ease: 'sine.inOut',
					yoyo: true,
					repeat: -1
				});

		const eyeX = gsap.quickTo(eyes, 'x', { duration: 0.25 });
		const eyeY = gsap.quickTo(eyes, 'y', { duration: 0.25 });
		const lookX = gsap.quickTo(look, 'x', { duration: 0.5 });
		const lookRot = gsap.quickTo(look, 'rotation', { duration: 0.5 });

		function blink() {
			if (!asleep) gsap.to(eyes, { scaleY: 0.08, duration: 0.07, yoyo: true, repeat: 1 });
			blinkId = setTimeout(blink, gsap.utils.random(2500, 5000));
		}

		function jump(strong = false) {
			if (reduce) return;
			const lift = strong ? -40 : -28;
			gsap
				.timeline()
				.to(hop, { scaleY: 0.85, scaleX: 1.1, duration: 0.1 })
				.to(hop, { y: lift, scaleY: 1.08, scaleX: 0.95, duration: 0.18, ease: 'power2.out' })
				.to(hop, { y: 0, scaleY: 0.9, scaleX: 1.08, duration: 0.15, ease: 'power2.in' })
				.to(hop, { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'elastic.out(1,.4)' });
		}

		function shake(el: HTMLElement, amp: number) {
			if (reduce) return;
			gsap.to(el, {
				keyframes: { x: [-amp, amp, -amp * 0.85, amp * 0.85, -amp * 0.4, 0], easeEach: 'none' },
				duration: 0.4
			});
		}

		function startle() {
			jump();
			if (reduce) return;
			gsap.fromTo(bang, { opacity: 1, y: 0 }, { opacity: 0, y: -10, duration: 0.35, delay: 0.7 });
		}

		function hideBubble() {
			clearTimeout(hideId);
			gsap.to(bubble, { autoAlpha: 0, duration: 0.25 });
		}

		function say(text: string, loud = false) {
			line = text;
			shout = loud;
			clearTimeout(hideId);
			gsap.killTweensOf(bubble);
			gsap.fromTo(
				bubble,
				{ autoAlpha: 0, y: 8, scale: 0.9, x: 0 },
				{ autoAlpha: 1, y: 0, scale: loud ? 1.08 : 1, duration: 0.3, ease: 'back.out(2)' }
			);
			if (loud) {
				shake(bubble, 6);
				shake(hop, 8);
			}
			hideId = setTimeout(hideBubble, loud ? 2600 : 3200);
		}

		// Asap tipis menutup badan, gambar ditukar saat asap paling pekat, lalu asap buyar.
		// Dipakai dua arah supaya pergantian ilustrasi tidak kelihatan.
		function swapUnderSmoke(next: boolean, done?: () => void) {
			if (reduce) {
				angry = next;
				done?.();
				return;
			}
			calmTl = gsap
				.timeline()
				.fromTo(
					puffs,
					{ opacity: 0, scale: 0.3, y: 6 },
					{
						opacity: 0.92,
						scale: 1,
						y: 0,
						duration: 0.22,
						stagger: { each: 0.02, from: 'center' },
						ease: 'power2.out'
					}
				)
				.add(() => {
					angry = next;
				})
				.to(puffs, {
					opacity: 0,
					scale: 1.5,
					y: -14,
					duration: 0.55,
					stagger: { each: 0.03, from: 'edges' },
					ease: 'power1.out'
				})
				.to(hop, { scaleY: 0.92, scaleX: 1.05, duration: 0.2, ease: 'power2.out' }, '<0.1')
				.to(hop, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1,.45)' }, '>');
			if (done) calmTl.add(done, '<0.2');
		}

		function rage() {
			// Dicolek lagi saat asap masih jalan: batalkan, tetap marah.
			calmTl?.kill();
			gsap.killTweensOf(puffs);
			gsap.set(puffs, { opacity: 0, scale: 0.3 });
			clearTimeout(calmId);
			calmId = setTimeout(calm, angryMs);
			if (!angry) swapUnderSmoke(true);
		}

		function calm() {
			swapUnderSmoke(false, () => {
				if (!asleep) say(calmLine);
			});
		}

		function sleep() {
			asleep = true;
			hideBubble();
			gsap.to(eyes, { scaleY: 0.08, x: 0, y: 0, duration: 0.4 });
			lookRot(reduce ? 0 : 6);
			lookX(0);
			// Mulai dari brightness(1) eksplisit; dari 'none' GSAP menghitung awalnya 0 sehingga maskot hitam sesaat.
			gsap.fromTo(img, { filter: 'brightness(1)' }, { filter: 'brightness(0.9)', duration: 0.6 });
			zs.forEach((z, i) => {
				gsap.to(z, { opacity: 1, duration: 0.4, delay: i * 0.2 });
				if (!reduce) {
					gsap.to(z, {
						y: -8,
						duration: 1.2,
						delay: i * 0.25,
						ease: 'sine.inOut',
						yoyo: true,
						repeat: -1
					});
				}
			});
			floatTween?.timeScale(0.4);
		}

		function wake(speak: boolean) {
			asleep = false;
			zs.forEach((z) => {
				gsap.killTweensOf(z);
				gsap.to(z, { opacity: 0, y: 0, duration: 0.2 });
			});
			gsap.to(eyes, { scaleY: 1, duration: 0.15 });
			lookRot(0);
			gsap.to(img, { filter: 'brightness(1)', duration: 0.3 });
			floatTween?.timeScale(1);
			startle();
			if (speak) say(wakeLine);
		}

		function armIdle() {
			clearTimeout(idleId);
			idleId = setTimeout(sleep, idleMs);
		}

		function activity(e: Event) {
			const onMascot = e.target instanceof Node && root.contains(e.target);
			// Sentuhan pada maskot ditangani poke(); tanpa ini muncul dua kalimat berturut-turut.
			if (onMascot && (e.type === 'pointerdown' || e.type === 'touchstart')) return;
			if (asleep) wake(true);
			armIdle();
		}

		function onMove(e: PointerEvent) {
			if (asleep || reduce) return;
			const r = root.getBoundingClientRect();
			const dx = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2));
			const dy = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
			eyeX(dx * 4);
			eyeY(dy * 3);
			lookX(dx * 5);
			lookRot(dx * 4);
		}

		poke = () => {
			if (asleep) wake(false);
			touches += 1;
			const i = Math.min(touches, touchLines.length) - 1;
			const loud = i === touchLines.length - 1;
			startle();
			say(touchLines[i], loud);
			if (loud) rage();
			clearTimeout(touchResetId);
			touchResetId = setTimeout(() => (touches = 0), 6000);
			armIdle();
		};

		const activityEvents = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'];
		activityEvents.forEach((n) => window.addEventListener(n, activity, { passive: true }));
		window.addEventListener('pointermove', onMove, { passive: true });

		if (!reduce) {
			gsap.fromTo(
				hop,
				{ yPercent: 35, opacity: 0 },
				{ yPercent: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.5)', delay: 0.25 }
			);
			blinkId = setTimeout(blink, 2500);
		} else {
			gsap.set(hop, { opacity: 1 });
		}

		ambientLines.forEach((text, i) => {
			const id = setTimeout(() => {
				if (!asleep && touches === 0) say(text);
			}, 700 + i * 2200);
			timers.add(id);
		});
		armIdle();

			cleanup = () => {
				activityEvents.forEach((n) => window.removeEventListener(n, activity));
				window.removeEventListener('pointermove', onMove);
				[idleId, hideId, touchResetId, blinkId, calmId, ...timers].forEach((id) => clearTimeout(id));
				calmTl?.kill();
				gsap.killTweensOf([hop, look, float, bubble, img, eyes, zs, bang, puffs]);
			};
		});

		return () => {
			cancelled = true;
			cleanup();
		};
	});
</script>

<div class="maskot" class:maskot--angry={angry} bind:this={root}>
	<p class="maskot__bubble" class:maskot__bubble--shout={shout} bind:this={bubble} role="status">
		{line}
	</p>

	<button class="maskot__btn" type="button" aria-label="Colek maskot" onclick={() => poke()}>
		<span class="maskot__layer maskot__hop" bind:this={hop}>
			<span class="maskot__layer" bind:this={look}>
				<span class="maskot__layer" bind:this={float}>
					<img
						class="maskot__img"
						bind:this={img}
						src="/maskot/idle.webp"
						alt=""
						width="800"
						height="800"
						draggable="false"
					/>
					<img
						class="maskot__img maskot__img--angry"
						src="/maskot/angry.webp"
						alt=""
						width="800"
						height="800"
						draggable="false"
					/>
					{#each EYES as eye}
						<span class="maskot__patch" style={shape(eye)}></span>
						<span class="maskot__eye" style={shape(eye)}></span>
					{/each}
					{#each PUFFS as puff}
						<span
							class="maskot__puff"
							aria-hidden="true"
							style="left:{puff.x}%;top:{puff.y}%;width:{puff.s}%"
						></span>
					{/each}
					<span class="maskot__bang" aria-hidden="true">!</span>
					<span class="maskot__z maskot__z--1" aria-hidden="true">z</span>
					<span class="maskot__z maskot__z--2" aria-hidden="true">z</span>
					<span class="maskot__z maskot__z--3" aria-hidden="true">z</span>
				</span>
			</span>
		</span>
	</button>
</div>

<style>
	.maskot {
		position: relative;
		width: var(--maskot-size, 16rem);
		aspect-ratio: 1;
	}
	.maskot__btn {
		display: block;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		border-radius: 24px;
		background: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.maskot__layer {
		position: absolute;
		inset: 0;
		display: block;
	}
	.maskot__img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		user-select: none;
		pointer-events: none;
	}
	.maskot__img--angry {
		opacity: 0;
	}
	/* Ilustrasi marah punya mata sendiri, jadi mata & tambalan buatan disembunyikan. */
	.maskot--angry .maskot__img:not(.maskot__img--angry),
	.maskot--angry .maskot__patch,
	.maskot--angry .maskot__eye {
		opacity: 0;
	}
	.maskot--angry .maskot__img--angry {
		opacity: 1;
	}
	.maskot__puff {
		position: absolute;
		aspect-ratio: 1;
		translate: -50% -50%;
		border-radius: 50%;
		/* Abu-abu lembut, bukan putih: latar halaman 404 putih, asap putih tak kelihatan. */
		background: radial-gradient(circle, rgba(214, 214, 209, 0.95) 0%, rgba(214, 214, 209, 0.6) 45%, rgba(214, 214, 209, 0) 72%);
		filter: blur(2px);
		pointer-events: none;
		opacity: 0;
	}
	.maskot__patch,
	.maskot__eye {
		position: absolute;
		pointer-events: none;
	}
	/* Sedikit lebih besar dari mata asli supaya sisa putih tepinya tidak mengintip. */
	.maskot__patch {
		background: #0c0b0c;
		scale: 1.12;
	}
	.maskot__eye {
		background: #fcfcfc;
	}

	.maskot__bang,
	.maskot__z {
		position: absolute;
		font-family: var(--ff-body);
		font-weight: 800;
		line-height: 1;
		color: var(--black);
		pointer-events: none;
		opacity: 0;
	}
	.maskot__bang {
		left: 66%;
		top: 4%;
		font-size: calc(var(--maskot-size, 16rem) * 0.18);
	}
	.maskot__z--1 {
		left: 80%;
		top: 25%;
		font-size: calc(var(--maskot-size, 16rem) * 0.09);
	}
	.maskot__z--2 {
		left: 84%;
		top: 15%;
		font-size: calc(var(--maskot-size, 16rem) * 0.12);
	}
	.maskot__z--3 {
		left: 88%;
		top: 4%;
		font-size: calc(var(--maskot-size, 16rem) * 0.15);
	}

	.maskot__bubble {
		position: absolute;
		right: -6%;
		bottom: 97%;
		z-index: 2;
		max-width: 14rem;
		width: max-content;
		margin: 0;
		padding: 0.6rem 1rem;
		border-radius: 1.1rem;
		background: var(--black);
		color: var(--fg-dark);
		font-family: var(--ff-body);
		font-size: 0.92rem;
		font-weight: 600;
		line-height: 1.3;
		text-align: center;
		pointer-events: none;
		visibility: hidden;
	}
	.maskot__bubble::after {
		content: '';
		position: absolute;
		right: 22%;
		bottom: -4px;
		width: 10px;
		height: 10px;
		background: inherit;
		rotate: 45deg;
	}
	.maskot__bubble--shout {
		font-size: 1.05rem;
		font-weight: 800;
		letter-spacing: 0.02em;
	}

	@media (max-width: 640px) {
		.maskot__bubble {
			font-size: 0.85rem;
			max-width: 11.5rem;
		}
		.maskot__bubble--shout {
			font-size: 0.95rem;
		}
	}

	/* Disembunyikan sebelum hydrate supaya tidak berkedip sebelum animasi masuk jalan. */
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		.maskot__hop {
			opacity: 0;
		}
	}
</style>
