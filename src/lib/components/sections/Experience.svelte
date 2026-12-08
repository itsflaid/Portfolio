<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';

	import { entries } from '$lib/data/experience';
	import CostumeMascot from '$lib/components/CostumeMascot.svelte';

	// Urutannya sama dengan entries: SMK, PKL, kuliah, lalu maskot asli untuk belajar mandiri.
	const COSTUMES = [
		'/maskot/costume-smk.webp',
		'/maskot/costume-pkl.webp',
		'/maskot/costume-kuliah.webp',
		'/maskot/costume-self.webp'
	];

	// Celetukan maskot di desktop, urutannya sama dengan entries.
	const SAYS = ['Aku esemka', 'Aku pkl', 'Aku anak UIN', 'Aku pengangguran'];

	let sectionEl: HTMLElement;
	let spineEl: HTMLElement;
	let timelineEl: HTMLElement;
	let mascotEl: HTMLElement;
	let mascot: {
		set: (i: number) => void;
		swap: (i: number) => void;
		enter: () => void;
		travel: (v: number, dir: number, p: number) => void;
		show: () => void;
		hide: () => void;
		leave: () => void;
	};
	let bubbleEl: HTMLElement;
	let headingEl: HTMLHeadingElement;
	let entryEls: HTMLElement[] = [];
	let tickEls: HTMLElement[] = [];
	let titleCharEls: HTMLSpanElement[][] = entries.map(() => []);
	const dots = [0, 1, 2, 3, 4, 5, 6, 7, 8];

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger);
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (reduceMotion) {
			gsap.set(spineEl, { scaleY: 1 });
			gsap.set(entryEls, { opacity: 1, x: 0 });
			gsap.set(tickEls, { scale: 1 });
			gsap.set(headingEl, { opacity: 1, y: 0 });
			gsap.set(titleCharEls.flat(), { opacity: 1, y: 0, rotateX: 0 });
			gsap.set('.xp__dots i', { opacity: 0.06, scale: 1 });
			return;
		}

		const ctx = gsap.context(() => {
			gsap.fromTo(
				'.xp__dots i',
				{ opacity: 0, scale: 0 },
				{
					opacity: 0.06,
					scale: 1,
					duration: 0.3,
					stagger: 0.04,
					ease: 'power1.out',
					scrollTrigger: {
						trigger: sectionEl,
						start: 'top 75%',
						toggleActions: 'play none none reverse'
					}
				}
			);

			gsap.fromTo(
				headingEl,
				{ opacity: 0, y: 16 },
				{
					opacity: 1,
					y: 0,
					ease: 'power2.out',
					duration: 0.7,
					delay: 0.3,
					scrollTrigger: {
						trigger: headingEl,
						start: 'top 85%',
						toggleActions: 'play none none reverse'
					}
				}
			);

			gsap.to('.xp__mark--edu', {
				y: -40,
				ease: 'none',
				scrollTrigger: { trigger: sectionEl, start: 'top bottom', end: 'bottom top', scrub: true }
			});
			gsap.to('.xp__mark--exp', {
				y: 40,
				ease: 'none',
				scrollTrigger: { trigger: sectionEl, start: 'top bottom', end: 'bottom top', scrub: true }
			});

			gsap.fromTo(
				spineEl,
				{ scaleY: 0 },
				{
					scaleY: 1,
					ease: 'none',
					scrollTrigger: {
						trigger: sectionEl,
						start: 'top 70%',
						end: 'bottom 75%',
						scrub: true
					}
				}
			);

			entryEls.forEach((entry, i) => {
				const fromX = entries[i].side === 'right' ? -18 : 18;
				const body = entry.querySelector('.xp__body');
				const tick = tickEls[i];
				const chars = titleCharEls[i];

				if (body) {
					gsap.fromTo(
						body,
						{ opacity: 0, x: fromX },
						{
							opacity: 1,
							x: 0,
							ease: 'power1.out',
							scrollTrigger: {
								trigger: entry,
								start: 'top 85%',
								end: 'top 55%',
								scrub: true
							}
						}
					);
				}

				if (tick) {
					gsap.fromTo(
						tick,
						{ scale: 0 },
						{
							scale: 1,
							ease: 'back.out(3)',
							duration: 0.3,
							scrollTrigger: {
								trigger: entry,
								start: 'top 85%',
								toggleActions: 'play none none reverse'
							}
						}
					);
				}

				if (chars && chars.length) {
					gsap.fromTo(
						chars,
						{ opacity: 0, y: '0.5em', rotateX: -30 },
						{
							opacity: 1,
							y: '0em',
							rotateX: 0,
							ease: 'power3.out',
							duration: 0.5,
							stagger: 0.018,
							scrollTrigger: {
								trigger: entry,
								start: 'top 85%',
								toggleActions: 'play none none reverse'
							}
						}
					);
				}
			});
		}, sectionEl);

		const mm = gsap.matchMedia();

		// Desktop: maskot masuk dari tepi luar layar di sisi kosong entri yang sedang dibaca, lalu berceletuk.
		// Pindah entri = keluar lewat tepi yang sama, ganti kostum, masuk lagi dari sisi entri berikutnya.
		mm.add('(min-width: 701px)', () => {
			mascot.set(0);
			let cur = -1;
			let tl: gsap.core.Timeline | undefined;

			const spot = (i: number) => {
				const box = timelineEl.getBoundingClientRect();
				const body = entryEls[i].querySelector('.xp__body') as HTMLElement;
				const b = body.getBoundingClientRect();
				const size = mascotEl.offsetWidth;
				const cx = box.width * (entries[i].side === 'left' ? 0.76 : 0.24);
				const cy = b.top - box.top + b.height / 2;
				return { x: cx - size / 2, y: cy - size / 2 };
			};

			// Posisi x di luar layar pada sisi tempat maskot entri i berdiri (entri kiri -> maskot kanan).
			const offscreen = (i: number) => {
				const left = timelineEl.getBoundingClientRect().left;
				const size = mascotEl.offsetWidth;
				return entries[i].side === 'left' ? window.innerWidth - left + 12 : -left - size - 12;
			};
			// Arah gerak saat masuk: dari kanan berarti ke kiri (-1), dari kiri berarti ke kanan (+1).
			const inDir = (i: number) => (entries[i].side === 'left' ? -1 : 1);

			const setActive = (next: number) => {
				if (next === cur) return;
				const prev = cur;
				cur = next;
				tl?.kill();
				tl = gsap.timeline();

				if (prev >= 0) {
					tl.to(bubbleEl, { autoAlpha: 0, scale: 0.6, duration: 0.15, ease: 'power1.in' }, 0).to(
						mascotEl,
						{
							x: () => offscreen(prev),
							duration: 0.4,
							ease: 'power2.in',
							onUpdate: function (this: gsap.core.Tween) {
								mascot.travel(700, -inDir(prev), this.progress());
							}
						},
						0
					);
				}

				if (next < 0) {
					tl.add(() => {
						mascot.travel(0, 0, 0);
						mascot.hide();
					});
					return;
				}

				tl.add(() => {
					mascot.set(next);
					mascot.show();
					bubbleEl.textContent = SAYS[next];
					gsap.set(bubbleEl, { autoAlpha: 0 });
					gsap.set(mascotEl, { x: offscreen(next), y: spot(next).y });
				})
					.to(mascotEl, {
						x: () => spot(next).x,
						duration: 0.8,
						ease: 'back.out(1.25)',
						onUpdate: function (this: gsap.core.Tween) {
							mascot.travel(700, inDir(next), this.progress());
						},
						onComplete: () => mascot.travel(0, 0, 0)
					})
					.fromTo(
						bubbleEl,
						{ autoAlpha: 0, scale: 0.3 },
						{ autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2.2)' },
						'-=0.25'
					);
			};

			// Yang aktif adalah entri yang pusatnya paling dekat tengah layar; pindah hanya kalau selisihnya jelas.
			const pick = () => {
				const mid = window.innerHeight / 2;
				const dist = (i: number) => {
					const r = (entryEls[i].querySelector('.xp__body') as HTMLElement).getBoundingClientRect();
					return Math.abs(r.top + r.height / 2 - mid);
				};
				let best = 0;
				entries.forEach((_, i) => {
					if (dist(i) < dist(best)) best = i;
				});
				if (cur >= 0 && best !== cur && dist(best) > dist(cur) - 60) return;
				setActive(best);
			};

			ScrollTrigger.create({
				trigger: timelineEl,
				start: 'top 75%',
				end: 'bottom 25%',
				onEnter: pick,
				onEnterBack: pick,
				onUpdate: pick,
				onLeave: () => setActive(-1),
				onLeaveBack: () => setActive(-1)
			});

			// Layar di-resize: maskot yang sedang diam ikut ke posisi barunya.
			const onRefresh = () => {
				if (cur < 0 || tl?.isActive()) return;
				const p = spot(cur);
				gsap.set(mascotEl, { x: p.x, y: p.y });
			};
			ScrollTrigger.addEventListener('refresh', onRefresh);

			return () => {
				ScrollTrigger.removeEventListener('refresh', onRefresh);
				tl?.kill();
				mascot.hide();
			};
		});

		// Mobile: maskot kecil menetap di kanan bawah, hanya kostumnya yang ikut entri yang sedang dibaca.
		mm.add('(max-width: 700px)', () => {
			mascot.set(0);

			ScrollTrigger.create({
				trigger: timelineEl,
				start: 'top 70%',
				end: 'bottom 30%',
				onEnter: () => mascot.enter(),
				onLeave: () => mascot.leave(),
				onEnterBack: () => mascot.enter(),
				onLeaveBack: () => mascot.leave()
			});

			entryEls.forEach((el, i) => {
				ScrollTrigger.create({
					trigger: el,
					start: 'top 60%',
					end: 'bottom 60%',
					onToggle: (self) => {
						if (self.isActive) mascot.swap(i);
					}
				});
			});
		});

		return () => {
			mm.revert();
			ctx.revert();
		};
	});
