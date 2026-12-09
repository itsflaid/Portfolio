<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { renderScramble } from '$lib/scramble';
	import { refreshWhenIdle } from '$lib/scroll';
	import { SITE } from '$lib/data/site';
	import { bubbleLoop } from '$lib/bubbleLoop';

	// Celetukan saat tidak dicolek; bergantian otomatis.
	const HANG_LINES = ['gg kan', 'Mutualan yuk', 'Kasih star ya'];
	// Celetukan saat dicolek, urut per colekan. Colekan ke-POKE_SNAP memutus talinya.
	const POKE_LINES = ['jangan digoyangin', 'jangan', 'JANGAN!!!'];
	const POKE_SNAP = POKE_LINES.length + 1;
	// Jarak maksimum antar colekan. Lewat dari ini, hitungan colekan dan teks diulang dari awal.
	const POKE_WINDOW = 3;
	// Amplitudo ayun (derajat): dasar saat diam, dan sentakan per colekan.
	const SWING_BASE = 4;
	const SWING_KICK = [12, 20, 30];
	const SWING_PERIOD = 4.4;
	// Gambar dipotong tepat di atas tangan (260 dari 1536 px) tempat tali CSS menggantikannya saat putus.
	const ROPE_CUT = '16.9%';
	// Versi mobile: ayunan lebih kecil karena badan berporos di sambungan palang dengan dinding.
	const WALL_BASE = 1.4;
	const WALL_KICK = [4, 7, 11];
	const WALL_PERIOD = 3.6;

	type Day = { count: number; date: string };
	type Stats = {
		total: number;
		currentStreak: number;
		longestStreak: number;
		activeDays: number;
		commits: number;
		repos: number;
		stars: number;
		followers: number;
	};
	type MonthBucket = { label: string; sortKey: string; count: number; pct: number };

	const year = new Date().getFullYear();

	const MONTH_ID = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];

	let weeks: Day[][] = [];
	let stats: Stats = {
		total: 0,
		currentStreak: 0,
		longestStreak: 0,
		activeDays: 0,
		commits: 0,
		repos: 0,
		stars: 0,
		followers: 0
	};
	let monthly: MonthBucket[] = [];
	let loading = true;
	let loadError = false;

	let trailingWeeks: Day[][] = [];
	let byYear: Record<string, Day[][]> = {};
	let years: number[] = [];
	let yearFilter: 'trailing' | number = 'trailing';
	let selectValue = 'trailing';

	let sectionEl: HTMLElement;
	let markEl: HTMLElement;
	let line1El: HTMLElement;
	let line2El: HTMLElement;
	let cursorEl: HTMLElement;
	let statsEl: HTMLElement;
	let metaEl: HTMLElement;
	let yearsEl: HTMLElement;
	let heatmapEl: HTMLElement;
	let legendEl: HTMLElement;
	let monthlyEl: HTMLElement;
	let insightEl: HTMLElement;
	let hangEl: HTMLElement;
	let swingEl: HTMLElement;
	let stageEl: HTMLElement;
	let wallEl: HTMLElement;
	let wallSwingEl: HTMLElement;
	let wallBodyEl: HTMLElement;
	let wallBitsEl: HTMLElement;
	let wallBubbleEl: HTMLElement;
	let wallPokeEl: HTMLElement;
	let ripEl: HTMLElement;
	let ropeEl: HTMLElement;
	let bitsEl: HTMLElement;
	let hangImgEl: HTMLElement;
	let hangBubbleEl: HTMLElement;
	let hangPokeBubbleEl: HTMLElement;
	let rightEl: HTMLElement;
	let totalNumEl: HTMLElement;
	let streakNumEl: HTMLElement;
	let commitsNumEl: HTMLElement;
	let reposNumEl: HTMLElement;
	let starsNumEl: HTMLElement;
	let followersNumEl: HTMLElement;

	const dots = [0, 1, 2, 3, 4, 5, 6, 7, 8];

	function levelFor(count: number) {
		if (count === 0) return 0;
		if (count <= 2) return 1;
		if (count <= 5) return 2;
		if (count <= 9) return 3;
		return 4;
	}

	function opacityFor(level: number) {
		return [0.06, 0.3, 0.55, 0.8, 1][level];
	}

	function formatDate(dateStr: string) {
		const d = new Date(`${dateStr}T00:00:00`);
		return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
	}

	function insightText() {
		return `${stats.activeDays} HARI AKTIF · ${stats.longestStreak} HARI TERPANJANG`;
	}

	function formatCompact(n: number) {
		return new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
	}

	function computeMonthly(weeksData: Day[][]): MonthBucket[] {
		const buckets = new Map<string, MonthBucket>();
		for (const day of weeksData.flat()) {
			const d = new Date(`${day.date}T00:00:00`);
			const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
			const existing = buckets.get(key);
			if (existing) {
				existing.count += day.count;
			} else {
				buckets.set(key, { label: MONTH_ID[d.getMonth()], sortKey: key, count: day.count, pct: 0 });
			}
		}
		const sorted = [...buckets.values()].sort((a, b) => a.sortKey.localeCompare(b.sortKey));
		const max = Math.max(1, ...sorted.map((m) => m.count));
		return sorted.map((m) => ({ ...m, pct: Math.max(4, Math.round((m.count / max) * 100)) }));
	}

	async function applyYear(value: 'trailing' | number) {
		yearFilter = value;
		selectValue = value === 'trailing' ? 'trailing' : String(value);
		weeks = value === 'trailing' ? trailingWeeks : (byYear[String(value)] ?? []);
		monthly = computeMonthly(weeks);
		await tick();
		const cells = gsap.utils.toArray<HTMLElement>(heatmapEl.querySelectorAll('.heatmap__cell'));
		gsap.set(cells, { opacity: (i, t) => parseFloat((t as HTMLElement).dataset.opacity ?? '0.06') });
		lockMonthlyWidth();
	}

	function lockMonthlyWidth() {
		const container = monthlyEl.parentElement?.clientWidth ?? 0;
		const target = Math.min(heatmapEl.offsetWidth, container);
		monthlyEl.style.width = `${target}px`;
		monthlyEl.style.maxWidth = '100%';
	}

	// Maskot menggantung dari tepi atas stage: berayun, gelembung bergantian, bisa dicolek.
	// Colekan ke-4 memutus tali dan maskotnya jatuh; tidak muncul lagi sampai halaman dimuat ulang.
	// Jalan hanya saat section terlihat lewat IntersectionObserver, supaya tidak menambah ScrollTrigger.
	onMount(() => {
		// Di layar sempit tidak ada tepi atas yang jelas untuk menambatkan tali; dipakai versi palang di bawah.
		if (window.matchMedia('(max-width: 860px)').matches) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			hangBubbleEl.textContent = HANG_LINES[0];
			gsap.set([hangEl, hangBubbleEl], { autoAlpha: 1 });
			hangImgEl.style.pointerEvents = 'none';
			return;
		}

		// Poros ayun = ujung atas tali (42.7% lebar gambar).
		gsap.set(swingEl, { transformOrigin: '42.7% 0%' });
		const swing = { amp: SWING_BASE, t: 0 };
		const setRotation = gsap.quickSetter(swingEl, 'rotation', 'deg') as (v: number) => void;
		const sway = (_time: number, deltaMs: number) => {
			swing.t += deltaMs / 1000;
			setRotation(-swing.amp * Math.cos((swing.t * Math.PI * 2) / SWING_PERIOD));
		};
		const startSway = () => {
			gsap.ticker.remove(sway);
			gsap.ticker.add(sway);
		};
		const stopSway = () => gsap.ticker.remove(sway);

		const talk = bubbleLoop(hangBubbleEl, { lines: HANG_LINES });
		let drop: gsap.core.Tween | null = null;
		let kick: gsap.core.Timeline | null = null;
		let reset: gsap.core.Tween | null = null;
		let pokes = 0;
		let gone = false;

		// Tanpa colekan selama POKE_WINDOW: hitungan dan teks colekan diulang, celetukan biasa lanjut.
		const settle = () => {
			pokes = 0;
			gsap.to(hangPokeBubbleEl, { autoAlpha: 0, duration: 0.25 });
			talk.restart();
		};

		const burst = () => {
			const bits = gsap.utils.toArray<HTMLElement>(bitsEl.children);
			bits.forEach((el, i) => {
				const a = (i / bits.length) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3);
				const r = gsap.utils.random(28, 70);
				gsap.fromTo(
					el,
					{ x: 0, y: 0, opacity: 1, scale: 1, rotation: 0 },
					{
						x: Math.cos(a) * r,
						y: Math.sin(a) * r - 12,
						rotation: gsap.utils.random(-180, 180),
						scale: gsap.utils.random(0.5, 1.2),
						opacity: 0,
						duration: gsap.utils.random(0.4, 0.7),
						ease: 'power2.out'
					}
				);
			});
		};

		const snap = () => {
			gone = true;
			io.disconnect();
			talk.kill();
			kick?.kill();
			reset?.kill();
			gsap.set([hangBubbleEl, hangPokeBubbleEl], { autoAlpha: 0 });
			stopSway();
			hangImgEl.style.pointerEvents = 'none';

			// Sudut saat putus: badan jatuh lurus ke bawah layar, tali sisa digantung lurus lagi.
			const deg = Number(gsap.getProperty(swingEl, 'rotation'));
			const rad = (deg * Math.PI) / 180;
			const fall = window.innerHeight * 1.3;
			const side = gsap.utils.random(-50, 50);

			// Tempat jatuh: dasar layar tepat di bawah tali. Dihitung dalam koordinat stage supaya ikut tergulung bersama halaman.
			const stageBox = stageEl.getBoundingClientRect();
			const ropeBox = ropeEl.getBoundingClientRect();
			const ripX = gsap.utils.clamp(56, stageBox.width - 56, ropeBox.left + ropeBox.width / 2 - stageBox.left);
			// Jangan melewati dasar stage (overflow hidden), kalau stage lebih pendek dari layar nisannya terpotong.
			const ripY = Math.min(window.innerHeight - stageBox.top - 28, stageBox.height - 12);

			// Nisan sejenak: muncul 3 detik, lalu naik sambil memudar dan mengabur.
			const showRip = () => {
				gsap.set(ripEl, { left: ripX, top: ripY, xPercent: -50, yPercent: -100 });
				gsap
					.timeline()
					.fromTo(
						ripEl,
						{ autoAlpha: 0, y: 14, scale: 0.6 },
						{ autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(2.4)' }
					)
					.to(
						ripEl,
						{ y: -80, scale: 1.12, autoAlpha: 0, filter: 'blur(6px)', duration: 1.2, ease: 'power2.in' },
						'+=2.65'
					);
			};

			// Potong bagian tali di gambar, ganti dengan tali CSS yang lalu mengerut ke atas.
			gsap.set(hangImgEl, { clipPath: `inset(${ROPE_CUT} 0% 0% 0%)`, transformOrigin: '50% 50%' });
			gsap.set(ropeEl, { autoAlpha: 1, transformOrigin: '50% 0%' });
			burst();

			gsap
				.timeline({
					onComplete: () => {
						gsap.set(hangImgEl, { autoAlpha: 0 });
						showRip();
					}
				})
				.to(ropeEl, { scaleY: 0.18, duration: 0.16, ease: 'power4.out' }, 0)
				.to(
					ropeEl,
					{
						keyframes: { rotation: [-deg + 16, -deg - 11, -deg + 6, -deg - 3, -deg], easeEach: 'sine.inOut' },
						duration: 1
					},
					0
				)
				.to(
					hangImgEl,
					{ rotation: (side < 0 ? -1 : 1) * gsap.utils.random(25, 45), duration: 0.9, ease: 'power1.in' },
					0
				)
				.to(
					hangImgEl,
					{
						x: fall * Math.sin(rad) + side,
						y: fall * Math.cos(rad),
						duration: 0.95,
						ease: 'power2.in'
					},
					0.05
				);
		};

		const onPoke = () => {
			if (gone) return;
			reset?.kill();
			pokes += 1;
			if (pokes >= POKE_SNAP) {
				snap();
				return;
			}
			talk.pause(0);
			gsap.set(hangBubbleEl, { autoAlpha: 0 });
			hangPokeBubbleEl.textContent = POKE_LINES[pokes - 1];
			gsap.fromTo(
				hangPokeBubbleEl,
				{ autoAlpha: 0, y: 8, scale: 0.8 },
				{ autoAlpha: 1, y: 0, scale: 1, duration: 0.25, ease: 'back.out(3)', overwrite: true }
			);
			kick?.kill();
			kick = gsap
				.timeline()
				.to(swing, { amp: SWING_KICK[pokes - 1], duration: 0.3, ease: 'power2.out' })
				.to(swing, { amp: SWING_BASE, duration: 3, ease: 'power2.inOut' });
			reset = gsap.delayedCall(POKE_WINDOW, settle);
		};
		hangImgEl.addEventListener('click', onPoke);

		const show = () => {
			if (gone) return;
			drop?.kill();
			drop = gsap.fromTo(
				hangEl,
				{ autoAlpha: 0, yPercent: -100 },
				{ autoAlpha: 1, yPercent: 0, duration: 0.7, ease: 'back.out(1.6)' }
			);
			startSway();
			talk.restart();
		};
		const hide = () => {
			if (gone) return;
			drop?.kill();
			kick?.kill();
			reset?.kill();
			pokes = 0;
			swing.amp = SWING_BASE;
			stopSway();
			talk.pause(0);
			gsap.set([hangEl, hangBubbleEl, hangPokeBubbleEl], { autoAlpha: 0 });
		};

		const io = new IntersectionObserver(
			([entry]) => (entry.isIntersecting ? show() : hide()),
			{ threshold: 0.4 }
		);
		io.observe(sectionEl);

		return () => {
			io.disconnect();
			hangImgEl.removeEventListener('click', onPoke);
			stopSway();
			drop?.kill();
			kick?.kill();
			reset?.kill();
			talk.kill();
		};
	});

	// Versi mobile: tanpa tepi layar atas yang jelas, maskot bergelantung di palang yang terpasang di tepi kanan layar.
	// Colekan ke-4 melepas palang dari dinding dan maskot jatuh bersamanya; tidak muncul lagi sampai halaman dimuat ulang.
	onMount(() => {
		if (!window.matchMedia('(max-width: 860px)').matches) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			wallBubbleEl.textContent = HANG_LINES[0];
			gsap.set([wallEl, wallBubbleEl], { autoAlpha: 1 });
			wallBodyEl.style.pointerEvents = 'none';
			return;
		}

		// Poros ayun = sambungan palang dengan dinding (tempat gambar dipotong menjadi dua lapis).
		gsap.set(wallSwingEl, { transformOrigin: '92.3% 41%' });
		const swing = { amp: WALL_BASE, t: 0 };
		const setRotation = gsap.quickSetter(wallSwingEl, 'rotation', 'deg') as (v: number) => void;
		const sway = (_time: number, deltaMs: number) => {
			swing.t += deltaMs / 1000;
			setRotation(-swing.amp * Math.cos((swing.t * Math.PI * 2) / WALL_PERIOD));
		};
		const startSway = () => {
			gsap.ticker.remove(sway);
			gsap.ticker.add(sway);
		};
		const stopSway = () => gsap.ticker.remove(sway);

		const talk = bubbleLoop(wallBubbleEl, { lines: HANG_LINES });
		let enter: gsap.core.Tween | null = null;
		let kick: gsap.core.Timeline | null = null;
		let reset: gsap.core.Tween | null = null;
		let pokes = 0;
		let gone = false;

		const settle = () => {
			pokes = 0;
			gsap.to(wallPokeEl, { autoAlpha: 0, duration: 0.25 });
			talk.restart();
		};

		const burst = () => {
			const bits = gsap.utils.toArray<HTMLElement>(wallBitsEl.children);
			bits.forEach((el, i) => {
				const a = (i / bits.length) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3);
				const r = gsap.utils.random(20, 52);
				gsap.fromTo(
					el,
					{ x: 0, y: 0, opacity: 1, scale: 1, rotation: 0 },
					{
						x: Math.cos(a) * r,
						y: Math.sin(a) * r - 8,
						rotation: gsap.utils.random(-180, 180),
						scale: gsap.utils.random(0.5, 1.2),
						opacity: 0,
						duration: gsap.utils.random(0.4, 0.7),
						ease: 'power2.out'
					}
				);
			});
		};

		const snap = () => {
			gone = true;
			io.disconnect();
			talk.kill();
			kick?.kill();
			reset?.kill();
			gsap.set([wallBubbleEl, wallPokeEl], { autoAlpha: 0 });
			stopSway();
			wallBodyEl.style.pointerEvents = 'none';

			const deg = Number(gsap.getProperty(wallSwingEl, 'rotation'));
			const fall = window.innerHeight * 1.3;

			// Tempat jatuh: dasar layar di bawah maskot, dalam koordinat stage supaya ikut tergulung bersama halaman.
			const stageBox = stageEl.getBoundingClientRect();
			const bodyBox = wallBodyEl.getBoundingClientRect();
			const ripX = gsap.utils.clamp(56, stageBox.width - 56, bodyBox.left + bodyBox.width * 0.4 - stageBox.left);
			// Jangan melewati dasar stage (overflow hidden), kalau stage lebih pendek dari layar nisannya terpotong.
			const ripY = Math.min(window.innerHeight - stageBox.top - 28, stageBox.height - 12);
			const showRip = () => {
				gsap.set(ripEl, { left: ripX, top: ripY, xPercent: -50, yPercent: -100 });
				gsap
					.timeline()
					.fromTo(
						ripEl,
						{ autoAlpha: 0, y: 14, scale: 0.6 },
						{ autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(2.4)' }
					)
					.to(
						ripEl,
						{ y: -80, scale: 1.12, autoAlpha: 0, filter: 'blur(6px)', duration: 1.2, ease: 'power2.in' },
						'+=2.65'
					);
			};

			burst();
			// Palang terlepas dan miring ke bawah, lalu seluruh badan jatuh bersamanya; dinding tertinggal dengan sisa sambungan.
			gsap
				.timeline({
					onComplete: () => {
						gsap.set(wallSwingEl, { autoAlpha: 0 });
						showRip();
					}
				})
				.to(wallSwingEl, { rotation: deg - 16, duration: 0.18, ease: 'power1.in' }, 0)
				.to(
					wallSwingEl,
					{ rotation: -58, x: -gsap.utils.random(20, 60), y: fall, duration: 0.95, ease: 'power2.in' },
					0.12
				);
		};

		const onPoke = () => {
			if (gone) return;
			reset?.kill();
			pokes += 1;
			if (pokes >= POKE_SNAP) {
				snap();
				return;
			}
			talk.pause(0);
			gsap.set(wallBubbleEl, { autoAlpha: 0 });
			wallPokeEl.textContent = POKE_LINES[pokes - 1];
			gsap.fromTo(
				wallPokeEl,
				{ autoAlpha: 0, y: 8, scale: 0.8 },
				{ autoAlpha: 1, y: 0, scale: 1, duration: 0.25, ease: 'back.out(3)', overwrite: true }
			);
			kick?.kill();
			kick = gsap
				.timeline()
				.to(swing, { amp: WALL_KICK[pokes - 1], duration: 0.25, ease: 'power2.out' })
				.to(swing, { amp: WALL_BASE, duration: 2.6, ease: 'power2.inOut' });
			reset = gsap.delayedCall(POKE_WINDOW, settle);
		};
		wallBodyEl.addEventListener('click', onPoke);

		// Muncul dari tepi kanan layar, tempat palangnya menempel.
		const show = () => {
			if (gone) return;
			enter?.kill();
			enter = gsap.fromTo(
				wallEl,
				{ autoAlpha: 0, xPercent: 100 },
				{ autoAlpha: 1, xPercent: 0, duration: 0.6, ease: 'back.out(1.5)' }
			);
			startSway();
			talk.restart();
		};
		const hide = () => {
			if (gone) return;
			enter?.kill();
			kick?.kill();
			reset?.kill();
			pokes = 0;
			swing.amp = WALL_BASE;
			stopSway();
			talk.pause(0);
			gsap.set([wallEl, wallBubbleEl, wallPokeEl], { autoAlpha: 0 });
		};

		const io = new IntersectionObserver(
			([entry]) => (entry.isIntersecting ? show() : hide()),
			{ threshold: 0.4 }
		);
		io.observe(sectionEl);

		return () => {
			io.disconnect();
			wallBodyEl.removeEventListener('click', onPoke);
			stopSway();
			enter?.kill();
			kick?.kill();
			reset?.kill();
			talk.kill();
		};
	});

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger);
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		let cleanup: (() => void) | null = null;

		(async () => {
			try {
				const res = await fetch('/api/github');
				const data = await res.json();
				if (!res.ok || data.error) throw new Error(data.error ?? 'unknown');
				weeks = data.weeks;
				trailingWeeks = data.weeks;
				byYear = data.byYear ?? {};
				years = data.years ?? [];
				stats = data.stats;
				monthly = computeMonthly(weeks);
			} catch {
				loadError = true;
			} finally {
				loading = false;
			}

			await tick();

			if (loadError) {
				refreshWhenIdle();
				return;
			}

			const cells = gsap.utils.toArray<HTMLElement>(heatmapEl.querySelectorAll('.heatmap__cell'));
			const rows = gsap.utils.toArray<HTMLElement>(statsEl.querySelectorAll('.stats__row'));
			const bars = gsap.utils.toArray<HTMLElement>(monthlyEl.querySelectorAll('.monthly__bar'));

			lockMonthlyWidth();
			refreshWhenIdle();

			if (reduceMotion) {
				gsap.set([line1El, line2El], { y: '0%', x: '0rem' });
				gsap.set(cursorEl, { opacity: 1 });
				gsap.set(cells, { opacity: (i, t) => parseFloat((t as HTMLElement).dataset.opacity ?? '0.06') });
				gsap.set(rows, { opacity: 1, y: 0 });
				gsap.set([metaEl, yearsEl], { opacity: 1, y: 0 });
				gsap.set(bars, { scaleY: 1 });
				gsap.set(legendEl, { opacity: 1, y: 0 });
				totalNumEl.textContent = String(stats.total);
				streakNumEl.textContent = String(stats.currentStreak);
				commitsNumEl.textContent = String(stats.commits);
				reposNumEl.textContent = String(stats.repos);
				starsNumEl.textContent = formatCompact(stats.stars);
				followersNumEl.textContent = formatCompact(stats.followers);
				insightEl.textContent = insightText();
				return;
			}

			const mm = gsap.matchMedia();

			mm.add('(max-width: 860px)', () => {
				gsap.set(cells, { opacity: 0 });
				gsap.set(rows, { opacity: 0, y: 16 });
				gsap.set([metaEl, yearsEl], { opacity: 0, y: 10 });
				gsap.set(bars, { scaleY: 0 });
				gsap.set(legendEl, { opacity: 0, y: 10 });
				gsap.set([line1El, line2El], { y: '105%' });
				gsap.set(cursorEl, { opacity: 0 });
				totalNumEl.textContent = '0';
				streakNumEl.textContent = '0';
				commitsNumEl.textContent = '0';
				reposNumEl.textContent = '0';
				starsNumEl.textContent = '0';
				followersNumEl.textContent = '0';
				insightEl.textContent = '';

				const leftTl = gsap.timeline({
					scrollTrigger: {
						trigger: sectionEl,
						start: 'top 90%',
						end: 'top 40%',
						scrub: true,
						invalidateOnRefresh: true
					}
				});
				leftTl.fromTo(line1El, { y: '105%', x: '-1rem' }, { y: '0%', x: '0rem', duration: 0.6, ease: 'power3.out' }, 0);
				leftTl.fromTo(line2El, { y: '105%', x: '1rem' }, { y: '0%', x: '0rem', duration: 0.6, ease: 'power3.out' }, 0.12);
				leftTl.to(cursorEl, { opacity: 1, duration: 0.2 }, 0.5);
				leftTl.to(rows, { opacity: 1, y: 0, stagger: 0.08, ease: 'power2.out' }, 0.2);

				const leftCounters = { total: 0, streak: 0, commits: 0, repos: 0 };
				leftTl.to(
					leftCounters,
					{
						total: stats.total,
						streak: stats.currentStreak,
						commits: stats.commits,
						repos: stats.repos,
						duration: 0.5,
						ease: 'power1.out',
						onUpdate: () => {
							totalNumEl.textContent = String(Math.floor(leftCounters.total));
							streakNumEl.textContent = String(Math.floor(leftCounters.streak));
							commitsNumEl.textContent = String(Math.floor(leftCounters.commits));
							reposNumEl.textContent = String(Math.floor(leftCounters.repos));
						}
					},
					0.2
				);
				leftTl.call(
					() => {
						insightEl.textContent = insightText();
					},
					undefined,
					0.7
				);

				const rightTl = gsap.timeline({
					scrollTrigger: {
						trigger: rightEl,
						start: 'top 90%',
						end: 'top 40%',
						scrub: true,
						invalidateOnRefresh: true
					}
				});
				rightTl.to(metaEl, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0);
				rightTl.to(yearsEl, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.05);

				const rightCounters = { stars: 0, followers: 0 };
				rightTl.to(
					rightCounters,
					{
						stars: stats.stars,
						followers: stats.followers,
						duration: 0.5,
						ease: 'power1.out',
						onUpdate: () => {
							starsNumEl.textContent = formatCompact(Math.floor(rightCounters.stars));
							followersNumEl.textContent = formatCompact(Math.floor(rightCounters.followers));
						}
					},
					0
				);

				rightTl.to(bars, { scaleY: 1, stagger: 0.03, duration: 0.35, ease: 'power2.out' }, 0.15);
				rightTl.to(
					cells,
					{
						opacity: (i, t) => parseFloat((t as HTMLElement).dataset.opacity ?? '0.06'),
						stagger: { amount: 0.5, from: 'start' },
						ease: 'none'
					},
					0.25
				);
				rightTl.to(legendEl, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.55);

				return () => {
					leftTl.scrollTrigger?.kill();
					leftTl.kill();
					rightTl.scrollTrigger?.kill();
					rightTl.kill();
				};
			});

			mm.add('(min-width: 861px)', () => {
				gsap.set(cells, { opacity: 0 });
				gsap.set(rows, { opacity: 0, y: 16 });
				gsap.set([metaEl, yearsEl], { opacity: 0, y: 10 });
				gsap.set(bars, { scaleY: 0 });
				gsap.set(legendEl, { opacity: 0, y: 10 });
				gsap.set([line1El, line2El], { y: '105%' });

				let progress = 0;
				const counters = { total: 0, streak: 0, commits: 0, repos: 0, stars: 0, followers: 0 };

				const tl = gsap.timeline({
					scrollTrigger: {
						trigger: sectionEl,
						start: 'top top',
						end: 'bottom bottom',
						scrub: true,
						invalidateOnRefresh: true,
						onUpdate: (self) => {
							progress = self.progress;
						}
					}
				});

				tl.fromTo(line1El, { y: '105%', x: '-1.4rem' }, { y: '0%', x: '0rem', duration: 0.35, ease: 'power3.out' }, 0);
				tl.fromTo(line2El, { y: '105%', x: '1.4rem' }, { y: '0%', x: '0rem', duration: 0.35, ease: 'power3.out' }, 0.05);
				tl.to(cursorEl, { opacity: 1, duration: 0.05 }, 0.12);

				tl.to(rows, { opacity: 1, y: 0, stagger: 0.05, ease: 'power2.out' }, 0.15);
				tl.to([metaEl, yearsEl], { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 0.1);

				tl.to(
					cells,
					{
						opacity: (i, target) => parseFloat((target as HTMLElement).dataset.opacity ?? '0.06'),
						stagger: { amount: 0.5, from: 'start' },
						ease: 'none'
					},
					0.15
				);

				tl.to(
					counters,
					{
						total: stats.total,
						streak: stats.currentStreak,
						commits: stats.commits,
						repos: stats.repos,
						stars: stats.stars,
						followers: stats.followers,
						duration: 0.55,
						ease: 'power1.out',
						onUpdate: () => {
							totalNumEl.textContent = String(Math.floor(counters.total));
							streakNumEl.textContent = String(Math.floor(counters.streak));
							commitsNumEl.textContent = String(Math.floor(counters.commits));
							reposNumEl.textContent = String(Math.floor(counters.repos));
							starsNumEl.textContent = formatCompact(Math.floor(counters.stars));
							followersNumEl.textContent = formatCompact(Math.floor(counters.followers));
						}
					},
					0.15
				);

				tl.to(bars, { scaleY: 1, stagger: 0.03, duration: 0.35, ease: 'power2.out' }, 0.5);
				tl.to(legendEl, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 0.9);

				tl.fromTo(markEl, { yPercent: -6 }, { yPercent: 6, ease: 'none' }, 0);

				const targetInsight = insightText();
				let frame = 0;
				const ticker = () => {
					frame++;
					if (frame % 2 !== 0) return;
					if (progress < 0.82) {
						insightEl.textContent = '';
						return;
					}
					const local = Math.min((progress - 0.82) / 0.18, 1);
					insightEl.textContent = renderScramble(targetInsight, local);
				};
				gsap.ticker.add(ticker);

				return () => {
					gsap.ticker.remove(ticker);
					tl.scrollTrigger?.kill();
					tl.kill();
				};
			});

			cleanup = () => mm.revert();
		})();

		return () => cleanup?.();
	});
