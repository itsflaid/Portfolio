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
	const EYES = [
		{ x: 33.5, y: 53.3, w: 3.2, h: 9.4 },
		{ x: 48.4, y: 53.3, w: 4.2, h: 9.3 }
	];
	// Tambalan hitam harus lebih besar dari mata asli di gambar, kalau tidak sisa putihnya mengintip.
	const PATCH = { w: 2.2, h: 1.8 };

	const box = (e: (typeof EYES)[number], padW = 0, padH = 0) => {
		const w = e.w + padW;
		const h = e.h + padH;
		return `left:${e.x - w / 2}%;top:${e.y - h / 2}%;width:${w}%;height:${h}%`;
	};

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

		function rage() {
			angry = true;
			clearTimeout(calmId);
			calmId = setTimeout(calm, angryMs);
		}

		// Reda: gambar crossfade (CSS), badan "kempes" sebentar seperti menghela napas.
		function calm() {
			angry = false;
			if (asleep) return;
			if (!reduce) {
				gsap
					.timeline()
					.to(hop, { scaleY: 0.9, scaleX: 1.06, duration: 0.25, ease: 'power2.out' })
					.to(hop, { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1,.45)' });
			}
			say(calmLine);
		}

		function sleep() {
			asleep = true;
			hideBubble();
			gsap.to(eyes, { scaleY: 0.08, x: 0, y: 0, duration: 0.4 });
			lookRot(reduce ? 0 : 6);
			lookX(0);
			gsap.to(img, { filter: 'brightness(0.9)', duration: 0.6 });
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
				gsap.killTweensOf([hop, look, float, bubble, img, eyes, zs, bang]);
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
						<span class="maskot__patch" style={box(eye, PATCH.w, PATCH.h)}></span>
						<span class="maskot__eye" style={box(eye)}></span>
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
	.maskot__img {
		transition: opacity 0.4s ease;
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
	/* Masuk marah harus instan, baru meredanya pelan. */
	.maskot--angry .maskot__img {
		transition-duration: 0s;
	}
	@media (prefers-reduced-motion: reduce) {
		.maskot__img {
			transition: none;
		}
	}
	.maskot__patch,
	.maskot__eye {
		position: absolute;
		border-radius: 999px;
		pointer-events: none;
	}
	.maskot__patch {
		background: #110f10;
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
