<script lang="ts">
	import { planAnchor } from '$lib/data/jasa';
	import { services } from '$lib/data/layanan';
	import { reveal } from '../reveal';
	import LayananSketsa from './LayananSketsa.svelte';
</script>

<section class="lay jz-section jz-wrap" id="layanan" aria-labelledby="layanan-title">
	<header class="head" use:reveal>
		<h2 class="jz-title" id="layanan-title">Usahamu butuh yang mana?</h2>
		<p class="jz-lede">Pilih masalah yang paling terasa. Rincian dan harganya ada di bawah.</p>
	</header>

	<ul class="list">
		{#each services as s, i (s.name)}
			<li class="item" use:reveal>
				<div class="item__text">
					<h3 class="item__q">{s.question}</h3>
					<p class="item__outcome">{s.outcome}</p>
					<a class="pick" href={`#${planAnchor(s.name)}`}>
						<span class="pick__name">{s.name}</span>
						<span class="pick__price">{s.priceNote}</span>
						<span class="pick__go">
							Lihat rincian
							<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" aria-hidden="true">
								<path
									d="M12 5v14m-6-6 6 6 6-6"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>
							</svg>
						</span>
					</a>
				</div>
				<LayananSketsa kind={i} />
			</li>
		{/each}
	</ul>
</section>

<style>
	.head {
		display: grid;
		gap: 1rem;
		margin-bottom: clamp(2rem, 4vw, 3.5rem);
	}
	@media (min-width: 64rem) {
		.head {
			grid-template-columns: minmax(0, 1fr) minmax(0, 22rem);
			align-items: end;
			gap: 3rem;
		}
	}

	.item {
		display: grid;
		gap: 1.5rem;
		padding-block: 2rem;
		border-top: 2px solid var(--jz-ink);
	}
	.item:last-child {
		padding-bottom: 0;
	}
	@media (min-width: 52rem) {
		.item {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			gap: clamp(2rem, 6vw, 5rem);
			padding-block: 2.5rem;
		}
	}
	.item__text {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1rem;
	}
	/* Di HP ilustrasi naik ke antara penjelasan dan harga. */
	@media (max-width: 51.999rem) {
		.item {
			gap: 1rem;
		}
		.item__text {
			display: contents;
		}
		.item :global(.stage) {
			order: 1;
		}
		.pick {
			order: 2;
		}
	}
	.item__q {
		max-width: 18ch;
		font-size: clamp(1.75rem, 3.6vw, 2.9rem);
		line-height: 1.06;
	}
	.item__outcome {
		max-width: 32rem;
		font-size: 1.1rem;
		line-height: 1.5;
	}

	.pick {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.15rem 1.5rem;
		align-self: stretch;
		margin-top: auto;
		padding: 1rem 1.25rem;
		border: 1px solid var(--jz-rule-strong);
		border-radius: var(--jz-radius);
		background: var(--jz-surface);
		transition:
			background 150ms ease,
			color 150ms ease,
			border-color 150ms ease;
	}
	.pick__name {
		font-size: 0.95rem;
		color: var(--jz-muted);
	}
	.pick__price {
		grid-column: 1;
		color: var(--jz-ink);
		font-size: 1.35rem;
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.25;
	}
	.pick__go {
		grid-column: 2;
		grid-row: 1 / span 2;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--jz-ink);
		font-size: 0.9rem;
		font-weight: 500;
	}
	@media (max-width: 24rem) {
		.pick__go {
			font-size: 0;
		}
		.pick__go svg {
			width: 1.25rem;
			height: 1.25rem;
		}
	}
	.pick:hover,
	.pick:focus-visible {
		border-color: var(--jz-ink);
		background: var(--jz-ink);
	}
	.pick:hover span,
	.pick:focus-visible span {
		color: #fff;
	}
</style>
