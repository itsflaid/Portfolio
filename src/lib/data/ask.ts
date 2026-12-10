import { SITE } from './site';

export type AskLang = 'id' | 'en';
export type AskPose = 'answer' | 'shrug';
type Text = Record<AskLang, string>;

/** to: '#id' menggulir ke section di halaman ini, selain itu dibuka sebagai halaman. */
export type AskLink = { label: Text; to: string };

export type AskPreset = {
	id: string;
	q: Text;
	a: Text;
	/** Pose maskot saat jawaban tampil; shrug dipakai untuk hal yang memang tidak dia ketahui. */
	pose: AskPose;
	links?: AskLink[];
};

export const ASK_UI = {
	title: { id: 'Ada yang mau ditanyakan?', en: 'Got a question?' },
	greeting: {
		id: 'Hai, aku Fla. Fadil nitip portofolionya ke aku, jadi tanya-tanya aja ya.',
		en: "Hi, I'm Fla. Fadil left his portfolio in my care, so ask away."
	},
	poke: { id: 'Colek Fla', en: 'Poke Fla' },
	chips: { id: 'Pertanyaan yang bisa dipilih', en: 'Questions you can pick' },
	placeholder: { id: 'Tulis pertanyaanmu…', en: 'Type your question…' },
	send: { id: 'Kirim pertanyaan', en: 'Send question' }
} satisfies Record<string, Text>;

/** Colekan berurutan; setelah yang terakhir, teks diacak dari tengah daftar. Semuanya mengarahkan ke pertanyaan. */
export const ASK_POKES: Text[] = [
	{ id: 'Eh, hai! Mau tanya apa tentang Fadil?', en: 'Hey! Want to ask something about Fadil?' },
	{
		id: 'Colek-colek aja nih. Coba pilih salah satu pertanyaan di bawah.',
		en: 'Poking around, huh? Try one of the questions below.'
	},
	{
		id: 'Penasaran sama proyeknya? Tanya aja, aku hafal semuanya.',
		en: 'Curious about his projects? Just ask, I know them all.'
	},
	{
		id: 'Atau ketik sendiri pertanyaanmu di kolom bawah, nanti aku jawab.',
		en: 'Or type your own question below and I will answer.'
	},
	{
		id: 'Aku siap kapan aja. Tinggal pilih satu pertanyaan, ya.',
		en: "I'm ready anytime. Just pick a question."
	}
];

export const ASK_PRESETS: AskPreset[] = [
	{
		id: 'who',
		q: { id: 'Kamu siapa?', en: 'Who are you?' },
		a: {
			id: 'Aku Fla, maskot di portofolio ini. Tugasku nemenin kamu keliling dan jawab pertanyaan yang aku tahu.',
			en: "I'm Fla, the mascot of this portfolio. My job is keeping you company and answering what I know."
		},
		pose: 'answer'
	},
	{
		id: 'fadil',
		q: { id: 'Fadil itu siapa?', en: 'Who is Fadil?' },
		a: {
			id: 'Fullstack developer otodidak dari Kalimantan Timur. Mulai belajar ngoding September 2024, sambil kuliah Sistem Informasi di UIN Samarinda.',
			en: 'A self-taught fullstack developer from East Kalimantan. He started coding in September 2024 while studying Information Systems at UIN Samarinda.'
		},
		pose: 'answer',
		links: [
			{ label: { id: 'Lihat About', en: 'See About' }, to: '#about' }
		]
	},
	{
		id: 'stack',
		q: { id: 'Stack andalan Fadil?', en: "What's Fadil's main stack?" },
		a: {
			id: 'Frontend: React, Next.js, SvelteKit, Vue, dan TypeScript. Backend dan database: Node.js, Prisma, PostgreSQL, Supabase, plus Laravel. Dia juga sering menyambungkan LLM API ke proyeknya.',
			en: 'Frontend: React, Next.js, SvelteKit, Vue and TypeScript. Backend and data: Node.js, Prisma, PostgreSQL, Supabase, plus Laravel. He also often wires LLM APIs into his projects.'
		},
		pose: 'answer',
		links: [
			{ label: { id: 'Lihat Skills', en: 'See Skills' }, to: '#skills' }
		]
	},
	{
		id: 'projects',
		q: { id: 'Proyek apa saja yang pernah dibuat?', en: 'What has he built?' },
		a: {
			id: 'Cukup banyak: developer tools seperti DevMap dan OpenTask, aplikasi fullstack seperti ChatMe, DevNote, dan Kasbon.in, plus proyek lomba dan tugas kuliah. Lengkapnya ada di bagian Projects.',
			en: 'Quite a few: developer tools like DevMap and OpenTask, fullstack apps like ChatMe, DevNote and Kasbon.in, plus competition and coursework projects. The full list is in the Projects section.'
		},
		pose: 'answer',
		links: [
			{ label: { id: 'Buka halaman Projects', en: 'Open Projects page' }, to: '/projects' }
		]
	},
	{
		id: 'contact',
		q: { id: 'Gimana cara menghubungi Fadil?', en: 'How do I reach Fadil?' },
		a: {
			id: `Paling cepat lewat email: ${SITE.email}. LinkedIn dan Instagram-nya ada di bagian Contact di bawah.`,
			en: `Email is the fastest: ${SITE.email}. His LinkedIn and Instagram are in the Contact section below.`
		},
		pose: 'answer',
		links: [
			{ label: { id: 'Ke Contact', en: 'Go to Contact' }, to: '#contact' }
		]
	},
	{
		id: 'open',
		q: { id: 'Fadil lagi buka kerja sama?', en: 'Is Fadil open to work?' },
		a: {
			id: 'Waduh, itu di luar yang aku tahu. Tanya langsung ke Fadil aja ya, lewat Contact di bawah.',
			en: "Hmm, that's beyond what I know. Best to ask Fadil directly through Contact below."
		},
		pose: 'shrug',
		links: [
			{ label: { id: 'Ke Contact', en: 'Go to Contact' }, to: '#contact' }
		]
	}
];