</script>

<section class="xp" id="experience" bind:this={sectionEl}>
	<span class="xp__mark xp__mark--edu" aria-hidden="true">EDU</span>
	<span class="xp__mark xp__mark--exp" aria-hidden="true">EXP</span>
	<span class="xp__dots" aria-hidden="true">
		{#each dots as _}<i></i>{/each}
	</span>
	<span class="xp__spin" aria-hidden="true"></span>
	<div class="xp__head">
		<h2 class="xp__heading" bind:this={headingEl}>Experience<br />&amp; Education</h2>
	</div>

	<div class="xp__timeline" bind:this={timelineEl}>
		<div class="xp__spine" bind:this={spineEl}></div>
		<ul class="xp__list">
			{#each entries as entry, i (entry.title)}
				<li class="xp__entry xp__entry--{entry.side}" bind:this={entryEls[i]}>
					<span class="xp__tick" aria-hidden="true" bind:this={tickEls[i]}></span>
					<div class="xp__body">
						<span class="xp__date">{entry.date} · {entry.type}</span>
						<span class="xp__title" aria-label={entry.title}>
							{#each entry.title.split(' ') as word, w}
								{@const offset = entry.title.split(' ').slice(0, w).join('').length}
								<span class="xp__word" aria-hidden="true">
									{#each word.split('') as char, j}
										<span class="xp__char" bind:this={titleCharEls[i][offset + j]}>{char}</span>
									{/each}
								</span>{' '}
							{/each}
						</span>
						<span class="xp__org">{entry.org}</span>
						<p class="xp__desc">{entry.desc}</p>
					</div>
				</li>
			{/each}
		</ul>
		<div class="xp__mascot" bind:this={mascotEl} aria-hidden="true">
			<CostumeMascot bind:this={mascot} srcs={COSTUMES} />
			<span class="xp__say" bind:this={bubbleEl}></span>
		</div>
	</div>
</section>

<style>
	.xp {
		position: relative;
		background: var(--white);
		color: var(--black);
		z-index: 3;
		padding: clamp(5rem, 12vh, 9rem) clamp(1.5rem, 5vw, 4rem) clamp(7rem, 16vh, 11rem);
		overflow: hidden;
	}
	.xp__mark {
		position: absolute;
		font-family: var(--ff-body);
		font-weight: 800;
		letter-spacing: -0.04em;
		font-size: clamp(6rem, 16vw, 13rem);
		color: var(--black);
		opacity: 0.065;
		white-space: nowrap;
		z-index: 0;
		user-select: none;
		pointer-events: none;
		will-change: transform;
	}
	.xp__mark--edu {
		top: -3vw;
		right: -2vw;
	}
	.xp__mark--exp {
		bottom: -3vw;
		left: -2vw;
	}
	.xp__dots {
		position: absolute;
		right: clamp(1.5rem, 4vw, 3rem);
		bottom: clamp(2rem, 5vw, 3.5rem);
		display: grid;
		grid-template-columns: repeat(3, 8px);
		grid-template-rows: repeat(3, 8px);
		gap: 9px;
		z-index: 0;
		pointer-events: none;
	}
	.xp__dots i {
		display: block;
		width: 8px;
		height: 8px;
		background: var(--black);
		font-style: normal;
		opacity: 0.06;
		animation: dot-blink 3s ease-in-out infinite;
	}
	.xp__dots i:nth-child(2) { animation-delay: 0.3s; }
	.xp__dots i:nth-child(3) { animation-delay: 0.6s; }
	.xp__dots i:nth-child(4) { animation-delay: 0.9s; }
	.xp__dots i:nth-child(5) { animation-delay: 1.2s; }
	.xp__dots i:nth-child(6) { animation-delay: 1.5s; }
	.xp__dots i:nth-child(7) { animation-delay: 1.8s; }
	.xp__dots i:nth-child(8) { animation-delay: 2.1s; }
	.xp__dots i:nth-child(9) { animation-delay: 2.4s; }
	.xp__spin {
		position: absolute;
		left: clamp(2rem, 5vw, 4rem);
		top: 50%;
		margin-top: -13px;
		width: 26px;
		height: 26px;
		z-index: 0;
		pointer-events: none;
		opacity: 0.35;
		animation: spin 10s linear infinite;
	}
	.xp__spin::before,
	.xp__spin::after {
		content: '';
		position: absolute;
		background: var(--black);
	}
	.xp__spin::before {
		left: 50%;
		top: 0;
		bottom: 0;
		width: 1px;
		transform: translateX(-50%);
	}
	.xp__spin::after {
		top: 50%;
		left: 0;
		right: 0;
		height: 1px;
		transform: translateY(-50%);
	}
	.xp__head {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-bottom: clamp(3rem, 8vh, 5rem);
	}
	.xp__heading {
		margin: 0;
		font-family: var(--ff-body);
		font-weight: 500;
		line-height: 1.04;
		letter-spacing: -0.035em;
		font-size: clamp(2rem, 4.2vw, 3.4rem);
	}
	.xp__word {
		display: inline-block;
		white-space: nowrap;
	}
	.xp__char {
		display: inline-block;
		will-change: transform, opacity;
	}
	.xp__timeline {
		position: relative;
		z-index: 1;
		max-width: 60rem;
		margin: 0 auto;
	}
	.xp__mascot {
		--xp-m: clamp(8.5rem, 15vw, 13.5rem);
		position: absolute;
		left: 0;
		top: 0;
		z-index: 2;
		width: var(--xp-m);
		height: var(--xp-m);
		pointer-events: none;
	}
	.xp__say {
		position: absolute;
		left: 50%;
		bottom: 90%;
		translate: -50% 0;
		transform-origin: 50% 100%;
		padding: 0.45rem 0.85rem;
		border-radius: 999px;
		background: var(--black);
		color: var(--white);
		font-family: var(--ff-body);
		font-size: 0.9rem;
		font-weight: 500;
		white-space: nowrap;
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.xp__say::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 100%;
		translate: -50% 0;
		border: 6px solid transparent;
		border-top-color: var(--black);
	}
	.xp__spine {
		position: absolute;
		left: 50%;
		margin-left: -1px;
		top: 6px;
		bottom: 6px;
		width: 2px;
		background: rgba(10, 10, 10, 0.16);
		transform-origin: top;
	}
	.xp__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: clamp(2.5rem, 6vh, 4rem);
	}
	.xp__entry {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 2rem 1fr;
		column-gap: clamp(1rem, 3vw, 2rem);
		align-items: start;
	}
	.xp__tick {
		grid-column: 2;
		justify-self: center;
		align-self: start;
		margin-top: 0.4em;
		width: 9px;
		height: 9px;
		background: var(--black);
		position: relative;
		z-index: 1;
		will-change: transform;
	}
	.xp__body {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.xp__entry--left .xp__body {
		grid-column: 1;
		text-align: right;
		align-items: flex-end;
	}
	.xp__entry--right .xp__body {
		grid-column: 3;
		text-align: left;
		align-items: flex-start;
	}
	.xp__date {
		font-family: var(--ff-mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		color: var(--gray);
	}
	.xp__title {
		display: inline-block;
		font-family: var(--ff-body);
		font-weight: 600;
		line-height: 1.2;
		font-size: clamp(1.15rem, 2vw, 1.5rem);
		perspective: 400px;
		letter-spacing: -0.015em;
	}
	.xp__org {
		font-family: var(--ff-body);
		font-size: 0.95rem;
		color: var(--ink-soft);
	}
	.xp__desc {
		margin: 0.15rem 0 0;
		font-family: var(--ff-body);
		font-size: 0.9rem;
		color: var(--ink-soft);
		opacity: 0.75;
		max-width: 34rem;
		line-height: 1.5;
	}

	@media (max-width: 700px) {
		/* Section Skills berikutnya punya z-index sama dan menimpa maskot fixed yang ada di dalam stacking context ini. */
		.xp {
			z-index: 4;
		}
		.xp__mascot {
			--xp-m: 5rem;
			position: fixed;
			left: auto;
			top: auto;
			right: 0.75rem;
			bottom: 0.75rem;
			z-index: 40;
		}
		.xp__timeline {
			max-width: none;
		}
		.xp__spine {
			left: calc(0.75rem - 1px);
			margin-left: 0;
		}
		.xp__entry {
			grid-template-columns: 1.5rem 1fr;
			column-gap: 1rem;
		}
		.xp__tick {
			grid-column: 1;
		}
		.xp__entry--left .xp__body,
		.xp__entry--right .xp__body {
			grid-column: 2;
			text-align: left;
			align-items: flex-start;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.xp__dots i {
			animation: none;
			opacity: 0.2;
		}
		.xp__spin {
			animation: none;
		}
	}

	@keyframes dot-blink {
		0%,
		100% {
			opacity: 0.06;
		}
		50% {
			opacity: 0.32;
		}
	}
	@keyframes spin {
		from {
			transform: rotate(0);
		}
		to {
			transform: rotate(360deg);
		}
	}
</style>