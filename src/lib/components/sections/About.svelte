<script lang="ts">
	import Blink from '$lib/components/Blink.svelte';
	import { onMount, tick } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { Motion, AnimateSharedLayout } from 'svelte-motion';
	import { openResumeModal } from '$lib/resume';

	// Ganti foto cukup dengan menimpa file di static/about (event1..6, daily1..6).
	const albums = [
		{ id: 'daily', label: 'Random', file: 'daily' },
		{ id: 'events', label: 'Events', file: 'event' }
	];
	const numbers = [1, 2, 3, 4, 5, 6];
	let album = 'daily';

	// Posisi kartu di kipas; foto ke-n mengisi slot ke-n, kartu logo di tengah.
	const fanSlots = [-3, -2, -1, 1, 2, 3, 0];

	const paragraph = [
		{ text: "I'm an otodidakers developer", icon: 'code' },
		{ text: 'building from' },
		{ text: 'real-world problems', accent: true, icon: 'bulb' },
		{ text: 'I encounter. I enjoy turning those ideas into useful products', icon: 'rocket' },
		{ text: 'I can actually use myself.' }
	];

	const icons: Record<string, string> = {
		code: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
		bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.5.4.5 1 .5 1.6h6c0-.6 0-1.2.5-1.6A6 6 0 0 0 12 3z',
		rocket: 'M12 15l-3-3c1-4 4-8 11-8 0 7-4 10-8 11zM9 12H5l3-4h3M12 15v4l4-3v-3M5 16c-1 1-1 3-1 4 1 0 3 0 4-1',
		coffee: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3',
		terminal: 'M4 5h16v14H4zM7.5 9l3 3-3 3M13 15h4',
		pin: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
		spark: 'M12 3l2 6.5 6.5 2.5-6.5 2.5-2 6.5-2-6.5L3.5 12 10 9.5z'
	};

	const facts = [
		['Location', 'Kutai Kartanegara, East Kalimantan'],
		['Main stack', 'TypeScript · Next.js · PostgreSQL'],
		['Status', 'Information Systems Student · 5th Semester'],
		['Experience', 'Self-taught since late 2024']
	];

	let sectionEl: HTMLElement;
	let stageEl: HTMLElement;
	let deckEl: HTMLElement;
	let buddyEl: HTMLElement;
	let buddyBodyEl: HTMLElement;
	let buddyTicksEl: HTMLElement;
	let perchEl: HTMLElement;
	let perchBodyEl: HTMLElement;
	let perchTicksEl: HTMLElement;
	// Diisi saat mount; dipanggil ketika tab album berganti atau maskot disentuh.
	let react: () => void = () => {};
	let perchReact: () => void = () => {};

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger);
		const q = gsap.utils.selector(sectionEl);
		const cards = q('.card') as HTMLElement[];
		const words = q('.word');
		const mm = gsap.matchMedia();

		// Maskot yang bersandar di panel: napas pelan, tanda kejut berkedip, dan melompat kecil sesekali.
		const buddy = gsap.context(() => {
			if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
			gsap.set(buddyBodyEl, { transformOrigin: '50% 100%' });
			gsap.to(buddyBodyEl, { scaleY: 1.025, duration: 2.3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
			gsap.set(buddyTicksEl, { transformOrigin: '90% 90%' });
			const notice = () =>
				gsap
					.timeline()
					.fromTo(buddyTicksEl, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1.15, duration: 0.18, ease: 'back.out(3)' })
					.to(buddyTicksEl, { scale: 1, duration: 0.15 })
					.to(buddyTicksEl, { opacity: 0, duration: 0.3 }, '+=0.9');
			const hop = () =>
				gsap
					.timeline()
					.to(buddyEl, { y: -9, duration: 0.16, ease: 'power2.out' })
					.to(buddyEl, { y: 0, duration: 0.5, ease: 'bounce.out' });
			gsap.set(buddyTicksEl, { opacity: 0 });
			gsap.timeline({ repeat: -1, delay: 2, repeatDelay: 5 }).add(notice).add(hop, '<0.1');
			react = () => {
				notice();
				hop();
			};
		}, buddyEl);

		// Maskot yang duduk di atas kartu "Self-taught": napas, goyang pelan, tanda kejut, dan lompat kecil.
		// Kartunya baru tampil di versi desktop bertahap, jadi gerakannya hanya hidup di sana.
		const perch = gsap.context(() => {
			if (!perchEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
			gsap.set(perchBodyEl, { transformOrigin: '50% 100%' });
			gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
				.to(perchBodyEl, { scaleY: 1.03, scaleX: 0.99, duration: 2.1 })
				.to(perchBodyEl, { rotation: 1.6, duration: 2.6 }, 0);
			gsap.set(perchTicksEl, { transformOrigin: '10% 90%', opacity: 0 });
			const notice = () =>
				gsap
					.timeline()
					.fromTo(perchTicksEl, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1.15, duration: 0.18, ease: 'back.out(3)' })
					.to(perchTicksEl, { scale: 1, duration: 0.15 })
					.to(perchTicksEl, { opacity: 0, duration: 0.3 }, '+=0.9');
			const hop = () =>
				gsap
					.timeline()
					.to(perchEl, { y: -12, duration: 0.18, ease: 'power2.out' })
					.to(perchEl, { y: 0, duration: 0.55, ease: 'bounce.out' });
			gsap.timeline({ repeat: -1, delay: 1.5, repeatDelay: 4.5 }).add(notice).add(hop, '<0.1');
			perchReact = () => {
				notice();
				hop();
			};
		}, perchEl);

		const cardW = () => cards[0].offsetWidth;
		const cardH = () => cards[0].offsetHeight;

		// x/y di sini adalah titik tengah kartu relatif terhadap wadahnya.
		const at = (cx: number, cy: number, rotation = 0, scale = 1) => ({
			x: cx - cardW() / 2,
			y: cy - cardH() / 2,
			rotation,
			scale
		});
		const stack = (box: HTMLElement, cy: number, i: number) =>
			at(box.offsetWidth / 2, cy, fanSlots[i] * 1.6);
		const fan = (box: HTMLElement, cy: number, i: number) => {
			const s = fanSlots[i];
			const step = Math.min(cardW() * 0.66, (box.offsetWidth - cardW() * 1.3) / 6);
			return at(box.offsetWidth / 2 + s * step, cy + s * s * cardH() * 0.018, s * 4);
		};
		// Fungsi di dalam vars supaya posisi dihitung ulang saat ScrollTrigger refresh.
		const live = (pose: () => ReturnType<typeof at>) => ({
			x: () => pose().x,
			y: () => pose().y,
			rotation: () => pose().rotation,
			scale: () => pose().scale
		});
		const layer = () => cards.forEach((el, i) => gsap.set(el, { zIndex: 10 - Math.abs(fanSlots[i]) }));

		mm.add(
			'(min-width: 861px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)',
			() => {
				const slots = q('.slot') as HTMLElement[];
				const fanY = () => Math.max(cardH() / 2 + 84, stageEl.offsetHeight * 0.3);
				const stair = (i: number) => {
					const W = stageEl.offsetWidth;
					const H = stageEl.offsetHeight;
					const step = Math.min(cardW() * 0.95, (W - cardW() - 64) / 6);
					return at(W / 2 + (i - 3) * step, H * 0.52 + (i - 3) * H * 0.062, 0, 0.88);
				};
				const grid = (i: number) => {
					const slot = slots[Math.min(i, 5)];
					const s = slot.getBoundingClientRect();
					const b = stageEl.getBoundingClientRect();
					return at(
						s.left - b.left + s.width / 2,
						s.top - b.top + s.height / 2,
						0,
						s.width / cardW()
					);
				};

				layer();
				gsap.set(words, { opacity: 0.14 });
				gsap.set(q('.shade'), { autoAlpha: 1 });
				gsap.set(q('.card__light'), { opacity: 1 });
				// Teks menunggu di bawah tepi layar sampai gilirannya naik.
				const intro = q('.intro')[0] as HTMLElement;
				const below = () => stageEl.offsetHeight - intro.offsetTop;
				gsap.set(intro, { y: below });
				gsap.set(q('.intro__extra'), { autoAlpha: 0, scale: 0.6 });
				const tl = gsap.timeline({
					defaults: { ease: 'power2.inOut', immediateRender: false },
					scrollTrigger: {
						trigger: sectionEl,
						start: 'top top',
						end: 'bottom bottom',
						scrub: true,
						invalidateOnRefresh: true
					}
				});

				cards.forEach((el, i) => {
					const stacked = () => stack(stageEl, fanY(), i);
					const fanned = () => fan(stageEl, fanY(), i);
					gsap.set(el, stacked());
					tl.fromTo(el, live(stacked), { ...live(fanned), duration: 1 }, 0)
						.fromTo(el, live(fanned), { ...live(() => stair(i)), duration: 1 }, 3.5 + i * 0.02)
						.set(el, { zIndex: i + 1 }, 3.9)
						.fromTo(el, live(() => stair(i)), { ...live(() => grid(i)), duration: 1 }, 5.5);
				});

				// Latar baru berubah terang saat teks mulai terlihat dari bawah.
				tl.fromTo(intro, { y: below }, { y: 0, duration: 0.9, ease: 'power1.out' }, 0.6)
					.fromTo(q('.shade'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25, ease: 'sine.inOut' }, 0.65)
					.fromTo(q('.card__light'), { opacity: 1 }, { opacity: 0, duration: 0.25, ease: 'sine.inOut' }, 0.65)
					.fromTo(words, { opacity: 0.14 }, { opacity: 1, duration: 0.3, stagger: 0.06, ease: 'none' }, 1.2)
					.fromTo(q('.intro__extra'), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.12 }, 1.5)
					.fromTo(q('.intro'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 3.3)
					.fromTo(q('.note'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4, immediateRender: true }, 4.3)
					.fromTo(q('.note'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3 }, 5.3)
					// Logo tidak punya slot di grid.
					.fromTo(cards[6], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 5.8)
					.fromTo(q('.final__copy'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.6, immediateRender: true }, 6)
					.fromTo(q('.panel__chrome'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, immediateRender: true }, 6)
					// Begitu kartu menempati slot, diganti grid asli yang bisa pindah tab.
					.fromTo(q('.panel__grid'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: true }, 6.58)
					.fromTo(deckEl, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.01 }, 6.59)
					// Pengganti jeda setelah panel jadi; kemunculan maskot ada di bawah, berbasis waktu.
					.to({}, { duration: 0.8 }, 6.6);

				// Maskot muncul berbasis waktu, bukan ikut digeser scroll. Kalau ikut scrub, scroll cepat
				// membuatnya loncat tanpa gerakan dan hanya scroll pelan yang memperlihatkan lompatannya.
				const buddyAt = 6.4 / tl.duration();
				const buddyIn = gsap.fromTo(
					buddyEl,
					{ autoAlpha: 0, scale: 0.6 },
					{
						autoAlpha: 1,
						scale: 1,
						duration: 0.6,
						ease: 'back.out(1.7)',
						paused: true,
						onComplete: () => react()
					}
				);
				let buddyOn = false;
				const syncBuddy = (progress: number, instant = false) => {
					const on = progress >= buddyAt;
					if (on === buddyOn && !instant) return;
					buddyOn = on;
					if (instant) buddyIn.progress(on ? 1 : 0, true).pause();
					else if (on) buddyIn.timeScale(1).play();
					else buddyIn.timeScale(2).reverse();
				};
				ScrollTrigger.create({
					trigger: sectionEl,
					start: 'top top',
					end: 'bottom bottom',
					onUpdate: (self) => syncBuddy(self.progress),
					onRefresh: (self) => syncBuddy(self.progress, true)
				});

				return () => {
					album = 'daily';
				};
			}
		);

		mm.add(
			'((max-width: 860px) or (max-height: 559px)) and (prefers-reduced-motion: no-preference)',
			() => {
				const cy = () => deckEl.offsetHeight / 2;
				layer();
				const spread = gsap.timeline({
					scrollTrigger: {
						trigger: deckEl,
						start: 'top 85%',
						end: 'center 45%',
						scrub: true,
						invalidateOnRefresh: true
					}
				});
				cards.forEach((el, i) => {
					const stacked = () => stack(deckEl, cy(), i);
					gsap.set(el, stacked());
					spread.fromTo(el, live(stacked), { ...live(() => fan(deckEl, cy(), i)), immediateRender: false }, 0);
				});
				gsap.fromTo(
					q('.shade'),
					{ autoAlpha: 1 },
					{
						autoAlpha: 0,
						ease: 'sine.inOut',
						scrollTrigger: { trigger: q('.intro__text')[0], start: 'top 92%', end: 'top 76%', scrub: true }
					}
				);
				gsap.fromTo(
					q('.card__light'),
					{ opacity: 1 },
					{
						opacity: 0,
						ease: 'sine.inOut',
						scrollTrigger: { trigger: q('.intro__text')[0], start: 'top 92%', end: 'top 76%', scrub: true }
					}
				);
				gsap.fromTo(
					words,
					{ opacity: 0.14 },
					{
						opacity: 1,
						stagger: 0.1,
						ease: 'none',
						scrollTrigger: { trigger: q('.intro__text')[0], start: 'top 76%', end: 'bottom 55%', scrub: true }
					}
				);

				// Bukan scrub: tiap blok main utuh saat masuk layar, dan mundur lagi kalau digulir balik.
				const enter = (trigger: Element, start = 'top 88%') =>
					gsap.timeline({
						defaults: { ease: 'power3.out', duration: 0.7 },
						scrollTrigger: { trigger, start, toggleActions: 'play none none reverse' }
					});
				const one = (selector: string) => q(selector)[0] as HTMLElement;

				enter(one('.final__mark'))
					.from(one('.final__mark'), { autoAlpha: 0, scale: 0, rotation: -180, ease: 'back.out(2)' })
					.from(q('.beat__in'), { yPercent: 110, stagger: 0.16 }, 0.1)
					.from(one('.final__copy > p'), { autoAlpha: 0, y: 24 }, 0.55)
					.from(one('.final__copy button'), { autoAlpha: 0, x: -20 }, 0.7);

				(q('dl div') as HTMLElement[]).forEach((row) => {
					enter(row, 'top 92%')
						.from(row.querySelector('dt'), { autoAlpha: 0, x: -24 })
						.from(row.querySelector('dd'), { autoAlpha: 0, y: 18 }, 0.1);
				});

				enter(one('.panel'), 'top 82%')
					.from(q('.panel__chrome'), { autoAlpha: 0, y: 32, stagger: 0.1 })
					.from(
						q('.slot'),
						{ autoAlpha: 0, y: 40, scale: 0.85, rotation: (i) => (i % 3 - 1) * 5, stagger: 0.08, ease: 'back.out(1.4)' },
						0.2
					)
					.from(buddyEl, { autoAlpha: 0, scale: 0.4, transformOrigin: '50% 100%', ease: 'back.out(2)' }, 0.75);
			}
		);

		mm.add('(prefers-reduced-motion: reduce)', () => {
			layer();
			const place = () =>
				cards.forEach((el, i) => gsap.set(el, fan(deckEl, deckEl.offsetHeight / 2, i)));
			place();
			window.addEventListener('resize', place);
			return () => window.removeEventListener('resize', place);
		});

		tick().then(() => ScrollTrigger.refresh());

		return () => {
			mm.revert();
			buddy.revert();
			perch.revert();
		};
	});
