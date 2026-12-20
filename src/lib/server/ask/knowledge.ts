import { entries } from '$lib/data/experience';
import { projectGroups, projects, type Project } from '$lib/data/project';
import { SITE } from '$lib/data/site';
import { skillGroups } from '$lib/data/skills';

export type KnowledgeLang = 'id' | 'en';

// Budget TPM free tier Groq kecil, jadi detail proyek tidak dikirim semua: hanya yang disinggung pertanyaan.
const MAX_DETAILS = 2;
const CASE_STUDY_CHARS = 420;

const CORE = [
	`Name: Muhammad Fadil (brand "Flaid", GitHub itsflaid). Location: Kutai Kartanegara, East Kalimantan, Indonesia.`,
	`Self-taught fullstack developer. Started coding in September 2024. Studies Information Systems (S1) at UIN Sultan Aji Muhammad Idris Samarinda.`,
	`Builds from real-world problems he runs into and likes turning them into products he can use himself.`,
	`Collaboration: Fadil is open to job and freelance opportunities. Details are discussed through the contact channels. No rates, prices, schedules or availability dates are published.`,
	`Personal: favorite color navy blue. Favorite food bubur kacang hijau (mung bean porridge) with extra durian. Drinks plain water, nothing fancy. Hobby: watching anime and films. Favorite anime: Eighty-Six (86). Favorite films: survival, apocalypse, zombie, horror and thriller. Music: no fixed taste or genre. Games: no longer plays, used to play Free Fire and Mobile Legends. Favorite animals: cats, crows and eagles. Anything personal not listed here is unknown: say you do not know.`,
	`Contact: email ${SITE.email}, LinkedIn ${SITE.linkedin}, Instagram ${SITE.instagram}, GitHub ${SITE.github}.`,
	`Skills: ${skillGroups.map((g) => `${g.label}: ${g.items.map((i) => i.name).join(', ')}`).join('. ')}.`,
	`Education and experience: ${entries.map((e) => `${e.title}, ${e.org} (${e.date})`).join('; ')}.`,
	`Projects: ${projectGroups
		.map((g) => `${g.title.join(' ')}: ${projects.filter((p) => p.group === g.id).map((p) => p.title).join(', ')}`)
		.join('. ')}.`
].join('\n');

const isPlaceholder = (text: string) => text.startsWith('Lorem ipsum') || text.startsWith('Duis aute');

const clip = (text: string) =>
	text.length > CASE_STUDY_CHARS ? `${text.slice(0, CASE_STUDY_CHARS).trimEnd()}…` : text;

const stackOf = (p: Project) => (p.techGroups?.flatMap((g) => g.items) ?? p.techPreview ?? []).map((t) => t.name);

function detail(p: Project, lang: KnowledgeLang) {
	const lines = [`## ${p.title}: ${p.tag}`, p.desc, `Stack: ${stackOf(p).join(', ')}`];
	const problem = p.caseStudy?.problem[lang];
	const solution = p.caseStudy?.solution[lang];
	if (problem && !isPlaceholder(problem)) lines.push(`Problem: ${clip(problem)}`);
	if (solution && !isPlaceholder(solution)) lines.push(`Solution: ${clip(solution)}`);
	const urls = [p.demo, p.npm, p.repo].filter(Boolean);
	if (urls.length) lines.push(`Links: ${urls.join(' ')}`);
	return lines.join('\n');
}

const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

const GROUP_WORDS: Record<string, RegExp> = {
	'developer-tools': /\b(developer tools?|dev ?tools?|cli|npm)\b/,
	fullstack: /\bfull ?stack\b/,
	competition: /\b(lomba|kompetisi|competition|hackathon|olimpiade)\b/,
	academic: /\b(kuliah|kampus|akademik|academic|coursework|university)\b/
};

function score(p: Project, question: string, squashed: string) {
	let points = 0;
	const names = [p.title, p.slug, p.title.split(/[ .]/)[0]].map(squash).filter((n) => n.length > 4);
	if (names.some((n) => squashed.includes(n))) points += 10;
	if (GROUP_WORDS[p.group]?.test(question)) points += 3;
	points += stackOf(p).filter((t) => t.length > 2 && question.includes(t.toLowerCase())).length;
	return points;
}

/** Pertanyaan sebelumnya ikut dicari supaya "yang itu pakai apa?" tetap menemukan proyeknya. */
export function buildContext(question: string, previous: string, lang: KnowledgeLang) {
	const rank = (text: string) => {
		const lower = text.toLowerCase();
		const squashed = squash(text);
		return projects
			.map((p) => ({ p, points: score(p, lower, squashed) }))
			.filter((r) => r.points > 0)
			.sort((a, b) => b.points - a.points);
	};

	const picked = [...rank(question), ...rank(previous)].map((r) => r.p);
	const details = [...new Set(picked)].slice(0, MAX_DETAILS).map((p) => detail(p, lang));
	return details.length ? `${CORE}\n\n${details.join('\n\n')}` : CORE;
}
