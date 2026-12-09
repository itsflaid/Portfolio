<script lang="ts">
	import { canUseAlphaVideo } from '$lib/alphaVideo';

	let scareEl: HTMLElement | undefined;
	let scareImg: HTMLElement | undefined;
	// Dipindah ke body supaya position: fixed tidak ikut terpengaruh transform di dalam hero.
	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return { destroy: () => node.remove() };
	}

	let useVideo = $state(false);
	let playing = $state(false);
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { scrollToTarget } from '$lib/scroll';
	import { openResumeModal } from '$lib/resume';

	const headline = [['Portfolio', 'of'], ['Muhammad', 'Fadil.']];

	// Urutan array = urutan tumpukan, kartu terakhir paling depan.
	const cards = [
		{ src: '/hero/devmap.webp', tag: 'DevMap' },
		{ src: '/hero/mufadz.webp' },
		{ src: '/hero/chatme.webp' },
		{ src: '/hero/devnote.webp' },
		{ src: '/hero/dailyfit.webp' },
		{ src: '/hero/katalyst.webp' },
		{ src: '/hero/fadil.webp', tag: '@itsflaid' }
	];
	const mid = (cards.length - 1) / 2;
	// Kartu yang jadi tempat maskot mengintip dari belakangnya.
	const PEEK_CARD = 2;
	// Disentuh berurutan dan cepat: empat baris sopan-lalu-kesal, sesudahnya marah dengan teks acak.
	const PEEK_LINES = ['hai', 'kenapa?', 'jangan sentuh aku', 'aku jijik'];
	const SWEAR = '$&#@%!*?^~)(';
	const ANGRY_IDLE = 4;
	// Lama maskot besar menutupi layar saat pertama kali marah.
	const SCARE_S = 2;
	const PUFFS = 6;
	const swear = () => {
		const part = () =>
			Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => SWEAR[Math.floor(Math.random() * SWEAR.length)]).join('');
		return `${part()}-${part()}`;
	};

	let frameEl: HTMLElement;
	let fanEl: HTMLElement;

	function goProjects(e: MouseEvent) {
		e.preventDefault();
		scrollToTarget('#projects');
	}

	onMount(() => {
		useVideo = canUseAlphaVideo();
		gsap.registerPlugin(ScrollTrigger);
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const q = gsap.utils.selector(frameEl);
		const els = q('.hero__card') as HTMLElement[];
		const front = els[els.length - 1];
		const behind = els.slice(0, -1);

		function pose(i: number) {
			const size = els[0].offsetWidth;
			const d = i - mid;
			const step = Math.min(size * 0.74, (fanEl.offsetWidth - size * 1.2) / (els.length - 1));
			return { x: d * step, y: d * d * size * 0.022, rotation: d * 3.8 };
		}
		const spread = () => els.forEach((el, i) => gsap.set(el, { ...pose(i), opacity: 1 }));

		const peekImg = els[PEEK_CARD].querySelector<HTMLElement>('.hero__peek-body');
		const say = els[PEEK_CARD].querySelector<HTMLElement>('.hero__say');
		const peekAngry = els[PEEK_CARD].querySelector<HTMLElement>('.hero__peek-angry');
		const puffs = gsap.utils.toArray<HTMLElement>(els[PEEK_CARD].querySelectorAll('.hero__puff'));
		let sayTimer: gsap.core.Tween | null = null;
		let angryTimer: gsap.core.Tween | null = null;
		let tremble: gsap.core.Tween | null = null;
		let angry = false;
		let lineNo = 0;
		let scaring = false;
		let scareTl: gsap.core.Timeline | null = null;
		// Jeritan lewat Web Audio dengan buffer yang sudah ter-decode, supaya mulai bunyi dalam hitungan milidetik.
		// HTMLAudio punya jeda start sendiri dan di HP preload-nya sering diabaikan, sehingga suara telat dari visual.
		// Jeritan sudah penuh sejak sekitar 0,1 detik dan mereda di detik ke-2 (pas dengan SCARE_S); 0,08 detik pertama
		// dilewati untuk mengimbangi latensi keluaran perangkat. Hanya diputar dari colekan, jadi sudah ada interaksi pengguna.
		const SCARE_SKIP = 0.08;
		let sndCtx: AudioContext | null = null;
		let sndBuf: AudioBuffer | null = null;
		let sndSrc: AudioBufferSourceNode | null = null;
		let sndFallback: HTMLAudioElement | null = null;
		try {
			const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
			if (Ctx) {
				const ctx = new Ctx();
				sndCtx = ctx;
				void fetch('/sound/jumpscare.mp3')
					.then((r) => r.arrayBuffer())
					.then((raw) => ctx.decodeAudioData(raw))
					.then((buf) => {
						sndBuf = buf;
					})
					.catch(() => {});
			}
		} catch {
			sndCtx = null;
		}
		// AudioContext baru boleh jalan setelah ada interaksi; tiap colekan membukanya sebelum jumpscare tiba.
		const unlockSound = () => {
			if (sndCtx && sndCtx.state === 'suspended') void sndCtx.resume();
		};
		const stopSound = () => {
			try {
				sndSrc?.stop();
			} catch {
				/* sudah berhenti */
			}
			sndSrc = null;
			sndFallback?.pause();
		};
		const playSound = () => {
			stopSound();
			if (sndCtx && sndBuf) {
				unlockSound();
				const src = sndCtx.createBufferSource();
				src.buffer = sndBuf;
				src.connect(sndCtx.destination);
				src.start(0, SCARE_SKIP);
				sndSrc = src;
				return;
			}
			// Cadangan bila Web Audio tidak ada atau buffer belum siap.
			sndFallback ??= new Audio('/sound/jumpscare.mp3');
			sndFallback.currentTime = SCARE_SKIP;
			void sndFallback.play().catch(() => {});
		};

		// Muncul mendadak tanpa aba-aba: layar langsung gelap dan maskot menghantam dari kecil ke besar.
		function scare() {
			const el = scareEl;
			const img = scareImg;
			if (!el || !img) return;
			scaring = true;
			scareTl?.kill();
			playSound();
			gsap.set(el, { visibility: 'visible' });
			const shudder = gsap.to(img, { x: 7, y: -4, duration: 0.045, yoyo: true, repeat: -1, ease: 'none' });
			scareTl = gsap
				.timeline({
					onComplete: () => {
						shudder.kill();
						gsap.set(el, { visibility: 'hidden' });
						gsap.set(img, { x: 0, y: 0 });
						scaring = false;
					}
				})
				.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.04, ease: 'none' }, 0)
				.fromTo(
					img,
					{ scale: 0.3, rotation: -5, filter: 'brightness(3)' },
					{ scale: 1, rotation: 0, filter: 'brightness(1)', duration: 0.14, ease: 'power4.out' },
					0
				)
				.to(img, { scale: 1.07, duration: SCARE_S, ease: 'none' }, 0.14)
				.to(el, { opacity: 0, duration: 0.3, ease: 'power1.in' }, SCARE_S - 0.3);
		}

		function burst() {
			puffs.forEach((el, i) => {
				const a = (i / PUFFS) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3);
				gsap.fromTo(
					el,
					{ scale: 0.3, opacity: 1, x: 0, y: 0 },
					{
						scale: gsap.utils.random(1, 1.6),
						opacity: 0,
						x: Math.cos(a) * 55,
						y: Math.sin(a) * 40 - 12,
						duration: 0.6,
						ease: 'power2.out'
					}
				);
			});
		}

		// Tukar wajah normal dan marah di balik awan asap supaya pergantiannya tidak terlihat.
		function setAngry(on: boolean) {
			if (!peekImg || !peekAngry || !say) return;
			angry = on;
			burst();
			gsap.set(peekImg, { opacity: on ? 0 : 1 });
			gsap.set(peekAngry, { opacity: on ? 1 : 0 });
			say.classList.toggle('is-angry', on);
			tremble?.kill();
			gsap.set(peekAngry, { x: 0 });
			if (on) tremble = gsap.to(peekAngry, { x: 2, duration: 0.05, yoyo: true, repeat: -1, ease: 'none' });
		}

		function shakeCard(power: number) {
			const card = els[PEEK_CARD];
			const base = pose(PEEK_CARD);
			gsap.killTweensOf(card);
			gsap
				.timeline()
				.to(card, {
					x: base.x + 3 * power,
					rotation: base.rotation + 1.4 * power,
					duration: 0.045,
					repeat: Math.round(5 + power * 2),
					yoyo: true,
					ease: 'none'
				})
				.to(card, { x: base.x, y: base.y, rotation: base.rotation, duration: 0.3, ease: 'elastic.out(1,.5)' });
		}
		let intro: gsap.core.Timeline | null = null;
		let peekLoop: gsap.core.Timeline | null = null;
		let settled = reduceMotion;

		function startPeek() {
			if (!peekImg || reduceMotion) return;
			peekLoop?.kill();
			gsap.set(peekImg, { yPercent: 100, skewX: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 100%' });
			peekLoop = gsap
				.timeline({ repeat: -1, delay: 1.2 })
				.to(peekImg, { yPercent: 0, duration: 1.1, ease: 'power3.out' })
				.to(peekImg, { scaleY: 0.93, scaleX: 1.04, duration: 0.12, ease: 'power2.out' })
				.to(peekImg, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1,.3)' })
				.to(peekImg, { skewX: -4, duration: 0.8, ease: 'sine.inOut' })
				.to(peekImg, { skewX: 4, duration: 1.1, ease: 'sine.inOut' }, '+=0.3')
				.to(peekImg, { skewX: 0, duration: 0.7, ease: 'sine.inOut' }, '+=0.3')
				.to(peekImg, { yPercent: 100, duration: 0.6, ease: 'power2.in' }, '+=0.6')
				.to({}, { duration: 3.5 });
		}
		function stopPeek() {
			peekLoop?.kill();
			peekLoop = null;
			sayTimer?.kill();
			angryTimer?.kill();
			if (angry) setAngry(false);
			lineNo = 0;
			if (say) gsap.set(say, { autoAlpha: 0 });
			if (peekImg) gsap.set(peekImg, { yPercent: 100 });
		}

		const ctx = gsap.context(() => {
			if (reduceMotion) {
				spread();
				return;
			}

			const play = () => {
				intro?.kill();
				stopPeek();
				settled = false;
				gsap.set(els, { x: 0, y: 0, rotation: (i: number) => (i - mid) * 1.2, opacity: 0 });
				gsap.set(behind, { '--shadow': 0 });
				gsap.set(q('.hero__tag'), { opacity: 0, scale: 0.4 });

				intro = gsap
					.timeline({
						onComplete: () => {
							settled = true;
							startPeek();
						}
					})
					.fromTo(
						q('.hero__word'),
						{ opacity: 0, y: 14, filter: 'blur(10px)' },
						{ opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.07, ease: 'power2.out' }
					)
					.fromTo(
						front,
						{ y: 220, rotation: 14, opacity: 0 },
						{ y: 0, rotation: 3, opacity: 1, duration: 0.8, ease: 'power3.out' },
						0.45
					)
					.addLabel('spread', '+=0.1')
					.to(
						els,
						{
							x: (i: number) => pose(i).x,
							y: (i: number) => pose(i).y,
							rotation: (i: number) => pose(i).rotation,
							duration: 1,
							ease: 'expo.inOut'
						},
						'spread'
					)
					// Kartu belakang dan bayangannya baru muncul seiring menyebar, tidak menumpuk dulu.
					.to(behind, { opacity: 1, '--shadow': 0.18, duration: 1, ease: 'expo.inOut' }, 'spread')
					.to(q('.hero__tag'), { opacity: 1, scale: 1, duration: 0.45, stagger: 0.12, ease: 'back.out(2)' }, '-=0.2')
					.fromTo(
						q('.hero__fade'),
						{ opacity: 0, y: 12 },
						{ opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' },
						'-=0.4'
					);
			};

			play();

			ScrollTrigger.create({
				trigger: frameEl,
				start: 'top top',
				end: 'bottom top',
				pin: true,
				pinSpacing: false,
				onLeave: () => {
					intro?.pause(0);
					stopPeek();
				},
				onEnterBack: play
			});
		}, frameEl);

		const lift = (i: number, by: number) => {
			if (settled) gsap.to(els[i], { y: pose(i).y - by, duration: 0.35, overwrite: 'auto' });
		};
		// Maskot menarik kartunya: kartu bergoyang-goyang, badan maskot menegang.
		let tug: gsap.core.Timeline | null = null;
		function tugOn() {
			if (!settled || !peekImg || reduceMotion) return;
			peekLoop?.pause();
			tug?.kill();
			const card = els[PEEK_CARD];
			const base = pose(PEEK_CARD);
			gsap.killTweensOf(peekImg);
			tug = gsap
				.timeline()
				.to(peekImg, { yPercent: 0, skewX: 0, scaleX: 1, scaleY: 1, duration: 0.3, ease: 'power3.out' })
				.to(card, { x: base.x + 5, y: base.y + 7, rotation: base.rotation + 2.5, duration: 0.13, ease: 'sine.inOut' }, 0.25)
				.to(peekImg, { scaleY: 0.95, scaleX: 1.03, duration: 0.13 }, '<')
				.to(card, { x: base.x - 3, y: base.y + 2, rotation: base.rotation - 1.5, duration: 0.13, ease: 'sine.inOut', yoyo: true, repeat: 3 })
				.to(card, { x: base.x, y: base.y, rotation: base.rotation, duration: 0.4, ease: 'elastic.out(1,.4)' })
				.to(peekImg, { scaleY: 1, scaleX: 1, duration: 0.4, ease: 'elastic.out(1,.3)' }, '<');
		}
		function tugOff() {
			sayTimer?.kill();
			if (say) gsap.to(say, { autoAlpha: 0, duration: 0.15, overwrite: true });
			if (!tug) return;
			tug.kill();
			tug = null;
			const base = pose(PEEK_CARD);
			gsap.to(els[PEEK_CARD], { ...base, duration: 0.3, overwrite: 'auto' });
			if (peekImg) {
				gsap.to(peekImg, { yPercent: 100, scaleX: 1, scaleY: 1, duration: 0.5, ease: 'power2.in', onComplete: startPeek });
			}
		}
		// Disentuh: maskot dan kartu yang dipegangnya ikut bergerak, lalu menjawab. Terus dicolek, dia marah.
		function touch() {
			if (!peekImg || !say || !settled || scaring) return;
			unlockSound();
			peekLoop?.pause();
			tug?.kill();
			tug = null;
			sayTimer?.kill();
			angryTimer?.kill();

			const n = lineNo++;
			const scareNow = n >= PEEK_LINES.length && !angry && !reduceMotion;
			if (n >= PEEK_LINES.length && !angry) setAngry(true);
			if (scareNow) scare();
			// Maskot kecil baru terlihat lagi setelah layar gelapnya hilang.
			const lead = scareNow ? SCARE_S : 0;
			say.textContent = n < PEEK_LINES.length ? PEEK_LINES[n] : swear();
			gsap.set(say, { bottom: angry ? '104%' : '78%' });

			const body = angry ? peekAngry : peekImg;
			gsap.killTweensOf(peekImg);
			gsap.set(peekImg, { skewX: 0 });
			gsap.to(peekImg, { yPercent: 0, duration: 0.2, ease: 'power2.out' });
			if (body) {
				// Marah tetap menyentak keras; colekan biasa cukup bergerak sedikit.
				gsap.fromTo(
					body,
					angry ? { scaleY: 0.9, scaleX: 1.06 } : { scaleY: 0.97, scaleX: 1.02 },
					{ scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1,.35)' }
				);
			}
			shakeCard(angry ? 3 : 0.35 * Math.min(n + 1, 2));

			gsap.fromTo(
				say,
				{ autoAlpha: 0, y: 6, scale: 0.85 },
				{ autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(2.5)', overwrite: true }
			);

			const hideMascot = () => {
				lineNo = 0;
				gsap.to(peekImg, { yPercent: 100, duration: 0.5, ease: 'power2.in', onComplete: startPeek });
			};
			sayTimer = gsap.delayedCall(2.4 + lead, () => {
				gsap.to(say, { autoAlpha: 0, duration: 0.25 });
				if (!angry) hideMascot();
			});
			if (angry) {
				angryTimer = gsap.delayedCall(ANGRY_IDLE + lead, () => {
					setAngry(false);
					gsap.delayedCall(0.8, hideMascot);
				});
			}
		}
		peekImg?.addEventListener('click', touch);
		peekAngry?.addEventListener('click', touch);

		const hovers = els.map((el, i) => {
			const enter = i === PEEK_CARD ? tugOn : () => lift(i, 18);
			const leave = i === PEEK_CARD ? tugOff : () => lift(i, 0);
			el.addEventListener('pointerenter', enter);
			el.addEventListener('pointerleave', leave);
			return () => {
				el.removeEventListener('pointerenter', enter);
				el.removeEventListener('pointerleave', leave);
			};
		});

		// Di HP, address bar yang muncul-hilang memicu resize; cukup tanggapi perubahan lebar.
		let width = window.innerWidth;
		const onResize = () => {
			if (window.innerWidth === width) return;
			width = window.innerWidth;
			intro?.progress(1);
			spread();
		};
		window.addEventListener('resize', onResize);

		return () => {
			tug?.kill();
			peekLoop?.kill();
			sayTimer?.kill();
			angryTimer?.kill();
			tremble?.kill();
			scareTl?.kill();
			stopSound();
			void sndCtx?.close().catch(() => {});
			peekImg?.removeEventListener('click', touch);
			peekAngry?.removeEventListener('click', touch);
			window.removeEventListener('resize', onResize);
			hovers.forEach((off) => off());
			ctx.revert();
		};
	});
</script>

<div class="scare" use:portal bind:this={scareEl} aria-hidden="true">
	<img class="scare__img" bind:this={scareImg} src="/maskot/scare.webp" alt="" width="1100" height="1070" draggable="false" />
</div>

<div class="hero-frame" bind:this={frameEl}>
	<section class="hero" id="top">
		<h1 class="hero__title">
			{#each headline as line}
				<span class="hero__line">
					{#each line as word}<span class="hero__word">{word}</span>{' '}{/each}
				</span>
			{/each}
		</h1>

		<div class="hero__fan" bind:this={fanEl} aria-hidden="true">
			{#each cards as card, i}
				<div class="hero__card" style:z-index={i + 1}>
					<img src={card.src} alt="" width="480" height="480" draggable="false" />
					{#if card.tag}<span class="hero__tag">{card.tag}</span>{/if}
					{#if i === PEEK_CARD}
						<span class="hero__peek">
							<span class="hero__peek-body">
								<img class:is-hidden={playing} src="/maskot/peek.webp" alt="" width="640" height="465" draggable="false" />
								{#if useVideo}
									<video
										class="hero__peek-video"
										class:is-on={playing}
										src="/maskot/peek.webm"
										autoplay
										muted
										loop
										playsinline
										onplaying={() => (playing = true)}
									></video>
								{/if}
							</span>
							<img class="hero__peek-angry" src="/maskot/peek-angry.webp" alt="" width="720" height="647" draggable="false" />
							<span class="hero__say"></span>
							{#each { length: PUFFS } as _}<span class="hero__puff"></span>{/each}
						</span>
					{/if}
				</div>
			{/each}
		</div>

		<p class="hero__sub hero__fade">
			Full-stack developer from East Kalimantan. I build web apps from idea to deployment.
		</p>
		<div class="hero__cta hero__fade">
			<a class="hero__button" href="#projects" onclick={goProjects} data-cursor-text="SCROLL">The Projects</a>
			<button type="button" class="hero__link" onclick={openResumeModal} data-cursor-text="OPEN">Resume</button>
		</div>
	</section>
</div>

<style>
	.scare {
		position: fixed;
		inset: 0;
		z-index: 99995;
		display: grid;
		place-items: center;
		background: rgba(2, 3, 8, 0.93);
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.scare__img {
		display: block;
		width: min(96vw, 96svh * 1.028);
		height: auto;
		user-select: none;
	}
	.hero-frame {
		position: relative;
		height: 100vh;
		height: 100svh;
	}
	.hero {
		position: relative;
		z-index: 1;
		height: 100%;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		padding: 4rem 0 clamp(3rem, 11vh, 7.5rem);
		text-align: center;
		background: var(--white);
		color: var(--black);
	}
	.hero__title {
		margin: 0;
		padding: 0 1rem;
		font-family: var(--ff-body);
		font-weight: 500;
		font-size: clamp(2.5rem, min(6.4vw, 10vh), 5.9rem);
		line-height: 1.04;
		letter-spacing: -0.035em;
	}
	.hero__line {
		display: block;
	}
	.hero__word {
		display: inline-block;
	}
	.hero__fan {
		--card: min(17.5vw, 26vh, 250px);
		position: relative;
		width: 100%;
		height: calc(var(--card) * 1.38);
		margin: clamp(0.5rem, 2.5vh, 1.75rem) 0 clamp(0.75rem, 3vh, 2rem);
	}
	.hero__card {
		position: absolute;
		left: 50%;
		top: 50%;
		width: var(--card);
		height: var(--card);
		margin: calc(var(--card) / -2) 0 0 calc(var(--card) / -2);
		border-radius: calc(var(--card) * 0.08);
		box-shadow: 0 10px 28px rgba(10, 10, 10, var(--shadow, 0.18));
	}
	.hero__card img {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: inherit;
		user-select: none;
	}
	/* Di dalam kartu dengan z-index -1: tampil di atas bayangan kartu, tapi tertutup gambarnya. */
	.hero__peek {
		position: absolute;
		left: 34%;
		bottom: calc(100% - 2px);
		z-index: -1;
		width: 46%;
		pointer-events: none;
	}
	.hero__peek-body {
		position: relative;
		display: block;
	}
	/* opacity, bukan visibility: gambar tetap jadi sasaran klik di bawah video. */
	.hero__peek img.is-hidden {
		opacity: 0;
	}
	/* Kanvas video 648x470 dengan gambar 640x465 di tengah, 4px dari atas. */
	.hero__peek-video {
		position: absolute;
		left: -0.625%;
		top: -0.86%;
		width: 101.25%;
		max-width: none;
		height: 101.075%;
		opacity: 0;
		pointer-events: none;
	}
	.hero__peek-video.is-on {
		opacity: 1;
	}
	.hero__peek img {
		display: block;
		width: 100%;
		height: auto;
		pointer-events: auto;
		cursor: pointer;
		user-select: none;
	}
	/* Wajah marah menimpa wajah normal; telapaknya sejajar dengan tepi kartu dan lebarnya lebih besar karena ada api. */
	.hero__peek .hero__peek-angry {
		position: absolute;
		left: -12%;
		bottom: 0;
		width: 124%;
		height: auto;
		opacity: 0;
		pointer-events: auto;
		cursor: pointer;
	}
	.hero__puff {
		position: absolute;
		left: 50%;
		top: 40%;
		width: 22px;
		height: 22px;
		margin: -11px 0 0 -11px;
		border-radius: 50%;
		background: var(--white);
		border: 2px solid var(--black);
		opacity: 0;
		pointer-events: none;
	}
	.hero__say:global(.is-angry) {
		background: #1d3dff;
		color: #fff;
	}
	.hero__say {
		position: absolute;
		left: 62%;
		bottom: 78%;
		padding: 0.4rem 0.75rem;
		border-radius: 0.9rem;
		background: var(--black);
		color: var(--fg-dark);
		font-family: var(--ff-body);
		font-size: 0.82rem;
		font-weight: 600;
		white-space: nowrap;
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.hero__say::after {
		content: '';
		position: absolute;
		left: 14%;
		bottom: -4px;
		width: 9px;
		height: 9px;
		background: inherit;
		rotate: 45deg;
	}
	.hero__tag {
		position: absolute;
		top: -14px;
		left: 50%;
		translate: -50% 0;
		padding: 0.3rem 0.65rem;
		border-radius: 99px;
		background: var(--black);
		color: var(--fg-dark);
		font-family: var(--ff-body);
		font-size: 0.72rem;
		font-weight: 600;
		white-space: nowrap;
	}
	.hero__tag::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: -3px;
		width: 7px;
		height: 7px;
		background: inherit;
		rotate: 45deg;
		translate: -50% 0;
	}
	.hero__sub {
		max-width: 31rem;
		margin: 0;
		padding: 0 1.25rem;
		font-family: var(--ff-body);
		font-size: clamp(0.95rem, 1.2vw, 1.05rem);
		line-height: 1.55;
		color: var(--ink-soft);
	}
	.hero__cta {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		margin-top: 1.4rem;
	}
	.hero__button,
	.hero__link {
		font-family: var(--ff-body);
		font-size: 0.92rem;
		font-weight: 600;
		text-decoration: none;
		cursor: pointer;
	}
	.hero__button {
		padding: 0.8rem 1.35rem;
		border-radius: 99px;
		background: var(--black);
		color: var(--fg-dark);
	}
	.hero__link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--black);
	}

	@media (max-height: 720px) {
		.hero {
			padding: 5rem 0 3rem;
		}
	}

	@media (max-width: 640px) {
		.hero__fan {
			--card: 31vw;
		}
		.hero__tag {
			font-size: 0.62rem;
		}
	}

	/* Disembunyikan sebelum hydrate supaya tidak berkedip sebelum intro jalan. */
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		.hero__word,
		.hero__card,
		.hero__tag,
		.hero__fade {
			opacity: 0;
		}
	}
</style>
