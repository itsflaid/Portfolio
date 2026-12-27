<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { gsap } from 'gsap';
	import { siSvelte, siTypescript } from 'simple-icons';

	import Blink from '$lib/components/Blink.svelte';
	import { scrollToTarget } from '$lib/scroll';
	import {
		ASK_ERRORS,
		ASK_LINKS,
		ASK_MAX_QUESTION,
		ASK_POKES,
		ASK_PRESETS,
		ASK_UI,
		type AskError,
		type AskLang,
		type AskLink,
		type AskPose,
		type AskPreset,
		type AskReply
	} from '$lib/data/ask';

	type Pose = 'idle' | 'think' | 'answer' | 'shrug';
	type Slot = { side: 'left' | 'right'; y: number; tilt: number };

	// Semua pose ditumpuk di kanvas yang sama dan ditukar lewat visibility, jadi tidak ada crossfade yang bikin garis dobel.
	// blink: pose yang matanya identik dengan ask-idle, jadi bisa ditempeli mata Blink yang ikut kursor.
	const POSES: { key: Pose; src: string; blink: boolean }[] = [
		{ key: 'idle', src: '/maskot/ask-idle.webp', blink: true },
		{ key: 'think', src: '/maskot/ask-think.webp', blink: false },
		{ key: 'answer', src: '/maskot/ask-answer.webp', blink: true },
		{ key: 'shrug', src: '/maskot/ask-shrug.webp', blink: false }
	];

	// x: jarak dari tengah dalam kelipatan lebar maskot. Yang far: false tetap tampil di HP.
	const GEMS = [
		{ x: -0.62, y: 22, size: 1, solid: false, far: false },
		{ x: -0.8, y: 54, size: 1.6, solid: false, far: false, icon: siTypescript.path },
		{ x: 0.6, y: 12, size: 0.65, solid: true, far: false },
		{ x: 0.74, y: 36, size: 2, solid: false, far: false, logo: true },
		{ x: 0.8, y: 68, size: 1.6, solid: false, far: false, icon: siSvelte.path },
		{ x: -0.52, y: 74, size: 0.5, solid: false, far: false }
	];

	// Posisi bubble jawaban bergilir; pertanyaan selalu di sisi seberang dan sedikit lebih rendah.
	const SLOTS: Slot[] = [
		{ side: 'right', y: 4, tilt: 1.5 },
		{ side: 'left', y: 12, tilt: -1.5 },
		{ side: 'right', y: 16, tilt: -1 },
		{ side: 'left', y: 2, tilt: 1 }
	];

	const THINK_MS = 850;
	const GREETING_HOLD_MS = 7000;
	const HOLD_MS = 10000;
	// Jawaban AI panjangnya bervariasi, jadi waktu tampilnya ikut jumlah karakter.
	const HOLD_PER_CHAR_MS = 25;
	const REQUEST_TIMEOUT_MS = 15000;
	const HISTORY_TURNS = 3;
	const TYPE_TICK_MS = 22;
	const POKE_HOLD_MS = 3800;
	const POKE_RESET_MS = 8000;
	const POKE_HOP_FROM = 3;

	let lang = $state<AskLang>('en');
	let pose = $state<Pose>('idle');
	let activeId = $state<string | null>(null);
	let slot = $state<Slot>(SLOTS[0]);
	let qText = $state('');
	let aFull = $state('');
	let aTyped = $state('');
	let announce = $state('');
	let links = $state<AskLink[]>([]);
	// Tombol baru bisa diklik setelah teks selesai diketik, supaya tidak muncul sebelum kalimatnya.
	let ready = $state(false);
	let flick = $state(0);
	let draft = $state('');
	let pending = $state(false);
	// Bahasa bubble bisa beda dari bahasa UI karena jawaban mengikuti bahasa pertanyaan.
	let bubbleLang = $state<AskLang>('en');
	let history: { q: string; a: string; sig: string }[] = [];
	let request: AbortController | undefined;

	const asker = $derived<Slot>({
		side: slot.side === 'right' ? 'left' : 'right',
		y: slot.y + 30,
		tilt: -slot.tilt
	});

	let sectionEl: HTMLElement;
	let sceneEl: HTMLElement;
	let qEl: HTMLElement;
	let aEl: HTMLElement;
	let pokeEl: HTMLElement;
	let hitEl: HTMLElement;

	let reduceMotion = false;
	let turn = 0;
	let greeted = false;
	let timers: ReturnType<typeof setTimeout>[] = [];
	let typer: ReturnType<typeof setInterval> | undefined;
	let pokes = 0;
	let pokeReset: ReturnType<typeof setTimeout>;
	let pokeTl: gsap.core.Timeline | undefined;

	function later(fn: () => void, ms: number) {
		timers.push(setTimeout(fn, ms));
	}

	function stop() {
		timers.forEach(clearTimeout);
		timers = [];
		clearInterval(typer);
		request?.abort();
		pending = false;
	}

	function show(el: HTMLElement) {
		if (reduceMotion) {
			gsap.set(el, { autoAlpha: 1 });
			return;
		}
		gsap.fromTo(
			el,
			{ autoAlpha: 0, scale: 0.82, y: 10 },
			{ autoAlpha: 1, scale: 1, y: 0, duration: 0.38, ease: 'back.out(2.4)', overwrite: true }
		);
	}

	function hide(el: HTMLElement) {
		gsap.to(el, {
			autoAlpha: 0,
			scale: reduceMotion ? 1 : 0.94,
			duration: reduceMotion ? 0 : 0.22,
			ease: 'power1.in',
			overwrite: true
		});
	}

	// Mengetik per potongan supaya jawaban panjang tetap selesai dalam ~1,3 detik; mengembalikan lama totalnya.
	function typeInto(full: string) {
		let i = 0;
		const step = Math.max(1, Math.ceil(full.length / 60));
		typer = setInterval(() => {
			i = Math.min(full.length, i + step);
			aTyped = full.slice(0, i);
			if (i >= full.length) clearInterval(typer);
		}, TYPE_TICK_MS);
		return Math.ceil(full.length / step) * TYPE_TICK_MS;
	}

	function rest() {
		hide(qEl);
		hide(aEl);
		pose = 'idle';
		activeId = null;
	}

	async function answer(text: string, face: AskPose, nextLinks: AskLink[], holdMs: number) {
		pose = face;
		aFull = text;
		aTyped = reduceMotion ? aFull : '';
		links = nextLinks;
		ready = reduceMotion;
		announce = aFull;
		await tick();
		show(aEl);
		const typingMs = reduceMotion ? 0 : typeInto(aFull);
		later(() => (ready = true), typingMs);
		later(rest, typingMs + holdMs);
	}

	async function openTurn(id: string, question: string) {
		stop();
		turn += 1;
		slot = SLOTS[turn % SLOTS.length];
		activeId = id;
		pose = 'think';
		qText = question;
		ready = false;
		hide(aEl);
		await tick();
		show(qEl);
	}

	async function ask(p: AskPreset) {
		bubbleLang = lang;
		await openTurn(p.id, p.q[lang]);
		later(() => answer(p.a[lang], p.pose, p.links ?? [], HOLD_MS), reduceMotion ? 200 : THINK_MS);
	}

	// AbortSignal.any/timeout belum ada di Safari lama, jadi batas waktunya dirangkai manual.
	async function fetchReply(question: string, turnSignal: AbortSignal): Promise<AskReply> {
		const controller = new AbortController();
		const abort = () => controller.abort();
		const timeout = setTimeout(abort, REQUEST_TIMEOUT_MS);
		turnSignal.addEventListener('abort', abort, { once: true });
		try {
			const res = await fetch('/api/ask', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ question, lang, history }),
				signal: controller.signal
			});
			return await res.json();
		} catch {
			return { error: 'unavailable' };
		} finally {
			clearTimeout(timeout);
		}
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		const question = draft.trim();
		if (!question || pending) return;

		// Tutup keyboard di layar sentuh supaya bubble jawaban terlihat.
		if (window.matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement)?.blur();

		bubbleLang = lang;
		await openTurn('typed', question);
		const controller = new AbortController();
		request = controller;
		pending = true;
		announce = ASK_UI.thinking[lang];

		const res = await fetchReply(question, controller.signal);
		// Pengunjung sudah memilih pertanyaan lain selagi menunggu.
		if (controller.signal.aborted) return;
		pending = false;

		if (!('answer' in res)) {
			const key: AskError = res.error in ASK_ERRORS ? res.error : 'unavailable';
			const contact = key === 'day' || key === 'unavailable' ? [ASK_LINKS.contact] : [];
			answer(ASK_ERRORS[key][lang], 'shrug', contact, HOLD_MS);
			return;
		}

		draft = '';
		history = [...history, res.turn].slice(-HISTORY_TURNS);
		bubbleLang = res.lang;
		answer(
			res.answer,
			res.known ? 'answer' : 'shrug',
			res.links.map((id) => ASK_LINKS[id]),
			HOLD_MS + res.answer.length * HOLD_PER_CHAR_MS
		);
	}

	async function greet() {
		if (activeId) return;
		slot = SLOTS[0];
		links = [];
		bubbleLang = lang;
		aFull = ASK_UI.greeting[lang];
		aTyped = aFull;
		announce = aFull;
		await tick();
		show(aEl);
		later(() => hide(aEl), GREETING_HOLD_MS);
	}

	function wobble(dir: number, hop: boolean) {
		pokeTl?.kill();
		const tl = gsap.timeline();
		if (hop) {
			tl.to(pokeEl, { y: -8, duration: 0.14, ease: 'power2.out' });
		}
		tl.to(pokeEl, {
			y: 0,
			scaleY: hop ? 0.92 : 0.94,
			scaleX: hop ? 1.05 : 1.03,
			rotation: dir,
			duration: 0.1,
			ease: hop ? 'power2.in' : 'power2.out'
		}).to(pokeEl, { scaleX: 1, scaleY: 1, rotation: 0, duration: 0.75, ease: 'elastic.out(1, 0.35)' });
		pokeTl = tl;
	}

	async function poke(e: MouseEvent) {
		pokes += 1;
		clearTimeout(pokeReset);
		pokeReset = setTimeout(() => (pokes = 0), POKE_RESET_MS);

		const box = hitEl.getBoundingClientRect();
		// Klik dari keyboard tidak punya koordinat; arahnya digilir saja.
		const side = e.detail === 0 ? (pokes % 2 ? 1 : -1) : (e.clientX - (box.left + box.width / 2)) / (box.width / 2);
		const dir = (side >= 0 ? -1 : 1) * (1.5 + 1.5 * Math.min(1, Math.abs(side)));

		flick += 1;
		if (!reduceMotion) wobble(dir, pokes >= POKE_HOP_FROM);

		if (activeId) return;
		const lines = ASK_POKES;
		let n = Math.min(pokes, lines.length) - 1;
		if (pokes > lines.length) {
			n = 1 + Math.floor(Math.random() * (lines.length - 2));
			if (lines[n][lang] === aFull) n = n === lines.length - 2 ? 1 : n + 1;
		}

		stop();
		turn += 1;
		slot = SLOTS[turn % SLOTS.length];
		links = [];
		bubbleLang = lang;
		aFull = lines[n][lang];
		aTyped = reduceMotion ? aFull : '';
		announce = aFull;
		await tick();
		show(aEl);
		if (!reduceMotion) typeInto(aFull);
		later(() => hide(aEl), POKE_HOLD_MS + (reduceMotion ? 0 : 1300));
	}

	onMount(() => {
		reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const preferred = (navigator.languages?.[0] ?? navigator.language ?? 'en').toLowerCase();
		lang = preferred.startsWith('id') ? 'id' : 'en';

		// Masuk saat 30% terlihat, keluar saat benar-benar lepas dari layar, supaya intro mengulang tiap kembali ke section ini.
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.intersectionRatio >= 0.3) sectionEl.classList.add('is-in');
					else if (!e.isIntersecting) sectionEl.classList.remove('is-in');
				}
			},
			{ threshold: [0, 0.3] }
		);
		io.observe(sectionEl);

		// Fla menyapa sekali, begitu maskot dan area bubble-nya terlihat penuh. Yang diamati scene, bukan section,
		// karena section lebih tinggi dari layar di mobile dan tidak akan pernah terlihat penuh.
		const seen = new IntersectionObserver(
			(entries) => {
				if (greeted || !entries.some((e) => e.intersectionRatio >= 0.98)) return;
				greeted = true;
				seen.disconnect();
				later(greet, reduceMotion ? 0 : 1100);
			},
			{ threshold: [0.98] }
		);
		seen.observe(sceneEl);

		return () => {
			io.disconnect();
			seen.disconnect();
			stop();
			gsap.killTweensOf([qEl, aEl]);
		};
	});

	function go(e: MouseEvent, to: string) {
		if (!to.startsWith('#')) return;
		e.preventDefault();
		scrollToTarget(to);
	}