</script>

<section class="ghactivity" id="activity" bind:this={sectionEl}>
	<div class="ghactivity__stage" bind:this={stageEl}>
		<span class="ghactivity__mark" aria-hidden="true" bind:this={markEl}>
			<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
				<path
					d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
				/>
			</svg>
		</span>
		<div class="ghactivity__hang" bind:this={hangEl} aria-hidden="true">
			<div class="ghactivity__hang-swing" bind:this={swingEl}>
				<span class="ghactivity__hang-rope" bind:this={ropeEl}></span>
				<img
					class="ghactivity__hang-img"
					bind:this={hangImgEl}
					src="/maskot/hang.webp"
					alt=""
					width="640"
					height="960"
					draggable="false"
				/>
				<span class="ghactivity__hang-bits" bind:this={bitsEl}>
					{#each [0, 1, 2, 3, 4, 5, 6, 7] as _}<i></i>{/each}
				</span>
			</div>
			<span class="ghactivity__hang-bubble" bind:this={hangBubbleEl}></span>
			<span class="ghactivity__hang-bubble" bind:this={hangPokeBubbleEl}></span>
		</div>
		<div class="ghactivity__wall" bind:this={wallEl} aria-hidden="true">
			<img class="ghactivity__wall-plate" src="/maskot/wall-plate.webp" alt="" width="640" height="578" draggable="false" />
			<span class="ghactivity__wall-swing" bind:this={wallSwingEl}>
				<img
					class="ghactivity__wall-body"
					bind:this={wallBodyEl}
					src="/maskot/wall-body.webp"
					alt=""
					width="640"
					height="578"
					draggable="false"
				/>
				<span class="ghactivity__hang-bits ghactivity__wall-bits" bind:this={wallBitsEl}>
					{#each [0, 1, 2, 3, 4, 5, 6, 7] as _}<i></i>{/each}
				</span>
			</span>
			<span class="ghactivity__hang-bubble" bind:this={wallBubbleEl}></span>
			<span class="ghactivity__hang-bubble" bind:this={wallPokeEl}></span>
		</div>
		<span class="ghactivity__rip" bind:this={ripEl} aria-hidden="true">RIP🕊️</span>
		<span class="ghactivity__dots" aria-hidden="true">
			{#each dots as _}<i></i>{/each}
		</span>

		<div class="ghactivity__inner">
			<div class="ghactivity__left">
				<h2 class="heading">
					<span class="line-mask"><span class="line" bind:this={line1El}>Still</span></span>
					<span class="line-mask"
						><span class="line" bind:this={line2El}
							>building<span class="cursor" bind:this={cursorEl}>_</span></span
						></span
					>
				</h2>

				{#if loadError}
					<p class="ghactivity__fallback">
						Data aktivitas GitHub lagi gak bisa dimuat. Cek langsung di
						<a href={SITE.github} target="_blank" rel="noopener noreferrer">github.com/itsflaid ↗</a>
					</p>
				{:else}
					<dl class="stats" bind:this={statsEl}>
						<div class="stats__row">
							<span class="stats__rule" aria-hidden="true"></span>
							<dt>TOTAL</dt>
							<dd><span bind:this={totalNumEl}>0</span> kontribusi</dd>
						</div>
						<div class="stats__row">
							<span class="stats__rule" aria-hidden="true"></span>
							<dt>STREAK</dt>
							<dd><span bind:this={streakNumEl}>0</span> hari berturut-turut</dd>
						</div>
						<div class="stats__row">
							<span class="stats__rule" aria-hidden="true"></span>
							<dt>COMMIT</dt>
							<dd><span bind:this={commitsNumEl}>0</span> commit</dd>
						</div>
						<div class="stats__row">
							<span class="stats__rule" aria-hidden="true"></span>
							<dt>REPO</dt>
							<dd><span bind:this={reposNumEl}>0</span> repo publik</dd>
						</div>
					</dl>

					<p class="ghactivity__insight" bind:this={insightEl} aria-hidden="true"></p>

					<a 
						class="ghactivity__link"
						href={SITE.github}
						target="_blank"
						rel="noopener noreferrer"
						data-cursor-text="OPEN"
					>
						FULL PROFILE ↗
					</a>
				{/if}
			</div>

			{#if !loadError}
				<div class="ghactivity__right" bind:this={rightEl}>
					<div class="ghactivity__meta" bind:this={metaEl}>
						<span class="ghactivity__meta-item" data-cursor-text="{stats.stars} bintang">
						<span class="ghactivity__meta-icon" aria-hidden="true">★</span>
						<span bind:this={starsNumEl}>0</span>
						</span>
						<span class="ghactivity__meta-item" data-cursor-text="{stats.followers} followers">
						<span class="ghactivity__meta-person" aria-hidden="true"></span>
						<span bind:this={followersNumEl}>0</span>
						</span>
					</div>

					<div class="ghactivity__years" bind:this={yearsEl} aria-label="Filter tahun">
						<div class="ghactivity__years-btns">
							<button
								class="ghactivity__year"
								class:is-active={yearFilter === 'trailing'}
								type="button"
								onclick={() => applyYear('trailing')}
							>12 BULAN</button>
							{#each years as y}
								<button
									class="ghactivity__year"
									class:is-active={yearFilter === y}
									type="button"
									onclick={() => applyYear(y)}
								>{y}</button>
							{/each}
						</div>
						<div class="ghactivity__years-mobile">
							<select
								bind:value={selectValue}
								onchange={() => applyYear(selectValue === 'trailing' ? 'trailing' : Number(selectValue))}
							>
								<option value="trailing">12 BULAN</option>
								{#each years as y}
									<option value={y}>{y}</option>
								{/each}
							</select>
						</div>
					</div>

					<div class="monthly" bind:this={monthlyEl}>
						{#each monthly as m}
							<div class="monthly__col">
								<div class="monthly__track">
									<span
										class="monthly__bar"
										style="height: {m.pct}%"
										data-cursor-text="{m.count} kontribusi"
										title="{m.label} · {m.count} kontribusi"
									></span>
								</div>
								<span class="monthly__label">{m.label}</span>
							</div>
						{/each}
					</div>

					<div class="heatmap-wrap">
						{#if loading}
							<p class="ghactivity__loading">LOADING_</p>
						{/if}
						<div class="heatmap-scroll">
						<div class="heatmap" bind:this={heatmapEl}>
							{#each weeks as week}
								<div class="heatmap__col">
									{#each week as day}
										<span
											class="heatmap__cell"
											style="--opacity: {opacityFor(levelFor(day.count))}"
											data-opacity={opacityFor(levelFor(day.count))}
											data-cursor-text="{day.count} kontribusi"
											title="{day.count} kontribusi · {formatDate(day.date)}"
										></span>
									{/each}
								</div>
							{/each}
						</div>
						<div class="heatmap__legend" bind:this={legendEl} aria-hidden="true">
							<span>Less</span>
							<i class="heatmap__cell" style="--opacity:.06"></i>
							<i class="heatmap__cell" style="--opacity:.3"></i>
							<i class="heatmap__cell" style="--opacity:.55"></i>
							<i class="heatmap__cell" style="--opacity:.8"></i>
							<i class="heatmap__cell" style="--opacity:1"></i>
							<span>More</span>
						</div>
						</div>
					</div>
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.ghactivity {
		position: relative;
		min-height: 220vh;
		background: var(--white);
		color: var(--black);
		z-index: 3;
	}
	.ghactivity__stage {
		position: sticky;
		top: 0;
		height: 100vh;
		overflow: hidden;
		display: flex;
		align-items: center;
		padding-block: clamp(1.75rem, 6vw, 4.5rem);
	}
	.ghactivity__mark {
		position: absolute;
		bottom: -1vw;
		right: 3vw;
		width: clamp(14rem, 30vw, 26rem);
		height: auto;
		color: var(--black);
		opacity: 0.07;
		z-index: 0;
		user-select: none;
		pointer-events: none;
	}
	.ghactivity__mark svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.ghactivity__dots {
		position: absolute;
		top: clamp(1.5rem, 4vw, 3rem);
		right: clamp(1.5rem, 4vw, 3rem);
		display: grid;
		grid-template-columns: repeat(3, 8px);
		grid-template-rows: repeat(3, 8px);
		gap: 9px;
		z-index: 1;
		pointer-events: none;
	}
	.ghactivity__dots i {
		display: block;
		width: 8px;
		height: 8px;
		background: var(--black);
		font-style: normal;
		opacity: 0.08;
		animation: gh-dot-blink 3s ease-in-out infinite;
	}
	.ghactivity__dots i:nth-child(2) { animation-delay: 0.3s; }
	.ghactivity__dots i:nth-child(3) { animation-delay: 0.6s; }
	.ghactivity__dots i:nth-child(4) { animation-delay: 0.9s; }
	.ghactivity__dots i:nth-child(5) { animation-delay: 1.2s; }
	.ghactivity__dots i:nth-child(6) { animation-delay: 1.5s; }
	.ghactivity__dots i:nth-child(7) { animation-delay: 1.8s; }
	.ghactivity__dots i:nth-child(8) { animation-delay: 2.1s; }
	.ghactivity__dots i:nth-child(9) { animation-delay: 2.4s; }

	.ghactivity__hang {
		position: absolute;
		top: -0.4rem;
		--hang-w: clamp(5.5rem, 17vh, 10rem);
		/* Ujung tali ada di 42.7% lebar gambar; geser supaya talinya yang tepat di tengah. */
		left: calc(50% - var(--hang-w) * 0.427);
		z-index: 2;
		width: var(--hang-w);
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.ghactivity__hang-swing {
		position: relative;
	}
	.ghactivity__hang-img {
		display: block;
		width: 100%;
		height: auto;
		user-select: none;
		pointer-events: auto;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	/* Tali pengganti bagian tali di gambar; baru tampil saat tali putus. Ukurannya mengikuti gambar (tali 417-457 px dari 1024, tinggi 260 dari 1536). */
	.ghactivity__hang-rope {
		position: absolute;
		left: 40.7%;
		top: 0;
		width: 3.9%;
		height: 16.9%;
		background: linear-gradient(90deg, #010101 0%, #4c4a4b 22%, #1b1a1b 45%, #1b1a1b 78%, #000 100%);
		opacity: 0;
		visibility: hidden;
	}
	.ghactivity__hang-bits {
		position: absolute;
		left: 42.7%;
		top: 16.9%;
		width: 0;
		height: 0;
		pointer-events: none;
	}
	.ghactivity__hang-bits i {
		position: absolute;
		left: -0.2rem;
		top: -0.2rem;
		width: 0.4rem;
		height: 0.4rem;
		background: var(--black);
		opacity: 0;
	}
	.ghactivity__hang-bubble {
		position: absolute;
		left: 82%;
		top: 30%;
		padding: 0.5rem 0.9rem;
		border-radius: 1rem;
		background: var(--black);
		color: var(--white);
		font-family: var(--ff-body);
		font-size: 0.9rem;
		font-weight: 600;
		white-space: nowrap;
		opacity: 0;
		visibility: hidden;
	}
	.ghactivity__hang-bubble::after {
		content: '';
		position: absolute;
		left: -4px;
		top: 0.9rem;
		width: 10px;
		height: 10px;
		background: inherit;
		rotate: 45deg;
	}

	/* Versi mobile: palang menempel di tepi kanan layar; dua lapis (dinding diam, badan berayun) bertumpuk persis. */
	.ghactivity__wall {
		display: none;
		position: absolute;
		top: 1.6rem;
		right: -1px;
		--wall-w: clamp(8.5rem, 42vw, 10.5rem);
		z-index: 2;
		width: var(--wall-w);
		aspect-ratio: 640 / 578;
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.ghactivity__wall-plate,
	.ghactivity__wall-swing,
	.ghactivity__wall-body {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}
	.ghactivity__wall-plate {
		z-index: 1;
	}
	.ghactivity__wall-swing {
		z-index: 2;
	}
	.ghactivity__wall-body {
		pointer-events: auto;
		cursor: pointer;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}
	.ghactivity__wall .ghactivity__wall-bits {
		left: 92.3%;
		top: 41%;
	}
	.ghactivity__rip {
		position: absolute;
		z-index: 3;
		padding: 0.5rem 1rem;
		border-radius: 1rem;
		background: var(--black);
		color: var(--white);
		font-family: var(--ff-body);
		font-size: 1rem;
		font-weight: 600;
		white-space: nowrap;
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.ghactivity__rip::after {
		content: '';
		position: absolute;
		left: calc(50% - 5px);
		top: -4px;
		width: 10px;
		height: 10px;
		background: inherit;
		rotate: 45deg;
	}

	.ghactivity__inner {
		position: relative;
		z-index: 1;
		width: 100%;
		display: grid;
		grid-template-columns: minmax(240px, 35%) 1fr;
		gap: clamp(2rem, 5vw, 4rem);
		padding-inline: clamp(2rem, 7vw, 5.5rem);
	}

	.ghactivity__left {
		display: flex;
		flex-direction: column;
		gap: clamp(0.6rem, 1.6vh, 1rem);
	}

	.heading {
		margin: 0;
		font-family: var(--ff-body);
		font-weight: 500;
		line-height: 1.04;
		letter-spacing: -0.035em;
		font-size: clamp(2.2rem, 4.6vw, 3.6rem);
	}
	.line-mask {
		display: block;
		overflow: hidden;
	}
	.line {
		display: block;
		transform: translateY(105%);
	}
	.cursor {
		display: inline-block;
		margin-left: 0.05em;
		opacity: 0;
		animation: gh-blink 1s step-end infinite;
	}

	.stats {
		margin: clamp(0.5rem, 1.6vh, 1rem) 0 0;
		display: flex;
		flex-direction: column;
	}
	.stats__row {
		position: relative;
		display: flex;
		align-items: baseline;
		gap: 1.25rem;
		padding: 0.55rem 0;
	}
	.stats__rule {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 1px;
		background: rgba(10, 10, 10, 0.14);
	}
	.stats__row dt {
		flex: 0 0 auto;
		width: 6.5rem;
		margin: 0;
		font-family: var(--ff-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		color: var(--gray);
	}
	.stats__row dd {
		margin: 0;
		font-family: var(--ff-body);
		font-size: 0.9rem;
		color: var(--black);
	}
	.stats__row dd span {
		font-family: var(--ff-mono);
		font-weight: 600;
	}

	.ghactivity__insight {
		margin: 0.4rem 0 0;
		font-family: var(--ff-mono);
		font-size: 0.76rem;
		letter-spacing: 0.06em;
		color: var(--gray);
		min-height: 1em;
		white-space: pre;
	}

	.ghactivity__link {
		align-self: flex-start;
		margin-top: clamp(0.6rem, 1.6vh, 1rem);
		font-family: var(--ff-mono);
		font-size: 0.8rem;
		letter-spacing: 0.05em;
		color: var(--black);
		border-bottom: 1px solid rgba(10, 10, 10, 0.3);
		padding-bottom: 0.2rem;
		transition: border-color 0.2s ease;
	}
	.ghactivity__link:hover {
		border-color: var(--black);
	}

	.ghactivity__fallback {
		font-family: var(--ff-body);
		font-size: 0.92rem;
		color: var(--ink-soft);
		max-width: 26rem;
	}
	.ghactivity__fallback a {
		border-bottom: 1px solid rgba(10, 10, 10, 0.3);
	}

	.ghactivity__right {
		display: flex;
		flex-direction: column;
		gap: clamp(1.5rem, 4vh, 2.5rem);
		min-width: 0;
	}

	.ghactivity__meta {
		display: flex;
		align-self: flex-end;
		gap: 1.1rem;
	}
	.ghactivity__years {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.35rem;
		align-self: flex-end;
		margin-top: -1rem;
	}
	.ghactivity__years-btns {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 1rem;
	}
	.ghactivity__years-mobile {
		display: none;
	}
	.ghactivity__years-mobile select {
		font-family: var(--ff-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		padding: 0.3rem 0.4rem;
		border: 0;
		border-bottom: 1px solid rgba(10, 10, 10, 0.3);
		background: var(--white);
		color: var(--gray);
		cursor: pointer;
	}
	.ghactivity__year {
		font-family: var(--ff-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		padding: 0.25rem 0;
		border: 0;
		border-bottom: 1px solid rgba(10, 10, 10, 0.3);
		background: transparent;
		color: var(--gray);
		cursor: pointer;
		transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
	}
	.ghactivity__year:hover {
		border-color: var(--black);
		color: var(--black);
	}
	.ghactivity__year.is-active {
		background: var(--black);
		border-bottom: 0;
		color: var(--white);
		padding-inline: 0.65rem;
	}
	.ghactivity__meta-item {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-family: var(--ff-mono);
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--black);
	}
	.ghactivity__meta-icon {
		font-size: 1.1rem;
		line-height: 1;
		opacity: 0.65;
		flex-shrink: 0;
	}
	.ghactivity__meta-person {
		position: relative;
		display: inline-block;
		width: 0.95rem;
		height: 0.95rem;
		flex-shrink: 0;
		opacity: 0.65;
	}
	.ghactivity__meta-person::before {
		content: '';
		position: absolute;
		top: 0;
		left: 50%;
		transform: translateX(-50%);
		width: 0.4rem;
		height: 0.4rem;
		border-radius: 50%;
		background: currentColor;
	}
	.ghactivity__meta-person::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 0;
		transform: translateX(-50%);
		width: 0.82rem;
		height: 0.48rem;
		border-radius: 50% 50% 0.15rem 0.15rem;
		background: currentColor;
	}

	.ghactivity__loading {
		font-family: var(--ff-mono);
		font-size: 0.75rem;
		letter-spacing: 0.08em;
		color: var(--gray);
		animation: gh-blink 1.2s step-end infinite;
	}

	.heatmap-wrap {
		position: relative;
		width: 100%;
		max-width: 100%;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
		touch-action: pan-x;
		scrollbar-width: none;
		padding-bottom: 0.5rem;
	}
	.heatmap-wrap::-webkit-scrollbar {
		display: none;
	}

	.heatmap-scroll {
		width: max-content;
		margin-left: auto;
	}

	.heatmap {
		display: flex;
		gap: 3px;
		width: max-content;
	}
	.heatmap__col {
		display: flex;
		flex-direction: column;
		gap: 3px;
	}
	.heatmap__cell {
		display: block;
		width: 11px;
		height: 11px;
		background: var(--black);
		opacity: var(--opacity, 0.06);
		will-change: opacity;
	}

	.heatmap__legend {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: 1rem;
		font-family: var(--ff-mono);
		font-size: 0.7rem;
		letter-spacing: 0.05em;
		color: var(--gray);
		position: sticky;
		left: 0;
		width: max-content;
		background: var(--white);
		padding-right: 0.5rem;
	}
	.heatmap__legend .heatmap__cell {
		width: 9px;
		height: 9px;
	}

	.monthly {
		display: flex;
		align-items: flex-end;
		gap: 3px;
		margin-top: auto;
		margin-left: auto;
	}
	.monthly__col {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.monthly__track {
		width: 100%;
		max-width: 26px;
		height: 96px;
		display: flex;
		align-items: flex-end;
	}
	.monthly__bar {
		display: block;
		width: 100%;
		background: var(--black);
		opacity: 0.8;
		transform-origin: bottom;
	}
	.monthly__label {
		font-family: var(--ff-mono);
		font-size: 0.6rem;
		letter-spacing: 0.03em;
		color: var(--gray);
	}

	@keyframes gh-blink {
		0%, 100% { opacity: 1; }
		50% { opacity: 0; }
	}
	@keyframes gh-dot-blink {
		0%, 100% { opacity: 0.08; }
		50% { opacity: 0.34; }
	}

	@media (max-width: 860px) {
		.ghactivity {
			min-height: auto;
		}
		.ghactivity__years-btns {
			display: none;
		}
		.ghactivity__years-mobile {
			display: block;
		}
		.ghactivity__stage {
			position: relative;
			top: auto;
			height: auto;
			padding-block: clamp(3rem, 10vh, 4.5rem);
		}
		.ghactivity__hang {
			display: none;
		}
		.ghactivity__wall {
			display: block;
		}
		.ghactivity__hang-bubble {
			left: auto;
			right: 88%;
			top: 0.4rem;
			font-size: 0.8rem;
			padding: 0.4rem 0.75rem;
		}
		.ghactivity__hang-bubble::after {
			left: auto;
			right: -4px;
			top: 0.65rem;
		}
		.ghactivity__inner {
			grid-template-columns: 1fr;
			gap: clamp(1.5rem, 4vh, 2.5rem);
			padding-inline: clamp(1.5rem, 6vw, 3rem);
		}
		.heading {
			font-size: clamp(2.2rem, 11vw, 3rem);
		}
		.monthly {
			width: 100%;
			gap: 3px;
		}
		.monthly__track {
			height: 72px;
			max-width: 22px;
		}
		.monthly__label {
			font-size: 0.55rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cursor {
			animation: none;
			opacity: 1;
		}
		.ghactivity__dots i {
			animation: none;
			opacity: 0.2;
		}
		.ghactivity__loading {
			animation: none;
		}
	}
</style>