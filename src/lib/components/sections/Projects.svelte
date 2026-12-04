<script lang="ts">
  import { onMount } from "svelte";
  import { gsap } from "gsap";
  import { ScrollTrigger } from "gsap/ScrollTrigger";
  import { projectsByGroup } from "$lib/data/project";
  import { slideRail } from "$lib/groupRail";

  const PREVIEW_COUNT = 3;

  let sectionEl: HTMLElement;

  onMount(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      sectionEl.querySelectorAll<HTMLElement>(".row").forEach((row, i) => {
        slideRail(row, row.querySelector<HTMLElement>(".row__rail")!, i % 2 === 1, (rect, vh) => ({
          enter: (vh - rect.top) / (vh * 0.45),
          leave: (vh * 0.3 - rect.bottom) / (vh * 0.3),
        }));

        gsap.fromTo(
          row.querySelectorAll(".thumb"),
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.12,
            ease: "none",
            scrollTrigger: { trigger: row, start: "top 90%", end: "top 45%", scrub: true },
          },
        );
      });
    }, sectionEl);

    return () => ctx.revert();
  });
</script>

<section class="projects" id="projects" bind:this={sectionEl}>
  <h2 class="projects__title">PROJECTS<span class="cursor" aria-hidden="true">_</span></h2>

  {#each projectsByGroup as group, i}
    <div class="row" class:row--mirror={i % 2 === 1}>
      <div class="row__rail">
        <h3>{group.title[0]}<br />{group.title[1]}</h3>
        <a href="/projects#{group.id}" aria-label="See {group.title.join(' ').toLowerCase()}">See</a>
      </div>
      <ul class="row__thumbs">
        {#each group.projects.slice(0, PREVIEW_COUNT) as project}
          <li class="thumb">
            <a href="/projects#{group.id}">
              <span class="thumb__shot">
                <img src={project.thumb} alt="" loading="lazy" decoding="async" />
              </span>
              <span class="thumb__name">{project.title}</span>
            </a>
          </li>
        {/each}
      </ul>
    </div>
  {/each}

  <div class="projects__all">
    <a href="/projects">See All Projects</a>
  </div>
</section>

<style>
  .projects {
    position: relative;
    z-index: 3;
    overflow: hidden;
    background: var(--white);
    color: var(--black);
    padding-top: clamp(4rem, 12vh, 7rem);
  }
  .projects__title,
  h3 {
    margin: 0;
    font-family: var(--ff-display);
    font-weight: 400;
    line-height: 0.92;
  }
  .projects__title {
    text-align: center;
    font-size: clamp(4rem, 10vw, 8rem);
    padding-bottom: clamp(2rem, 6vh, 3.5rem);
  }
  .cursor {
    display: inline-block;
    animation: projects-blink 1s step-end infinite;
  }

  @keyframes projects-blink {
    50% {
      opacity: 0;
    }
  }
  .row {
    display: grid;
    grid-template-columns: 20% 80%;
    overflow: hidden;
  }
  .row--mirror {
    grid-template-columns: 80% 20%;
  }
  .row__rail {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
    gap: 1.5rem;
    padding: 2rem 1.4vw;
    background: var(--black);
    color: var(--fg-dark);
  }
  .row--mirror .row__rail {
    order: 2;
  }
  h3 {
    font-size: clamp(1.45rem, 3.4vw, 3.4rem);
  }
  .row__rail a {
    color: inherit;
    font-family: var(--ff-mono);
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-decoration: none;
    border-bottom: 1px solid rgba(241, 241, 239, 0.4);
    padding-bottom: 3px;
  }
  .row__rail a:hover {
    border-bottom-color: var(--fg-dark);
  }
  .row__thumbs {
    list-style: none;
    margin: 0;
    padding: clamp(2rem, 6vh, 3.5rem) clamp(1rem, 4vw, 4rem);
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-content: center;
    gap: clamp(0.75rem, 1.8vw, 1.75rem);
    min-width: 0;
  }
  .thumb a {
    display: block;
    color: inherit;
    text-decoration: none;
  }
  .thumb__shot {
    display: block;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: var(--accent-ph);
    box-shadow: 0 16px 32px rgba(10, 10, 10, 0.1);
  }
  .thumb__shot img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.4s ease;
  }
  .thumb a:hover img {
    transform: scale(1.04);
  }
  .thumb__name {
    display: block;
    margin-top: 0.7rem;
    font-family: var(--ff-display);
    font-size: clamp(1rem, 1.6vw, 1.5rem);
  }
  .projects__all {
    text-align: center;
    padding: clamp(3.5rem, 10vh, 6rem) 1.5rem;
  }
  .projects__all a {
    display: inline-block;
    padding: 0.85rem 1.75rem;
    background: var(--black);
    color: var(--white);
    font-family: var(--ff-mono);
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-decoration: none;
  }
  .projects__all a:hover {
    background: var(--accent-ph);
  }

  @media (max-width: 599px) {
    .row,
    .row--mirror {
      grid-template-columns: 1fr;
    }
    .row--mirror .row__rail {
      order: 0;
    }
    .row__rail {
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem;
    }
    h3 {
      font-size: 1.8rem;
    }
    .row__thumbs {
      gap: 0.6rem;
      padding: 1.25rem 1.25rem 2.25rem;
    }
    .thumb__name {
      font-size: 0.85rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .cursor {
      animation: none;
    }
  }
</style>