</script>

<section class="ask" id="ask" lang={lang} aria-labelledby="ask-title" bind:this={sectionEl}>
	<div class="ask__inner">
		<div class="ask__scene" class:is-thinking={pose === 'think'} bind:this={sceneEl}>
			<div class="ask__talk">
				<p
					class="ask__bubble ask__bubble--you"
					aria-hidden="true"
					class:is-left={asker.side === 'left'}
					class:is-right={asker.side === 'right'}
					style="--y:{asker.y}%;--tilt:{asker.tilt}deg"
					bind:this={qEl}
				>
					{qText}
				</p>
				<div
					class="ask__bubble ask__bubble--mascot"
					class:is-left={slot.side === 'left'}
					class:is-right={slot.side === 'right'}
					style="--y:{slot.y}%;--tilt:{slot.tilt}deg"
					lang={bubbleLang}
					bind:this={aEl}
				>
					<span class="ask__ghost" aria-hidden="true">{aFull}</span>
					<span class="ask__typed" aria-hidden="true">{aTyped}</span>
					{#if links.length}
						<div class="ask__actions" class:is-ready={ready} aria-hidden={!ready}>
							{#each links as l (l.to)}
								<a class="ask__link" href={l.to} tabindex={ready ? 0 : -1} onclick={(e) => go(e, l.to)}>
									{l.label[bubbleLang]}
									<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<path d="M5 12h14" />
										<path d="m13 6 6 6-6 6" />
									</svg>
								</a>
							{/each}
						</div>
					{/if}
				</div>
			</div>

			<div class="ask__stage">
				<span class="ask__num" aria-hidden="true">ASK</span>
				<div class="ask__floor ask__fade" style="--i:0" aria-hidden="true"></div>
				<div class="ask__shadow ask__fade" style="--i:0" aria-hidden="true"></div>
				{#each GEMS as g, i (i)}
					<span
						class="ask__gem ask__fade"
						class:is-solid={g.solid}
						class:is-far={g.far}
						style="--i:{i * 0.5};--x:{g.x};--y:{g.y}%;--s:{g.size};--n:{i}"
						aria-hidden="true"
					>
						<span class="ask__float">
							{#if g.logo}
								<img class="ask__logo" src="/logo/logo-mark.png" alt="" width="239" height="279" draggable="false" />
							{:else if g.icon}
								<svg class="ask__icon" viewBox="0 0 24 24" fill="currentColor"><path d={g.icon} /></svg>
							{:else}
								<span class="ask__diamond"></span>
							{/if}
						</span>
					</span>
				{/each}
				<div class="ask__rise">
					<div class="ask__breath" aria-hidden="true">
						<div class="ask__poke" bind:this={pokeEl}>
							{#each POSES as p (p.key)}
								<div class="ask__pose" class:is-on={pose === p.key}>
									<img src={p.src} alt="" width="760" height="820" draggable="false" />
									{#if p.blink}<Blink pose="ask" nudge={flick} />{/if}
								</div>
							{/each}
						</div>
					</div>
					<button class="ask__hit" type="button" aria-label={ASK_UI.poke[lang]} onclick={poke} bind:this={hitEl}></button>
				</div>
			</div>
		</div>

		<h2 class="ask__title ask__fade" id="ask-title" style="--i:0">{ASK_UI.title[lang]}</h2>

		<div class="ask__chips ask__fade" style="--i:1" role="group" aria-label={ASK_UI.chips[lang]}>
			{#each ASK_PRESETS as p (p.id)}
				<button
					type="button"
					class="ask__chip"
					class:is-active={activeId === p.id}
					aria-pressed={activeId === p.id}
					onclick={() => ask(p)}
				>
					{p.q[lang]}
				</button>
			{/each}
		</div>

		<form class="ask__form ask__fade" style="--i:2" onsubmit={submit}>
			<input
				class="ask__input"
				type="text"
				name="question"
				autocomplete="off"
				enterkeyhint="send"
				maxlength={ASK_MAX_QUESTION}
				bind:value={draft}
				placeholder={ASK_UI.placeholder[lang]}
				aria-label={ASK_UI.placeholder[lang]}
			/>
			<button class="ask__send" type="submit" disabled={pending} aria-label={ASK_UI.send[lang]}>
				<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M12 19V5" />
					<path d="m5 12 7-7 7 7" />
				</svg>
			</button>
		</form>

		<p class="ask__sr" aria-live="polite">{announce}</p>
	</div>
</section>

<style>
	.ask {
		position: relative;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		min-height: 100svh;
		--gutter: clamp(1.25rem, 5vw, 4rem);
		padding: clamp(5rem, 11vh, 8rem) var(--gutter) clamp(4rem, 9vh, 7rem);
		background: var(--white);
		color: var(--black);
		overflow: hidden;
	}
	.ask__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		max-width: 70rem;
		text-align: center;
	}

	.ask__scene {
		--size: clamp(13rem, min(38vw, 40svh), 24rem);
		/* Lebar gambar maskot: 760 / 820 dari tingginya. */
		--w: calc(var(--size) * 0.927);
		position: relative;
		width: 100%;
	}
	.ask__stage {
		position: relative;
		width: 100%;
		--floor: 8px;
		height: calc(var(--size) + var(--floor));
		overflow: hidden;
	}
	.ask__floor {
		position: absolute;
		left: 50%;
		bottom: var(--floor);
		translate: -50% 0;
		width: min(100%, calc(var(--w) * 2.2));
		height: 1.5px;
		background: linear-gradient(to right, transparent, var(--black) 30%, var(--black) 70%, transparent);
	}
	.ask__shadow {
		position: absolute;
		left: 50%;
		bottom: 0;
		translate: -50% 0;
		width: calc(var(--w) * 0.72);
		height: calc(var(--floor) * 2);
		border-radius: 50%;
		background: rgb(0 0 0 / 0.16);
	}
	.ask__gem {
		position: absolute;
		left: clamp(0.9rem, 50% + var(--w) * var(--x), 100% - 0.9rem);
		top: var(--y);
		width: calc(var(--size) * 0.055 * var(--s));
		aspect-ratio: 1;
		margin-left: calc(var(--size) * -0.028 * var(--s));
	}
	.ask__float,
	.ask__diamond {
		display: block;
		width: 100%;
		height: 100%;
	}
	.ask__float:has(.ask__diamond) {
		scale: 0.8 1.12;
	}
	.ask__icon {
		display: block;
		width: 100%;
		height: 100%;
		rotate: -8deg;
	}
	.ask__logo {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
		rotate: 8deg;
		user-select: none;
	}
	.ask__diamond {
		box-sizing: border-box;
		border: 2px solid var(--black);
		rotate: 45deg;
	}
	.is-solid .ask__diamond {
		background: var(--black);
	}
	.ask__num {
		position: absolute;
		left: 50%;
		bottom: var(--floor);
		/* Letter-spacing negatif ikut terhitung setelah huruf terakhir, jadi glyph tampak ~0.027em lebih ke kanan dari pusat (diukur). */
		translate: calc(-50% - 0.027em) 0;
		font-family: var(--ff-body);
		font-weight: 800;
		font-size: min(calc(var(--size) * 1.22), 44vw);
		line-height: 0.74;
		letter-spacing: -0.06em;
		color: #d5d5d0;
		white-space: nowrap;
		user-select: none;
	}
	.ask__rise {
		position: absolute;
		left: 50%;
		bottom: var(--floor);
		/* Pusat massa sprite di ~44% lebarnya (ekor menjulur ke kanan); digeser 3% agar kepala dan badan terasa di tengah. */
		translate: -47% 0;
		height: var(--size);
		aspect-ratio: 760 / 820;
	}
	.ask__breath {
		position: absolute;
		inset: 0;
		transform-origin: 50% 100%;
	}
	.ask__poke {
		position: absolute;
		inset: 0;
		transform-origin: 50% 100%;
	}
	/* Area colek kira-kira seluas badan dan kepala; ruang kosong di sekitar ekor tidak ikut. */
	.ask__hit {
		position: absolute;
		left: 4%;
		top: 10%;
		width: 74%;
		height: 90%;
		padding: 0;
		border: 0;
		border-radius: 42% 42% 8% 8%;
		background: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.ask__hit:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	.ask__pose {
		position: absolute;
		inset: 0;
		visibility: hidden;
	}
	.ask__pose.is-on {
		visibility: visible;
	}
	.ask__pose img {
		display: block;
		width: 100%;
		height: 100%;
		user-select: none;
	}

	.ask__talk {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.ask__bubble {
		position: absolute;
		top: var(--y);
		z-index: 2;
		margin: 0;
		width: max-content;
		--px: 1rem;
		--py: 0.65rem;
		max-width: min(19rem, calc(50% - var(--w) * 0.47 - 0.5rem));
		padding: var(--py) var(--px);
		border-radius: 1.1rem;
		font-family: var(--ff-body);
		font-size: 0.92rem;
		font-weight: 600;
		line-height: 1.35;
		text-align: left;
		rotate: var(--tilt);
		visibility: hidden;
		opacity: 0;
	}
	.ask__bubble.is-right {
		left: calc(50% + var(--w) * 0.47 + 0.5rem);
		transform-origin: 0 1.1rem;
	}
	.ask__bubble.is-left {
		right: calc(50% + var(--w) * 0.47 + 0.5rem);
		transform-origin: 100% 1.1rem;
	}
	.ask__bubble--mascot {
		background: var(--black);
		color: var(--fg-dark);
	}
	.ask__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.6rem;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.25s ease;
	}
	.ask__actions.is-ready {
		opacity: 1;
	}
	.ask__link {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.32rem 0.75rem;
		border-radius: 99px;
		background: var(--fg-dark);
		color: var(--black);
		font-size: 0.8rem;
		font-weight: 700;
		line-height: 1.2;
		text-decoration: none;
		transition: background-color 0.2s;
	}
	.ask__actions.is-ready .ask__link {
		pointer-events: auto;
	}
	.ask__link:hover {
		background: #fff;
	}
	.ask__link:focus-visible {
		outline: 2px solid var(--fg-dark);
		outline-offset: 2px;
	}
	.ask__bubble--mascot::after {
		content: '';
		position: absolute;
		top: 0.95rem;
		width: 10px;
		height: 10px;
		background: inherit;
		rotate: 45deg;
	}
	.ask__bubble--mascot.is-right::after {
		left: -4px;
	}
	.ask__bubble--mascot.is-left::after {
		right: -4px;
	}
	.ask__bubble--you {
		--px: 0.9rem;
		--py: 0.5rem;
		border: 1.5px solid var(--black);
		background: #f6f6f4;
		color: var(--black);
		font-size: 0.82rem;
	}
	/* Teks penuh ikut menempati ruang (tersembunyi) supaya bubble tidak membesar saat diketik. */
	.ask__ghost {
		display: block;
		visibility: hidden;
	}
	.ask__typed {
		position: absolute;
		inset: var(--py) var(--px) auto;
		display: block;
	}

	.ask__title {
		margin: clamp(1.25rem, 3.5svh, 2.25rem) 0 0;
		padding: 0 0.5rem;
		font-family: var(--ff-body);
		font-weight: 500;
		font-size: clamp(2rem, min(4.8vw, 7svh), 3.6rem);
		line-height: 1.04;
		letter-spacing: -0.035em;
	}
	.ask__chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
		max-width: 46rem;
		margin-top: 1.5rem;
	}
	.ask__chip {
		padding: 0.62rem 1.05rem;
		border: 1.5px solid var(--black);
		border-radius: 99px;
		background: transparent;
		color: var(--black);
		font-family: var(--ff-body);
		font-size: 0.9rem;
		font-weight: 600;
		line-height: 1.2;
		cursor: pointer;
		transition:
			background-color 0.2s,
			color 0.2s,
			translate 0.2s;
	}
	.ask__chip:hover,
	.ask__chip.is-active {
		background: var(--black);
		color: var(--fg-dark);
	}
	.ask__chip:hover {
		translate: 0 -2px;
	}
	.ask__chip:focus-visible,
	.ask__send:focus-visible {
		outline: 2px solid var(--black);
		outline-offset: 3px;
	}

	.ask__form {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: min(100%, 34rem);
		margin-top: 1.4rem;
		padding: 0.35rem 0.35rem 0.35rem 1.2rem;
		border: 1.5px solid var(--black);
		border-radius: 99px;
		background: #f6f6f4;
		transition: box-shadow 0.2s;
	}
	.ask__form:focus-within {
		box-shadow: 0 0 0 3px rgba(10, 10, 10, 0.12);
	}
	.ask__input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: transparent;
		color: var(--black);
		font-family: var(--ff-body);
		/* 16px supaya iOS tidak zoom saat input difokuskan. */
		font-size: 1rem;
		outline: none;
	}
	.ask__input::placeholder {
		color: var(--fg-dim);
	}
	.ask__send {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.6rem;
		height: 2.6rem;
		border: 0;
		border-radius: 50%;
		background: var(--black);
		color: var(--fg-dark);
		cursor: pointer;
		transition: scale 0.2s;
	}
	.ask__send:hover:enabled {
		scale: 1.06;
	}
	.ask__send:disabled {
		opacity: 0.45;
		cursor: progress;
	}

	.ask__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (max-width: 640px) {
		.ask__gem.is-far {
			display: none;
		}
	}

	/* Mobile: seluruh section harus muat satu layar (100svh) supaya mengetik tidak perlu scroll dulu.
	   Anggaran tinggi non-maskot ≈ 26rem (padding, zona bubble, judul, chip, input); sisanya jadi ukuran maskot. */
	@media (max-width: 640px) {
		.ask {
			padding: 4.6rem var(--gutter) 1rem;
		}
		.ask__scene {
			--size: clamp(9.5rem, min(62vw, calc(100svh - 27rem)), 17rem);
		}
		/* Tidak ada ruang di samping maskot: bubble ditumpuk di atasnya. Tinggi dipatok; yang lebih tinggi meluap ke atas (flex-end) sehingga elemen di bawah tidak bergeser. */
		.ask__talk {
			position: relative;
			inset: auto;
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			gap: 0.3rem;
			height: 11rem;
			margin-bottom: 0.25rem;
		}
		.ask__bubble {
			--px: 0.85rem;
			--py: 0.55rem;
			position: relative;
			top: auto;
			max-width: min(21rem, 100%);
			font-size: 0.8rem;
		}
		.ask__bubble--you {
			--px: 0.75rem;
			--py: 0.3rem;
			max-width: 80%;
			font-size: 0.74rem;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		.ask__bubble.is-left,
		.ask__bubble.is-right {
			left: auto;
			right: auto;
		}
		.ask__bubble.is-left {
			align-self: flex-start;
		}
		.ask__bubble.is-right {
			align-self: flex-end;
		}
		.ask__bubble--mascot.is-left::after,
		.ask__bubble--mascot.is-right::after {
			top: auto;
			right: auto;
			bottom: -4px;
			left: 1.6rem;
		}
		.ask__link {
			padding: 0.26rem 0.65rem;
			font-size: 0.74rem;
		}
		.ask__actions {
			margin-top: 0.45rem;
		}

		.ask__title {
			margin-top: 0.55rem;
			padding: 0;
			font-size: 1.45rem;
		}
		/* Satu baris yang bisa digeser: enam chip bertumpuk makan >150px tinggi. Ujung kanan memudar sebagai petunjuk ada lagi. */
		.ask__chips {
			flex-wrap: nowrap;
			justify-content: flex-start;
			align-self: stretch;
			max-width: none;
			margin: 0.7rem calc(var(--gutter) * -1) 0;
			padding: 3px var(--gutter);
			overflow-x: auto;
			scroll-snap-type: x proximity;
			scroll-padding-inline: var(--gutter);
			scrollbar-width: none;
			-webkit-mask-image: linear-gradient(to right, #000 calc(100% - 2.75rem), transparent);
			mask-image: linear-gradient(to right, #000 calc(100% - 2.75rem), transparent);
		}
		.ask__chips::-webkit-scrollbar {
			display: none;
		}
		.ask__chip {
			flex: none;
			scroll-snap-align: start;
			white-space: nowrap;
			padding: 0.5rem 0.95rem;
			font-size: 0.85rem;
		}
		.ask__form {
			margin-top: 0.7rem;
			padding: 0.25rem 0.25rem 0.25rem 1rem;
		}
		.ask__send {
			width: 2.4rem;
			height: 2.4rem;
		}
	}

	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		.ask__breath {
			animation: ask-breathe 3.4s ease-in-out infinite;
		}
		@keyframes ask-breathe {
			50% {
				transform: scaleY(1.016);
			}
		}

		.ask__float {
			animation: ask-float 4.2s ease-in-out calc(var(--n) * -0.9s) infinite paused;
		}
		@keyframes ask-float {
			50% {
				translate: 0 -9px;
			}
		}
		.ask__shadow {
			animation: ask-shade 3.4s ease-in-out infinite paused;
		}
		@keyframes ask-shade {
			50% {
				scale: 0.94 1;
			}
		}
		:global(.ask.is-in) .ask__float,
		:global(.ask.is-in) .ask__shadow {
			animation-play-state: running;
		}
		.is-thinking .ask__diamond {
			animation: ask-spin 0.85s cubic-bezier(0.65, 0, 0.35, 1) infinite;
		}
		@keyframes ask-spin {
			to {
				rotate: 405deg;
			}
		}

		/* Disembunyikan sebelum hydrate; .is-in dipasang IntersectionObserver dan dilepas lagi saat section keluar layar. */
		.ask__num {
			opacity: 0;
			transform: translateY(40px) scale(0.94);
			transition:
				opacity 0.8s ease,
				transform 1s cubic-bezier(0.22, 1, 0.36, 1);
		}
		.ask__rise {
			opacity: 0;
			transform: translateY(38%);
			transition:
				opacity 0.4s ease 0.25s,
				transform 0.9s cubic-bezier(0.34, 1.4, 0.64, 1) 0.25s;
		}
		.ask__fade {
			opacity: 0;
			transform: translateY(14px);
			transition:
				opacity 0.6s ease calc(var(--i) * 0.09s + 0.55s),
				transform 0.7s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--i) * 0.09s + 0.55s);
		}
		:global(.ask.is-in) .ask__num,
		:global(.ask.is-in) .ask__rise,
		:global(.ask.is-in) .ask__fade {
			opacity: 1;
			transform: none;
		}
	}
</style>
