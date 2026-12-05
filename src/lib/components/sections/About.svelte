<script lang="ts">
	// Tiap cerita diambil dari studi kasus proyeknya.
	const stories = [
		{
			id: 'chatme',
			name: 'ChatMe',
			text: 'I kept using WhatsApp to remember tasks and errands, so I built a chat made for notes.'
		},
		{
			id: 'dailyfit',
			name: 'DailyFit',
			text: 'My workout lists kept piling up in chats, so I built one place to plan and track them.'
		},
		{
			id: 'devnote',
			name: 'DevNote',
			text: 'I kept reopening old projects to copy code, so I built a home for my snippets.'
		},
		{
			id: 'devmap',
			name: 'DevMap',
			text: 'AI agents kept losing track of my codebase, so I built a tool that maps it for them.'
		}
	];

	const facts = [
		'Information Systems student, 5th semester',
		'Self-taught since late 2024',
		'Mostly TypeScript, Next.js, and PostgreSQL',
		'Based in Kutai Kartanegara, East Kalimantan'
	];

	let active: string | null = null;

	// Mouse sudah aktif lewat hover, jadi klik tidak boleh mematikannya lagi.
	const pick = (e: MouseEvent, id: string) => {
		const byMouse = (e as PointerEvent).pointerType === 'mouse';
		active = byMouse || active !== id ? id : null;
	};
</script>

<section class="about" id="about">
	<div class="about__inner">
		<div class="about__head">
			<h2>About me</h2>
			<p>I learn by building, and most of what I build starts with something that bothered me.</p>
		</div>

		<figure class="about__frame">
			<img
				class="about__photo"
				class:is-on={!active}
				src="/about/presenting.webp"
				alt="Muhammad Fadil during a presentation"
				loading="lazy"
				decoding="async"
			/>
			{#each stories as story}
				<img
					class="about__shot"
					class:is-on={active === story.id}
					src="/preview/image/{story.id}.webp"
					alt={active === story.id ? `${story.name} screenshot` : ''}
					loading="lazy"
					decoding="async"
				/>
			{/each}
		</figure>

		<ul class="about__stories">
			{#each stories as story}
				<li>
					<button
						type="button"
						aria-pressed={active === story.id}
						onclick={(e) => pick(e, story.id)}
						onpointerenter={(e) => e.pointerType === 'mouse' && (active = story.id)}
						onpointerleave={(e) => e.pointerType === 'mouse' && (active = null)}
					>
						<strong>{story.name}</strong>
						<span>{story.text}</span>
					</button>
					<img
						class="about__inline"
						src="/preview/image/{story.id}.webp"
						alt="{story.name} screenshot"
						loading="lazy"
						decoding="async"
					/>
				</li>
			{/each}
		</ul>

		<ul class="about__facts">
			{#each facts as fact}
				<li>{fact}</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.about {
		position: relative;
		z-index: 2;
		background: var(--black);
		color: var(--fg-dark);
		padding: clamp(5rem, 10vw, 8rem) clamp(1.1rem, 4vw, 3rem);
		font-family: var(--ff-body);
	}
	.about__inner {
		max-width: 74rem;
		margin: 0 auto;
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
		grid-template-areas:
			'head frame'
			'stories frame'
			'facts facts';
		grid-template-rows: auto 1fr auto;
		column-gap: clamp(2rem, 5vw, 5rem);
		row-gap: 2.5rem;
	}
	.about__head {
		grid-area: head;
	}
	h2 {
		margin: 0 0 1.25rem;
		font-weight: 500;
		font-size: clamp(2.6rem, 5.5vw, 4.8rem);
		line-height: 1.04;
		letter-spacing: -0.035em;
	}
	.about__head p {
		max-width: 30rem;
		margin: 0;
		font-size: clamp(1.15rem, 1.7vw, 1.45rem);
		line-height: 1.45;
		text-wrap: balance;
	}
	.about__frame {
		grid-area: frame;
		position: relative;
		align-self: center;
		width: 100%;
		aspect-ratio: 4 / 5;
		margin: 0;
		overflow: hidden;
		border-radius: 24px;
		background: #1c1c1a;
	}
	.about__frame img {
		position: absolute;
		opacity: 0;
		transition:
			opacity 0.35s ease,
			translate 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.about__frame img.is-on {
		opacity: 1;
		translate: 0 0;
	}
	.about__photo {
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* Screenshot ditampilkan utuh, tidak di-crop mengikuti bingkai potret. */
	.about__shot {
		top: 50%;
		left: 6%;
		width: 88%;
		height: auto;
		margin-top: -22%;
		border-radius: 10px;
		translate: 0 16px;
	}
	.about__stories,
	.about__facts {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.about__stories {
		grid-area: stories;
		align-self: end;
	}
	.about__stories button {
		display: grid;
		grid-template-columns: 6.5rem minmax(0, 1fr);
		gap: 1rem;
		width: 100%;
		padding: 1.1rem 0;
		border: 0;
		border-top: 1px solid rgba(241, 241, 239, 0.16);
		background: none;
		color: rgba(241, 241, 239, 0.6);
		font: inherit;
		line-height: 1.55;
		text-align: left;
		cursor: pointer;
		transition: color 0.25s;
	}
	.about__stories strong {
		color: var(--fg-dark);
		font-weight: 600;
	}
	.about__stories button[aria-pressed='true'] {
		color: var(--fg-dark);
		border-top-color: var(--fg-dark);
	}
	.about__inline {
		display: none;
	}
	.about__facts {
		grid-area: facts;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.75rem 2rem;
		margin-top: 1rem;
		color: rgba(241, 241, 239, 0.6);
		font-size: 0.95rem;
	}

	@media (max-width: 820px) {
		.about__inner {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas:
				'head'
				'frame'
				'stories'
				'facts';
			grid-template-rows: none;
		}
		.about__frame {
			aspect-ratio: 1;
		}
		/* Di layar sempit bingkainya sudah lewat saat daftar dibaca, jadi screenshot ikut tiap cerita. */
		.about__frame .about__shot {
			display: none;
		}
		.about__frame .about__photo {
			opacity: 1;
		}
		.about__inline {
			display: block;
			width: 100%;
			height: auto;
			margin-bottom: 1.25rem;
			border-radius: 12px;
		}
		.about__stories button {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.25rem;
			color: var(--fg-dark);
			cursor: default;
		}
		.about__facts {
			flex-direction: column;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.about__frame img {
			transition: none;
			translate: 0 0;
		}
	}
</style>