</script>

{#snippet icon(name: string)}
	<svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>
{/snippet}

<section class="about" id="about" bind:this={sectionEl}>
	<div class="stage" bind:this={stageEl}>
		<div class="shade" aria-hidden="true"></div>
		<div class="deck" bind:this={deckEl} aria-hidden="true">
			{#each numbers as n}
				<div class="card">
					<img src="/about/{album === 'events' ? 'event' : 'daily'}{n}.webp" alt="" decoding="async" />
				</div>
			{/each}
			<div class="card card--logo">
				<img src="/logo/logo-nav.png" alt="" decoding="async" />
				<div class="card__light"><img src="/logo/logo-mark.png" alt="" decoding="async" /></div>
			</div>
		</div>

		<div class="intro">
			<span class="bubble intro__extra intro__bubble--left">@itsflaid</span>
			<p class="intro__text">
				{#each paragraph as part}
					{#each part.text.split(' ') as word}
						<span class="word" class:word--accent={part.accent}>{word}</span>{' '}
					{/each}
					{#if part.icon}
						<span class="word chip chip--{part.icon}">{@render icon(part.icon)}</span>{' '}
					{/if}
				{/each}
			</p>
			<div class="intro__marks" aria-hidden="true">
				{#each ['terminal', 'coffee', 'pin'] as name}
					<span class="intro__extra">{@render icon(name)}</span>
				{/each}
			</div>
			<span class="bubble bubble--blue intro__extra intro__bubble--right">Kaltim</span>
		</div>

		<div class="note">
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
			<div class="perch" bind:this={perchEl} onclick={() => perchReact()} aria-hidden="true">
				<span class="perch__pose" bind:this={perchBodyEl}>
					<img class="perch__body" src="/maskot/sit-note.webp" alt="" width="520" height="547" draggable="false" />
					<Blink pose="sitNote" />
				</span>
				<img class="perch__ticks" bind:this={perchTicksEl} src="/maskot/sit-note-ticks.webp" alt="" width="52" height="55" draggable="false" />
			</div>
			<span class="bubble bubble--blue">Fadil</span>
			<h3>Self-taught since 2024</h3>
			<p>Still learning, mostly by shipping.</p>
		</div>

		<div class="final">
			<div class="final__copy">
				<span class="final__mark">{@render icon('spark')}</span>
				<h2>
					{#each ['Learn it,', 'build it,', 'ship it.'] as beat}
						<span class="beat"><span class="beat__in">{beat}</span></span>{' '}
					{/each}
				</h2>
				<p>I study Information Systems and learn the rest by building things and using them myself.</p>
				<button type="button" onclick={openResumeModal}>Resume <span aria-hidden="true">→</span></button>
				<dl>
					{#each facts as [term, value]}
						<div>
							<dt>{term}</dt>
							<dd>{value}</dd>
						</div>
					{/each}
				</dl>
			</div>

			<div class="panel">
				<div class="panel__bg panel__chrome"></div>
				<div class="tabs panel__chrome">
					<AnimateSharedLayout>
						{#each albums as item}
							<button type="button" aria-pressed={album === item.id} onclick={() => {
								album = item.id;
								react();
							}}>
								{#if album === item.id}
									<Motion let:motion layoutId="tab-pill">
										<span class="pill" use:motion></span>
									</Motion>
								{/if}
								<span class="tab__label">{item.label}</span>
							</button>
						{/each}
					</AnimateSharedLayout>
				</div>
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<div class="buddy" bind:this={buddyEl} onclick={() => react()} aria-hidden="true">
					<span class="buddy__pose" bind:this={buddyBodyEl}>
						<img class="buddy__body" src="/maskot/sit.webp" alt="" width="480" height="775" draggable="false" />
						<Blink pose="sit" />
					</span>
					<img class="buddy__ticks" bind:this={buddyTicksEl} src="/maskot/sit-ticks.webp" alt="" draggable="false" />
				</div>
				<div class="panel__grid">
					{#each numbers as n}
						<div class="slot">
							{#each albums as item}
								<img
									class:is-on={album === item.id}
									src="/about/{item.file}{n}.webp"
									alt={album === item.id ? `${item.label} photo ${n}` : ''}
									loading="lazy"
									decoding="async"
								/>
							{/each}
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.about {
		--accent: #2446d8;
		position: relative;
		z-index: 2;
		background: var(--white);
		color: var(--black);
		font-family: var(--ff-body);
	}
	.stage {
		position: relative;
		padding: 4rem 1.25rem 5rem;
	}
	.shade {
		position: absolute;
		inset: 0;
		background: var(--black);
		visibility: hidden;
		pointer-events: none;
	}

	.deck {
		--card-w: min(30vw, 150px);
		position: relative;
		height: calc(var(--card-w) * 1.8);
	}
	.card {
		position: absolute;
		top: 0;
		left: 0;
		width: var(--card-w);
		aspect-ratio: 3 / 4;
		overflow: hidden;
		border-radius: 12px;
		background: var(--gray-light);
		box-shadow: 0 10px 26px rgba(10, 10, 10, 0.16);
	}
	.card img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.card--logo {
		display: grid;
		place-items: center;
		background: var(--black);
		outline: 1px solid rgba(241, 241, 239, 0.22);
		outline-offset: -1px;
	}
	.card--logo img {
		width: 52%;
		height: auto;
	}
	/* Versi terang kartu logo; hanya terlihat selama latar masih hitam. */
	.card__light {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: #e8e8e5;
		opacity: 0;
		pointer-events: none;
	}

	.intro {
		position: relative;
		max-width: 52rem;
		margin: 2rem auto 0;
		text-align: center;
	}
	.intro__text {
		margin: 0;
		font-size: clamp(1.6rem, min(3vw, 4.8vh), 2.9rem);
		font-weight: 500;
		line-height: 1.3;
		letter-spacing: -0.025em;
		text-wrap: balance;
	}
	.word {
		display: inline-block;
	}
	.word--accent {
		color: var(--accent);
	}
	.chip {
		display: inline-grid;
		place-items: center;
		width: 1.15em;
		height: 1.15em;
		border-radius: 50%;
		/* Baseline kotak grid mengikuti svg-nya, jadi ditengahkan lewat middle. */
		vertical-align: middle;
		position: relative;
		top: -0.07em;
		color: #fff;
	}
	.chip--code {
		background: var(--black);
	}
	.chip--bulb {
		background: #d9622b;
	}
	.chip--rocket {
		background: var(--accent);
	}
	svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.chip svg {
		width: 0.65em;
		height: 0.65em;
		stroke-width: 2;
	}
	.intro__marks {
		display: flex;
		justify-content: center;
		gap: 1rem;
		margin-top: 1.6rem;
	}

	.bubble {
		position: absolute;
		padding: 0.35rem 0.75rem;
		border-radius: 99px;
		background: var(--black);
		color: var(--fg-dark);
		font-size: 0.75rem;
		font-weight: 600;
		white-space: nowrap;
	}
	.bubble::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: -3px;
		width: 7px;
		height: 7px;
		background: inherit;
		translate: -50% 0;
		rotate: 45deg;
	}
	.bubble--blue {
		background: var(--accent);
	}
	.intro__bubble--left {
		left: 0;
		bottom: -0.4rem;
	}
	.intro__bubble--right {
		right: 0;
		bottom: -1.4rem;
	}

	.note {
		display: none;
	}

	.final {
		display: grid;
		gap: 3rem;
		max-width: 34rem;
		margin: 6rem auto 0;
	}
	.final__mark {
		display: block;
		margin-bottom: 0.9rem;
	}
	h2 {
		margin: 0;
		font-size: clamp(2.1rem, min(4vw, 7vh), 3.8rem);
		font-weight: 500;
		line-height: 1.05;
		letter-spacing: -0.035em;
		text-wrap: balance;
	}
	/* Topeng untuk judul yang naik per frasa; padding menjaga ekor huruf tidak terpotong. */
	.beat {
		display: inline-block;
		overflow: hidden;
		padding-bottom: 0.14em;
		margin-bottom: -0.14em;
		vertical-align: top;
	}
	.beat__in {
		display: inline-block;
	}
	.final__copy > p {
		max-width: 30rem;
		margin: 1rem 0 0;
		line-height: 1.6;
		color: #5f5f5a;
	}
	.final__copy button {
		margin-top: 0.9rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	dl {
		margin: 1.8rem 0 0;
		border-top: 1px solid rgba(10, 10, 10, 0.14);
	}
	dl div {
		display: grid;
		grid-template-columns: 7rem 1fr;
		gap: 1rem;
		padding: 0.7rem 0;
		border-bottom: 1px solid rgba(10, 10, 10, 0.14);
		font-size: 0.92rem;
		line-height: 1.4;
	}
	dt {
		color: #5f5f5a;
	}
	dd {
		margin: 0;
		font-weight: 600;
	}

	.panel {
		--cell: calc((100vw - 2.5rem - 2.5rem) / 3);
		position: relative;
		justify-self: center;
		padding: 0.75rem;
	}
	/* Duduk di sebelah kiri panel dengan punggung menempel di tepinya. */
	.buddy {
		position: absolute;
		right: calc(100% - 3px);
		bottom: 1rem;
		z-index: 2;
		width: clamp(4.8rem, 6.4vw, 6.8rem);
		cursor: pointer;
	}
	.buddy__pose {
		position: relative;
		display: block;
	}
	.buddy__body {
		display: block;
		width: 100%;
		height: auto;
		user-select: none;
	}
	.buddy__ticks {
		position: absolute;
		left: 7.76%;
		top: 22.24%;
		width: 13.65%;
		height: auto;
		pointer-events: none;
	}
	.panel__bg {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		background: #f6f6f4;
	}
	.tabs {
		position: relative;
		display: inline-flex;
		gap: 0.2rem;
		margin-bottom: 0.75rem;
		padding: 0.25rem;
		border-radius: 99px;
		background: var(--white);
	}
	.tabs button {
		position: relative;
		isolation: isolate;
		padding: 0.5rem 1.1rem;
		border: 0;
		border-radius: 99px;
		background: none;
		color: #5f5f5a;
		font: inherit;
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}
	.tabs button[aria-pressed='true'] {
		color: var(--fg-dark);
	}
	.pill {
		position: absolute;
		inset: 0;
		border-radius: 99px;
		background: var(--black);
	}
	.tab__label {
		position: relative;
		z-index: 1;
	}
	.panel__grid {
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, min(var(--cell), 10rem));
		gap: 0.5rem;
	}
	.slot {
		position: relative;
		aspect-ratio: 3 / 4;
		overflow: hidden;
		border-radius: 10px;
		background: var(--gray-light);
	}
	.slot img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0;
		transition: opacity 0.35s ease;
	}
	.slot img.is-on {
		opacity: 1;
	}

	@media (max-width: 860px) {
		/* Tidak ada ruang di sisi panel, jadi duduk di atas panel dengan punggung menempel ke tepi kanan layar. */
		.panel {
			margin-top: 4.5rem;
		}
		.buddy {
			/* Selisih lebar layar dan panel dibagi dua = jarak panel ke tepi layar. */
			right: calc((100vw - 100%) / -2);
			left: auto;
			bottom: calc(100% - 2px);
			width: 4.4rem;
		}
	}

	@media (min-width: 861px) {
		.final {
			grid-template-columns: minmax(0, 28rem) auto;
			align-items: center;
			justify-content: space-between;
			max-width: 76rem;
		}
		.panel {
			--cell: min(15vw, calc((100svh - 13rem) * 0.375), 15.5rem);
			padding: 1rem;
		}
		.panel__grid {
			grid-template-columns: repeat(3, var(--cell));
			gap: 0.75rem;
		}
	}

	/* Versi bertahap: panggung menempel di layar dan digerakkan scroll. */
	@media (min-width: 861px) and (min-height: 560px) and (prefers-reduced-motion: no-preference) and (scripting: enabled) {
		.about {
			height: 680vh;
		}
		.stage {
			position: sticky;
			top: 0;
			height: 100vh;
			height: 100svh;
			padding: 0;
			overflow: hidden;
		}
		.deck {
			--card-w: min(13vw, 24vh, 210px);
			position: absolute;
			inset: 0;
			z-index: 2;
			height: auto;
			pointer-events: none;
		}
		.intro {
			position: absolute;
			left: 0;
			right: 0;
			top: calc(max(30svh, min(13vw, 24vh, 210px) * 0.67 + 84px) + min(13vw, 24vh, 210px) * 0.67 + 8vh);
			max-width: min(52rem, 100% - 14rem);
			margin: 0 auto;
		}
		.intro__bubble--left {
			left: -4rem;
		}
		.intro__bubble--right {
			right: -3rem;
		}
		.note {
			display: block;
			position: absolute;
			left: 7vw;
			bottom: 11vh;
			width: 17rem;
			padding: 1.25rem 1.35rem;
			border-radius: 16px;
			background: #f8f8f6;
			box-shadow: 0 14px 36px rgba(10, 10, 10, 0.12);
			visibility: hidden;
		}
		.note .bubble {
			top: -0.9rem;
			right: -0.8rem;
		}
		.perch {
			position: absolute;
			left: 1.6rem;
			bottom: calc(100% - 3px);
			width: 7.6rem;
			cursor: pointer;
		}
		.perch__pose {
			position: relative;
			display: block;
		}
		.perch__body {
			display: block;
			width: 100%;
			height: auto;
			user-select: none;
		}
		.perch__ticks {
			position: absolute;
			left: 75.15%;
			top: 23.38%;
			width: 10.08%;
			height: auto;
			pointer-events: none;
		}
		.note h3 {
			margin: 0;
			font-size: 1.35rem;
			line-height: 1.2;
			letter-spacing: -0.02em;
		}
		.note p {
			margin: 0.5rem 0 0;
			color: #5f5f5a;
			line-height: 1.5;
		}
		.final {
			position: absolute;
			inset: 4.5rem clamp(1.25rem, 5vw, 5rem) 1.25rem;
			margin: 0 auto;
		}
		.final__copy,
		.panel__chrome,
		.panel__grid,
		.buddy {
			visibility: hidden;
		}
	}
	@media (min-width: 861px) and (max-height: 720px) {
		.final__mark {
			display: none;
		}
		dl {
			margin-top: 1rem;
		}
		dl div {
			padding: 0.4rem 0;
		}
	}
</style>
