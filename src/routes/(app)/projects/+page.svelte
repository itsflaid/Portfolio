<script lang="ts">
  import { onMount } from "svelte";
  import { gsap } from "gsap";
  import { ScrollTrigger } from "gsap/ScrollTrigger";
  import Nav from "$lib/components/Nav.svelte";
  import ProjectCard from "$lib/components/ProjectCard.svelte";
  import ArchiveClose from "$lib/components/sections/ArchiveClose.svelte";
  import CaseStudyModal from "$lib/components/modals/CaseStudyModal.svelte";
  import TechModal from "$lib/components/modals/TechModal.svelte";
  import { projectsByGroup } from "$lib/data/project";
  import { SITE } from "$lib/data/site";
  import { SITE_URL, OG_IMAGE, absoluteUrl, serializeJsonLd } from "$lib/seo";
  import { registerCaseStudyClose } from "$lib/caseStudy";
  import { registerTechModalClose } from "$lib/techModal";
  import { setupPreviewVideos, type PreviewController } from "$lib/preview";
  import { getLenis, scrollToTarget } from "$lib/scroll";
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

  let pageEl: HTMLElement;
  let outroEl: HTMLElement;
  let outroLine1El: HTMLElement;
  let outroLine2El: HTMLElement;
  let outroSubEl: HTMLElement;
  let outroCtaEl: HTMLElement;

  let previews: PreviewController | null = null;

  function jump(e: MouseEvent, id: string) {
    e.preventDefault();
    history.replaceState(history.state, "", `#${id}`);
    scrollToTarget(`#${id}`);
  }

  onMount(() => {
    gsap.registerPlugin(ScrollTrigger);

    previews = setupPreviewVideos(pageEl);
    registerCaseStudyClose(() => previews?.resume());
    registerTechModalClose(() => previews?.resume());

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Posisi dokumen dihitung dari offsetTop supaya tidak terpengaruh transform GSAP.
    // Dengan begitu titik trigger tetap stabil meskipun kartu sedang dianimasikan.
    const docTop = (el: HTMLElement) => {
      let top = 0;
      let node: HTMLElement | null = el;
      while (node) {
        top += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return top;
    };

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
          const leaveStart = vh * 0.5;
          const leaveEnd = vh * 0.1;
          return {
            enter: (startTop - rect.top) / startTop,
            leave: (leaveStart - lastCenter) / (leaveStart - leaveEnd),
          };
        });

        // Semua kartu memakai jarak dan rentang masuk yang sama supaya jarak antar kartu
        // tetap konsisten selama animasi, jadi kartu berikutnya tidak bisa menabrak yang di atas.
        const enterDistance = () => window.innerHeight * 0.7;
        const enterRange = () => window.innerHeight * 0.5;
        const groupTop = () => docTop(group);

        cards.forEach((card) => {
          // Mulai masuk saat kartu mendekati bawah viewport, tapi tidak pernah sebelum
          // rail hitam selesai masuk (tepi atas grup sampai di tepi atas viewport).
          const start = () => Math.max(groupTop(), docTop(card) - window.innerHeight * 0.95);
          const end = () => start() + enterRange();

          gsap.fromTo(
            card,
            {
              opacity: 0,
              scale: 0.92,
              y: enterDistance,
            },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: group,
                start,
                end,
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
        const target = location.hash && pageEl.querySelector<HTMLElement>(location.hash);
        if (!target) return;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
        else target.scrollIntoView();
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
  <header class="archive__intro">
    <h1>PROJECTS<span class="cursor" aria-hidden="true">_</span></h1>
    <nav aria-label="Project groups">
      {#each projectsByGroup as group}
        <a href="#{group.id}" onclick={(e) => jump(e, group.id)}>{group.title.join(" ")}</a>
      {/each}
    </nav>
  </header>

  {#each projectsByGroup as group, i}
    <section class="group" class:group--mirror={i % 2 === 1} id={group.id}>
      <div class="group__rail">
        <span class="group__count">0{i + 1} / 0{projectsByGroup.length}</span>
        <h2>{group.title[0]}<br />{group.title[1]}</h2>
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
          ><span class="line" bind:this={outroLine1El}>SMALLER</span></span
        >
        <span class="line-mask"
          ><span class="line" bind:this={outroLine2El}>BUILDS_</span></span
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
    font-family: var(--ff-display);
    font-weight: 400;
    line-height: 0.95;
    letter-spacing: 0.01em;
    font-size: clamp(2.6rem, 7vw, 5.5rem);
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
    font-family: var(--ff-display);
    font-weight: 400;
    line-height: 0.92;
  }
  .archive__intro h1 {
    font-size: clamp(4rem, 10vw, 8rem);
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
    font-family: var(--ff-display);
    font-size: 1.4rem;
    letter-spacing: 0.03em;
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
    font-size: clamp(1.45rem, 3.5vw, 4rem);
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
    /* Beri ruang di atas supaya kartu pertama baru muncul setelah rail hitam selesai masuk,
       dan mulai dari bawah viewport (bukan muncul di tengah). */
    padding: clamp(5rem, 34vh, 18rem) 0 clamp(3rem, 10vh, 6rem);
    display: flex;
    flex-direction: column;
    gap: clamp(3rem, 10vh, 7rem);
    min-width: 0;
  }
  .group--mirror .group__rail {
    grid-column: 2;
  }
  .group--mirror .group__list {
    grid-column: 1;
  }

  @container (max-width: 860px) {
    .group__list :global(.project) {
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
      padding: 1.25rem 0 2.5rem;
    }
    .group__list :global(.project) {
      margin-inline: 1.25rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .archive__intro h1 .cursor {
      animation: none;
    }
  }
</style>
