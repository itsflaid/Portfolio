<script lang="ts">
  import { projectGroups, type GroupId } from "$lib/data/project";
  import { reveal } from "$lib/reveal";

  // Dibagi per kolom; di mobile urutannya dikembalikan lewat CSS order.
  const columns: GroupId[][] = [
    ["developer-tools", "competition"],
    ["fullstack", "academic"],
  ];

  const titleCase = (word: string) => word[0] + word.slice(1).toLowerCase();

  function groupOf(id: GroupId) {
    const index = projectGroups.findIndex((g) => g.id === id);
    const group = projectGroups[index];
    return { ...group, index, name: group.title.map(titleCase).join(" ") };
  }
</script>

<section class="projects" id="projects">
  <h2 class="projects__title">Projects</h2>

  <div class="projects__grid">
    {#each columns as column}
      <div class="projects__col">
        {#each column.map(groupOf) as group}
          <div class="projects__item" style:order={group.index} use:reveal>
            <a class="card" href="/projects#{group.id}">
              <span class="card__shot">
                <img
                  src="/preview/group/{group.id}.webp"
                  alt=""
                  width="1672"
                  height="941"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <h3>{group.name}</h3>
              <p>{group.desc}</p>
              <span class="card__go">See group <span aria-hidden="true">&rarr;</span></span>
            </a>
          </div>
        {/each}
      </div>
    {/each}
  </div>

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
    padding: clamp(4rem, 12vh, 7rem) clamp(1rem, 3vw, 2.25rem);
  }
  .projects__title {
    margin: 0 0 clamp(2.5rem, 7vw, 5rem);
    text-align: center;
    font-family: var(--ff-body);
    font-weight: 500;
    font-size: clamp(2.6rem, 6vw, 4.8rem);
    line-height: 1.05;
    letter-spacing: -0.035em;
  }
  .projects__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 1rem;
    max-width: 68rem;
    margin: 0 auto;
  }
  .projects__col {
    display: grid;
    gap: 1rem;
  }
  .projects__col + .projects__col {
    margin-top: clamp(3rem, 10vw, 8.5rem);
  }
  .card {
    display: block;
    padding: 0.75rem 0.75rem 1.5rem;
    border-radius: 24px;
    background: #f6f6f3;
    color: inherit;
    text-decoration: none;
  }
  .card__shot {
    display: block;
    overflow: hidden;
    aspect-ratio: 16 / 9;
    border-radius: 15px;
  }
  .card__shot img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: scale 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .card:hover img,
  .card:focus-visible img {
    scale: 1.03;
  }
  h3 {
    margin: 1.25rem 0.4rem 0.45rem;
    font-family: var(--ff-body);
    font-weight: 600;
    font-size: clamp(1.25rem, 2vw, 1.6rem);
    letter-spacing: -0.015em;
  }
  p {
    margin: 0 0.4rem 1rem;
    font-family: var(--ff-body);
    line-height: 1.55;
    color: var(--ink-soft);
  }
  .card__go {
    margin: 0 0.4rem;
    font-family: var(--ff-body);
    font-weight: 600;
    font-size: 0.92rem;
  }
  .card__go span {
    display: inline-block;
    transition: translate 0.25s;
  }
  .card:hover .card__go span {
    translate: 5px 0;
  }
  .projects__all {
    display: flex;
    justify-content: center;
    margin-top: clamp(3rem, 8vh, 5rem);
  }
  .projects__all a {
    padding: 0.8rem 1.35rem;
    border-radius: 99px;
    background: var(--black);
    color: var(--fg-dark);
    font-family: var(--ff-body);
    font-weight: 600;
    font-size: 0.92rem;
    text-decoration: none;
  }

  @media (max-width: 700px) {
    .projects__grid {
      grid-template-columns: 1fr;
    }
    .projects__col {
      display: contents;
    }
  }
</style>
