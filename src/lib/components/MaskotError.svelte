<script lang="ts">
	import { onMount } from 'svelte';

	let {
		ambientLines = ['aduh, kabelnya kecabut', 'pusing... dunia muter-muter', 'tenang, lagi dibetulin kok'],
		touchLines = ['aduh!', 'jangan digoyang, lagi pusing', 'makin muter nih...']
	}: { ambientLines?: string[]; touchLines?: string[] } = $props();

	// Titik percikan di ujung kabel putus dan titik asap di atas kepala; persen sisi gambar, diukur dari error.webp.
	const SPARKS = 7;
	const PUFFS = [0, 1, 2];

	let root: HTMLElement;
	let body: HTMLElement;
	let bubbleEl: HTMLElement;
	let pokeEl: HTMLElement;

	let poke = () => {};

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let cancelled = false;
		let cleanup = () => {};

		void Promise.all([import('gsap'), import('$lib/bubbleLoop')]).then(([{ gsap }, { bubbleLoop }]) => {
			if (cancelled) return;

			const q = gsap.utils.selector(root);
			const sparks = q('.nfe__spark');
			const puffs = q('.nfe__puff');
			const POKE_WINDOW = 3;

			const burst = (power = 1) => {
				const size = root.offsetWidth;
				sparks.forEach((el, i) => {
					const a = (i / sparks.length) * Math.PI * 1.4 - Math.PI * 1.2 + gsap.utils.random(-0.25, 0.25);
					const r = size * gsap.utils.random(0.05, 0.12) * power;
					gsap.fromTo(
						el,
						{ x: 0, y: 0, opacity: 1, scale: 1, rotation: 0 },
						{
							x: Math.cos(a) * r,
							y: Math.sin(a) * r,
							rotation: gsap.utils.random(-160, 160),
							scale: gsap.utils.random(0.5, 1.3),
							opacity: 0,
							duration: gsap.utils.random(0.35, 0.6),
							ease: 'power2.out'
						}
					);
				});
			};

			gsap.fromTo(
				'.nfe__hop',
				{ opacity: 0, y: 36, scale: 0.92 },
				{ opacity: 1, y: 0, scale: 1, duration: 0.8, delay: 0.45, ease: 'back.out(1.6)' }
			);

			// Oleng pelan seperti pusing; poros di kaki supaya tidak melayang.
			gsap.set(body, { transformOrigin: '50% 100%' });
			const sway = gsap.fromTo(
				body,
				{ rotation: -2.2 },
				{ rotation: 2.2, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }
			);

			// Korslet sesekali: gemetar singkat dan percikan di ujung kabel.
			const zap = gsap
				.timeline({ repeat: -1, repeatDelay: 3.2, delay: 2 })
				.call(() => burst(), [], 0)
				.to(body, { x: -5, duration: 0.05 })
				.to(body, { x: 5, duration: 0.05 })
				.to(body, { x: -3, duration: 0.05 })
				.to(body, { x: 3, duration: 0.05 })
				.to(body, { x: 0, duration: 0.08 });

			const smoke = gsap.timeline({ repeat: -1 });
			puffs.forEach((el, i) => {
				smoke.fromTo(
					el,
					{ y: 0, x: 0, scale: 0.5, opacity: 0 },
					{
						keyframes: { opacity: [0, 0.5, 0], y: [0, -40, -90], x: [0, 6, -4], scale: [0.5, 1, 1.6] },
						duration: 3.2,
						ease: 'sine.out'
					},
					i * 1.07
				);
			});

			// Celetukan bergantian saat didiamkan; berhenti selama dicolek.
			const talk = bubbleLoop(bubbleEl, { lines: ambientLines });
			const startTalk = gsap.delayedCall(1.6, () => void talk.restart());

			let pokes = 0;
			let reset: gsap.core.Tween | null = null;
			const settle = () => {
				pokes = 0;
				gsap.to(pokeEl, { autoAlpha: 0, duration: 0.25 });
				talk.restart();
			};
			poke = () => {
				startTalk.kill();
				reset?.kill();
				talk.pause(0);
				gsap.set(bubbleEl, { autoAlpha: 0 });
				pokeEl.textContent = touchLines[Math.min(pokes, touchLines.length - 1)];
				pokes += 1;
				gsap.fromTo(
					pokeEl,
					{ autoAlpha: 0, y: 8, scale: 0.8 },
					{ autoAlpha: 1, y: 0, scale: 1, duration: 0.25, ease: 'back.out(3)', overwrite: true }
				);
				gsap.fromTo(
					body,
					{ x: -8 },
					{ x: 0, duration: 0.5, ease: 'elastic.out(1.2,0.3)', overwrite: 'auto' }
				);
				burst(1.4);
				reset = gsap.delayedCall(POKE_WINDOW, settle);
			};

			cleanup = () => {
				sway.kill();
				zap.kill();
				smoke.kill();
				talk.kill();
				startTalk.kill();
				reset?.kill();
				gsap.killTweensOf([body, pokeEl, '.nfe__hop', ...sparks, ...puffs]);
			};
		});

		return () => {
			cancelled = true;
			cleanup();
		};
	});
</script>

<div class="nfe" bind:this={root}>
	<p class="nfe__bubble" bind:this={bubbleEl} role="status"></p>
	<p class="nfe__bubble" bind:this={pokeEl} role="status"></p>

	<button class="nfe__btn" type="button" aria-label="Colek maskot" onclick={() => poke()}>
		<span class="nfe__hop">
			<span class="nfe__body" bind:this={body}>
				<img
					class="nfe__img"
					src="/maskot/error.webp"
					alt=""
					width="800"
					height="800"
					draggable="false"
				/>
				{#each PUFFS as i}
					<span class="nfe__puff" aria-hidden="true" data-i={i}></span>
				{/each}
				{#each { length: SPARKS } as _}
					<span class="nfe__spark" aria-hidden="true"></span>
				{/each}
			</span>
		</span>
	</button>
</div>

<style>
	.nfe {
		position: relative;
		width: var(--maskot-size, 16rem);
		aspect-ratio: 1;
	}
	.nfe__btn {
		display: block;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.nfe__hop,
	.nfe__body {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
	}
	.nfe__img {
		display: block;
		width: 100%;
		height: 100%;
		user-select: none;
		pointer-events: none;
	}
	/* Asap tambahan di atas kepala, di atas asap gambar. */
	.nfe__puff {
		position: absolute;
		left: 47%;
		top: 17%;
		width: 9%;
		aspect-ratio: 1;
		border-radius: 50%;
		background: #9d9d98;
		filter: blur(2px);
		opacity: 0;
		pointer-events: none;
	}
	/* Percikan di ujung kabel yang putus. */
	.nfe__spark {
		position: absolute;
		left: 12%;
		top: 85%;
		width: 1.6%;
		aspect-ratio: 1;
		background: var(--black);
		opacity: 0;
		pointer-events: none;
	}
	.nfe__bubble {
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
		opacity: 0;
		visibility: hidden;
	}
	.nfe__bubble::after {
		content: '';
		position: absolute;
		right: 22%;
		bottom: -4px;
		width: 10px;
		height: 10px;
		background: inherit;
		rotate: 45deg;
	}
	@media (max-width: 640px) {
		.nfe__bubble {
			font-size: 0.85rem;
			max-width: 11.5rem;
		}
	}
	/* Disembunyikan sebelum hydrate supaya tidak berkedip sebelum animasi masuk jalan. */
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		.nfe__hop {
			opacity: 0;
		}
	}
</style>
