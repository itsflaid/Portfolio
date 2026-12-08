<script lang="ts">
  import { onMount } from "svelte";
  import { afterNavigate } from "$app/navigation";
  import { gsap } from "gsap";
  import { ScrollTrigger } from "gsap/ScrollTrigger";
  import Nav from "$lib/components/Nav.svelte";
  import ProjectCard from "$lib/components/ProjectCard.svelte";
  import ArchiveClose from "$lib/components/sections/ArchiveClose.svelte";
  import ScrollHint from "$lib/components/ScrollHint.svelte";
  import CaseStudyModal from "$lib/components/modals/CaseStudyModal.svelte";
  import TechModal from "$lib/components/modals/TechModal.svelte";
  import PreviewLightbox from "$lib/components/modals/PreviewLightbox.svelte";
  import { projectsByGroup } from "$lib/data/project";
  import { SITE } from "$lib/data/site";
  import { SITE_URL, OG_IMAGE, absoluteUrl, serializeJsonLd } from "$lib/seo";
  import { registerCaseStudyClose } from "$lib/caseStudy";
  import { registerTechModalClose } from "$lib/techModal";
  import { registerPreviewLightboxClose } from "$lib/previewLightbox";
  import { setupPreviewVideos, type PreviewController } from "$lib/preview";
  import { getLenis } from "$lib/scroll";
  import { slideRail } from "$lib/groupRail";
  const pageTitle = "Projects Archive — Muhammad Fadil (Flaid)";
  const pageDescription =
    "The full project archive of Muhammad Fadil / Flaid — developer tools, fullstack apps, competition entries, and academic projects.";
  const canonical = absoluteUrl("projects");

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: pageTitle,
    description: pageDescription,
    isPartOf: { "@id": `${SITE_URL}#website` },
    inLanguage: "en",
  };

  const titleCase = (words: string[]) =>
    words.map((w) => w[0] + w.slice(1).toLowerCase()).join(" ");

  let pageEl: HTMLElement;
  let outroEl: HTMLElement;
  let outroLine1El: HTMLElement;
  let outroLine2El: HTMLElement;
  let outroSubEl: HTMLElement;
  let outroCtaEl: HTMLElement;

  let previews: PreviewController | null = null;

  // offsetTop dipakai supaya posisi tidak ikut bergeser oleh transform GSAP.
  function docTop(el: HTMLElement) {
    let top = 0;
    let node: HTMLElement | null = el;
    while (node) {
      top += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    return top;
  }

  // Kartu pertama mulai bergerak tepat saat rail selesai masuk. Kartu lain memakai
  // jarak (lead), geseran (shift), dan rentang scroll (range) yang sama persis.
  function motionOf(group: HTMLElement) {
    const vh = window.innerHeight;
    const first = group.querySelector<HTMLElement>(".project")!;
    const rail = group.querySelector<HTMLElement>(".group__rail")!;
    const stacked = rail.offsetWidth >= group.offsetWidth;
    const lead = docTop(first) - docTop(group);
    const rest = stacked ? rail.offsetHeight + 16 : vh * 0.18;
    return { lead, shift: Math.max(vh - lead, vh * 0.2), range: Math.max(lead - rest, vh * 0.3) };
  }

  // Mendarat saat kartu pertama sudah tampil penuh, bukan di awal grup yang masih kosong.
  function landingOf(group: HTMLElement) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return docTop(group) + (reduceMotion ? 0 : motionOf(group).range);
  }

  function goToGroup(id: string, immediate = false) {
    const group = pageEl.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!group) return;
    const y = landingOf(group);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, immediate ? { immediate: true, force: true } : { duration: 1.2 });
    else window.scrollTo({ top: y });
  }

  function jump(e: MouseEvent, id: string) {
    e.preventDefault();
    history.replaceState(history.state, "", `#${id}`);
    goToGroup(id);
  }

  // SvelteKit masih scroll ke hash sesaat setelah navigasi (termasuk saat mengatur fokus),
  // jadi pendaratannya ditunda sedikit supaya tidak ditimpa.
  afterNavigate(() => {
    if (!location.hash) return;
    document.fonts.ready.then(() => {
      let landedAt: number | null = null;
      const land = () => {
        // jangan tarik balik pengunjung yang sudah mulai scroll sendiri
        if (!pageEl || (landedAt !== null && Math.abs(window.scrollY - landedAt) > 2)) return;
        ScrollTrigger.refresh();
        goToGroup(location.hash.slice(1), true);
        landedAt = window.scrollY;
      };
      setTimeout(land, 200);
      // koreksi sekali lagi kalau layout masih bergeser setelah font halaman ini termuat
      setTimeout(land, 700);
    });
  });

  onMount(() => {
    gsap.registerPlugin(ScrollTrigger);

    previews = setupPreviewVideos(pageEl);
    registerCaseStudyClose(() => previews?.resume());
    registerTechModalClose(() => previews?.resume());
    registerPreviewLightboxClose(() => previews?.resume());

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set([outroLine1El, outroLine2El], { y: "0%" });
        gsap.set([outroSubEl, outroCtaEl], { opacity: 1 });
        return;
      }

      gsap
        .timeline({
          scrollTrigger: {
            trigger: outroEl,
            start: "top 80%",
            end: "bottom top",
            toggleActions: "restart reverse restart reverse",
          },
        })
        .fromTo(outroLine1El, { y: "105%" }, { y: "0%", duration: 0.6, ease: "power2.out" }, 0)
        .fromTo(outroLine2El, { y: "105%" }, { y: "0%", duration: 0.6, ease: "power2.out" }, 0.12)
        .fromTo(outroSubEl, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 0.3)
        .fromTo(outroCtaEl, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 0.5);

      pageEl.querySelectorAll<HTMLElement>(".group").forEach((group, i) => {
        const cards = Array.from(group.querySelectorAll<HTMLElement>(".project"));
        const lastCard = cards[cards.length - 1];

        slideRail(group, group.querySelector<HTMLElement>(".group__rail")!, i % 2 === 1, (rect, vh) => {
          // grup pertama sudah terlihat saat halaman dibuka, jadi rail mulai dari posisi awalnya
          const startTop = Math.min(vh, rect.top + window.scrollY);
          // Rail baru mulai menutup setelah kartu project terakhir sampai di tengah viewport.
          const lastRect = lastCard?.getBoundingClientRect();
          const lastCenter = lastRect ? lastRect.top + lastRect.height / 2 : rect.bottom;
          const leaveStart = vh * 0.35;
          const leaveEnd = vh * 0.05;
          return {
            enter: (startTop - rect.top) / startTop,
            leave: (leaveStart - lastCenter) / (leaveStart - leaveEnd),
          };
        });

        const start = (card: HTMLElement) => docTop(card) - motionOf(group).lead;

        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0, scale: 0.94, y: () => motionOf(group).shift },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: group,
                start: () => start(card),
                end: () => start(card) + motionOf(group).range,
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        });
      });
    }, pageEl);

    let cancelled = false;
    document.fonts.ready.then(() => {
      requestAnimationFrame(() => {
        if (cancelled) return;
        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      previews?.destroy();
      previews = null;
      ctx.revert();
    };
  });
</script>

<svelte:head>
  <title>{pageTitle}</title>
  <meta name="description" content={pageDescription} />
  <link rel="canonical" href={canonical} />

  <meta property="og:type" content="website" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content={pageTitle} />
  <meta property="og:description" content={pageDescription} />
  <meta property="og:url" content={canonical} />
  <meta property="og:image" content={OG_IMAGE.url} />
  <meta property="og:image:width" content={String(OG_IMAGE.width)} />
  <meta property="og:image:height" content={String(OG_IMAGE.height)} />
  <meta property="og:image:alt" content={OG_IMAGE.alt} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={pageTitle} />
  <meta name="twitter:description" content={pageDescription} />
  <meta name="twitter:image" content={OG_IMAGE.url} />
  <meta name="twitter:image:alt" content={OG_IMAGE.alt} />

  {@html `<script type="application/ld+json">${serializeJsonLd(collectionLd)}</script>`}
</svelte:head>

<Nav />

<main class="archive" bind:this={pageEl}>
  <ScrollHint />
  <header class="archive__intro">
    <h1>Projects<span class="cursor" aria-hidden="true">_</span></h1>
    <nav aria-label="Project groups">
      {#each projectsByGroup as group}
        <a href="#{group.id}" onclick={(e) => jump(e, group.id)}>{titleCase(group.title)}</a>
      {/each}
    </nav>
  </header>

  {#each projectsByGroup as group, i}
    <section class="group" class:group--mirror={i % 2 === 1} id={group.id}>
      <div class="group__rail">
        <span class="group__count">0{i + 1} / 0{projectsByGroup.length}</span>
        <h2>{titleCase([group.title[0]])}<br />{titleCase([group.title[1]])}</h2>
        <p>{group.desc}</p>
      </div>
      <ul class="group__list">
        {#each group.projects as project}
          <ProjectCard {project} onPreviewPause={() => previews?.pause()} />
        {/each}
      </ul>
    </section>
  {/each}

  <div class="archive__outro" bind:this={outroEl}>
    <div class="outro__content">
      <h2 class="outro__heading">
        <span class="line-mask"
          ><span class="line" bind:this={outroLine1El}>Smaller</span></span
        >
        <span class="line-mask"
          ><span class="line" bind:this={outroLine2El}>builds_</span></span
        >
      </h2>
      <p class="outro__sub" bind:this={outroSubEl}>
        Coursework, experiments, and quick projects — all on GitHub.
      </p>
      <a
        class="outro__cta-ghost"
        href={SITE.github}
        target="_blank"
        rel="noopener noreferrer"
        bind:this={outroCtaEl}
      >
        Browse GitHub →
      </a>
    </div>
  </div>
</main>

<ArchiveClose />
<CaseStudyModal />
<TechModal />
<PreviewLightbox />

<style>
  .archive {
    position: relative;
    background: var(--white);
    color: var(--black);
    z-index: 3;
    overflow: clip;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    padding: clamp(6rem, 12vh, 8rem) 0 clamp(2rem, 6vh, 3.5rem);
  }



  .outro__content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(1.25rem, 3vh, 2rem);
    text-align: center;
    padding: 0 1.5rem;
  }
  .outro__heading {
    margin: 0;
    font-family: var(--ff-body);
    font-weight: 500;
    line-height: 1.04;
    letter-spacing: -0.035em;
    font-size: clamp(2.2rem, 5.6vw, 4.4rem);
  }
  .line-mask { display: block; overflow: hidden; }
  .line { display: block; transform: translateY(105%); }


  .archive__outro {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: clamp(4rem, 10vh, 7rem) 1.5rem;
  }
  .outro__sub {
    margin: 0;
    font-family: var(--ff-body);
    font-size: clamp(0.85rem, 1.1vw, 1rem);
    color: var(--gray);
    max-width: 52ch;
  }
  .outro__cta-ghost {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 1.5rem;
    background: transparent;
    color: var(--black);
    border: 1px solid rgba(10, 10, 10, 0.35);
    font-family: var(--ff-mono);
    font-size: 0.78rem;
    letter-spacing: 0.08em;
    text-decoration: none;
    transition:
      transform 0.3s cubic-bezier(0.2, 0.6, 0.2, 1),
      background 0.3s ease,
      color 0.3s ease,
      border-color 0.3s ease;
  }
  .outro__cta-ghost:hover {
    background: var(--black);
    color: var(--white);
    border-color: var(--black);
    transform: translateY(-2px);
  }

  .archive__intro {
    text-align: center;
    padding: 0 1.5rem clamp(2.5rem, 7vh, 4rem);
  }
  .archive__intro h1,
  .group__rail h2 {
    margin: 0;
    font-family: var(--ff-body);
    font-weight: 500;
    line-height: 1.05;
    letter-spacing: -0.03em;
    font-size: clamp(1.4rem, 2.8vw, 2.7rem);
  }
  .archive__intro h1 {
    font-size: clamp(3rem, 7vw, 5.6rem);
    font-weight: 500;
    letter-spacing: -0.035em;
   }
  .archive__intro h1 .cursor {
    display: inline-block;
    animation: archive-blink 1s step-end infinite;
  }

  @keyframes archive-blink {
    50% {
      opacity: 0;
    }
  }
  .archive__intro nav {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem 3rem;
    margin-top: 1.75rem;
  }
  .archive__intro a {
    color: inherit;
    text-decoration: none;
    font-family: var(--ff-body);
    font-size: 1.05rem;
    letter-spacing: -0.01em;
    font-weight: 600;
   }
  .archive__intro a:hover {
    opacity: 0.55;
  }

  /* overflow clip, bukan hidden, supaya sticky tetap jalan */
  .group {
    display: grid;
    grid-template-columns: 20% 80%;
    align-items: start;
    overflow: clip;
    min-height: 100vh;
  }
  .group--mirror {
    grid-template-columns: 80% 20%;
  }
  .group__rail {
    grid-column: 1;
    grid-row: 1;
    position: sticky;
    top: 0;
    z-index: 2;
    height: 100vh;
    height: 100svh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1.2rem;
    padding: 0 1.4vw;
    background: var(--black);
    color: var(--fg-dark);
  }
  .group__rail h2 {
    font-size: clamp(1.4rem, 2.8vw, 2.7rem);
  }
  .group__rail p {
    margin: 0;
    font-family: var(--ff-body);
    font-size: clamp(0.75rem, 1.05vw, 1rem);
    line-height: 1.55;
    color: var(--gray-light);
  }
  .group__count {
    font-family: var(--ff-mono);
    font-size: 0.75rem;
    color: var(--gray);
  }
  .group__list {
    grid-column: 2;
    grid-row: 1;
    container-type: inline-size;
    list-style: none;
    margin: 0;
    /* ruang atas menentukan kapan kartu pertama mulai naik */
    padding: 75vh 0 clamp(3rem, 10vh, 6rem);
    padding-top: 75svh;
    display: flex;
    flex-direction: column;
    gap: clamp(5rem, 14vh, 8rem);
    min-width: 0;
  }
  .group__list :global(.project) {
    min-height: 24rem;
    padding-block: 0;
  }
  .group--mirror .group__rail {
    grid-column: 2;
  }
  .group--mirror .group__list {
    grid-column: 1;
  }

  @container (max-width: 860px) {
    .group__list :global(.project) {
      min-height: 0;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      margin-inline: 1.5rem;
    }
    .group__list :global(.project__info) {
      margin-top: 0;
    }
  }

  @media (max-width: 599px) {
    .group,
    .group--mirror {
      display: block;
    }
    .group__rail {
      height: auto;
      gap: 0.4rem;
      padding: 4.5rem 1.25rem 1rem;
    }
    .group__rail h2 {
      font-size: 1.8rem;
    }
    .group__rail p {
      font-size: 0.8rem;
    }
    .group__list {
      padding: 50svh 0 2.5rem;
    }
    .group__list :global(.project) {
      margin-inline: 1.25rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .group__list {
      padding-top: 3rem;
    }
    .archive__intro h1 .cursor {
      animation: none;
    }
  }
</style>
