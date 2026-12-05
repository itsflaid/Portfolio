import {
	siTypescript,
	siNodedotjs,
	siAstro,
	siNextdotjs,
	siPostgresql,
	siPrisma,
	siCodemirror,
	siUpstash,
	siReact,
	siExpress,
	siMysql,
	siSupabase,
	siVuedotjs,
	siLaravel,
	siTrpc,
	siVite,
	siReactrouter,
	siRadixui,
	siFramer,
	siJsonwebtokens,
	siTailwindcss,
	siGreensock,
	siLivewire,
	siBootstrap,
	siNeon,
	siSvelte,
	siDrizzle,
	siBetterauth,
	siChartdotjs,
	siCloudflarepages,
	siSqlite,
	siPhp,
	siPinia,
	siSass,
	siLeaflet,
	siZod,
	siModelcontextprotocol,
	siVitest,
	siHtml5,
	siCss,
	siJavascript,
	siShadcnui
} from 'simple-icons';
import type { SimpleIcon } from 'simple-icons';
import { groqIcon, inertiaIcon, nextAuthIcon, si } from './icons';
import type { SkillIcon } from './icons';

export type TechItem = {
	name: string;
	icon?: SkillIcon;
};

export type TechGroup = {
	label: string;
	items: TechItem[];
};

export type CaseStudyContent = {
	problem: { en: string; id: string };
	solution: { en: string; id: string };
};

export type GroupId = 'developer-tools' | 'fullstack' | 'competition' | 'academic';

export type ProjectGroup = { id: GroupId; title: [string, string]; desc: string };

export const projectGroups: ProjectGroup[] = [
	{ id: 'developer-tools', title: ['DEVELOPER', 'TOOLS'], desc: 'Tools for developers and AI coding agents.' },
	{ id: 'fullstack', title: ['FULLSTACK', 'APPS'], desc: 'Complete web apps, from database to interface.' },
	{ id: 'competition', title: ['COMPETITION', 'PROJECTS'], desc: 'Built for hackathons and olympiads.' },
	{ id: 'academic', title: ['ACADEMIC', 'PROJECTS'], desc: 'Work from university courses.' }
];

export type Project = {
	slug: string;
	index: string;
	order: number;
	group: GroupId;
	title: string;
	tag: string;
	thumb: string;
	video: string;
	desc: string;
	techPreview?: TechItem[];
	techGroups?: TechGroup[];
	metrics?: string[];
	demo?: string;
	demoLabel?: string;
	npm?: string;
	repo: string;
	caseStudy?: CaseStudyContent;
};
const loremProblem =
	'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.';
const loremSolution =
	'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';

export const projects: Project[] = [
	{
		slug: 'devmap',
		index: '01',
		order: 1,
		group: 'developer-tools',
		title: 'DevMap',
		tag: 'Analyze once, reuse context everywhere',
		thumb: '/preview/image/devmap.webp',
		video: '/preview/video/devmap',
		desc: 'Maps your codebase through static analysis to give AI agents structured context and a clearer understanding of your project.',
		techPreview: [
			{ name: 'ts-morph' },
			{ name: 'Commander' },
			{ name: 'Astro', icon: si(siAstro) }
		],
		techGroups: [
			{
				label: 'CLI & ENGINE',
				items: [
					{ name: 'TypeScript', icon: si(siTypescript) },
					{ name: 'Commander' },
					{ name: 'ts-morph' }
				]
			},
			{
				label: 'WEB & LANDING',
				items: [
					{ name: 'Astro', icon: si(siAstro) },
					{ name: 'Tailwind CSS', icon: si(siTailwindcss) },
					{ name: 'GSAP', icon: si(siGreensock) },
					{ name: 'Lenis' }
				]
			}
		],
		metrics: ['273/273 tests passing', '11 framework supported'],
		demo: 'https://devmap-web.vercel.app',
		demoLabel: 'Landing',
		npm: 'https://www.npmjs.com/package/@flaid/devmap',
		repo: 'https://github.com/itsflaid/devmap',
		caseStudy: {
			problem: {
				en: 'While working on DevNote, I found that my use of AI in the development process became increasingly intensive as the project grew more complex. As a result, it became harder for me to maintain a complete understanding of the codebase and how its different parts were connected. At the same time, I noticed a broader problem among developers using AI: whenever a new session starts, the AI has to rebuild its context and understanding of the project again. Some AI coding tools already provide their own approaches to preserving context, such as CLAUDE.md in Claude and indexing in Cursor, but these solutions remain tied to their respective ecosystems. This approach keeps DevMap independent from any specific AI agent or coding assistant ecosystem, allowing project context to be reused across different AI-assisted development workflows.',
				id: 'Saat mengerjakan DevNote, penggunaan AI dalam proses development saya mulai semakin intens seiring project yang semakin kompleks. Akibatnya, saya semakin sulit mempertahankan pemahaman menyeluruh terhadap struktur dan hubungan antarbagian codebase. Di sisi lain, saya melihat masalah yang lebih umum di kalangan developer yang menggunakan AI: setiap kali memulai sesi baru, AI perlu membangun kembali konteks dan pemahaman terhadap project yang sedang dikerjakan. Beberapa AI coding tools memang sudah memiliki pendekatan untuk menyimpan konteks, seperti CLAUDE.md pada Claude dan indexing pada Cursor, tetapi solusi tersebut masih bergantung pada ekosistem masing-masing. Dengan pendekatan ini, DevMap tidak bergantung pada satu AI agent atau ekosistem coding assistant tertentu, sehingga konteks project dapat digunakan kembali dalam berbagai workflow AI-assisted development.'
			},
			solution: {
				en: 'DevMap was created as a tool to help developers and AI understand a codebase without having to rebuild its context from scratch. DevMap uses static analysis to analyze the project structure, relationships between files, dependencies, and key components within the codebase. The analysis is then transformed into reusable context that can be used by both AI agents and developers. This approach keeps DevMap independent from any specific AI agent or platform, allowing project context to be reused across different AI-assisted development workflows.',
				id: 'DevMap dibuat sebagai tool untuk membantu developer dan AI memahami codebase tanpa harus membangun ulang konteks dari awal. DevMap menggunakan static analysis untuk menganalisis struktur project, hubungan antar-file, dependency, serta komponen penting di dalam codebase. Hasil analisis tersebut kemudian diubah menjadi konteks yang dapat digunakan kembali oleh AI agent maupun developer. Dengan pendekatan ini, DevMap tidak bergantung pada satu AI agent atau platform tertentu, sehingga konteks project dapat digunakan kembali dalam berbagai workflow AI-assisted development.'
			}
		}
	},
	{
		slug: 'devnote',
		index: '05',
		order: 5,
		group: 'fullstack',
		title: 'DevNote',
		tag: 'A platform for developers to manage and organize code, snippets, resources, and knowledge.',
		thumb: '/preview/image/devnote.webp',
		video: '/preview/video/devnote2',
		desc: 'Keep your technical knowledge organized in one place, from reusable snippets and resources to notes and collections.',
		techPreview: [
			{ name: 'Next.js', icon: si(siNextdotjs) },
			{ name: 'TypeScript', icon: si(siTypescript) },
			{ name: 'PostgreSQL', icon: si(siPostgresql) }
		],
		techGroups: [
			{
				label: 'FRAMEWORK & LANG',
				items: [
					{ name: 'Next.js', icon: si(siNextdotjs) },
					{ name: 'TypeScript', icon: si(siTypescript) }
				]
			},
			{
				label: 'BACKEND & API',
				items: [
					{ name: 'tRPC', icon: si(siTrpc) },
					{ name: 'NextAuth', icon: nextAuthIcon }
				]
			},
			{
				label: 'DATABASE',
				items: [
					{ name: 'PostgreSQL', icon: si(siPostgresql) },
					{ name: 'Prisma', icon: si(siPrisma) },
					{ name: 'Supabase', icon: si(siSupabase) }
				]
			},
			{
				label: 'EDITOR & TOOLS',
				items: [
					{ name: 'CodeMirror', icon: si(siCodemirror) },
					{ name: 'Shiki' },
					{ name: 'VS Code Extension' },
					{ name: 'Zustand' }
				]
			}
		],
		metrics: ['39 endpoint', '3 role levels'],
		demo: 'https://devnote-five.vercel.app',
		repo: 'https://github.com/itsflaid/devnote',
		caseStudy: {
			problem: {
				en: 'While working on ChatMe and DailyFit, which use similar technologies, I noticed that many parts of my development process, from project setup to specific code snippets and files, could be reused across different projects. Instead of repeatedly opening an older project just to find and copy code, I needed a dedicated place to store and manage reusable snippets, code, and files. Once that space existed, I felt something was still missing without a way to share it with others, so I added public sharing on top of it. That need grew further when a friend at university fell behind on code during a programming class — I could share code through DevNote, but once he needed several files at once, sending them one by one became impractical. Sharing multiple files also usually required a repository or pushing to GitHub first, which felt excessive just for quick sharing. That led to the need for grouping multiple files in one place and sharing them together without creating a repository or pushing to GitHub.',
				id: 'Saat mengerjakan ChatMe dan DailyFit yang menggunakan teknologi yang serupa, saya mulai melihat bahwa banyak hal dalam development, mulai dari setup hingga potongan kode dan file tertentu, sebenarnya dapat saya gunakan kembali di project lain. Daripada harus terus membuka project sebelumnya hanya untuk mencari dan menyalin kode, saya butuh tempat khusus untuk menyimpan dan mengelola snippet, kode, maupun file yang sering digunakan kembali. Setelah tempat itu jadi, saya merasa masih kurang lengkap kalau belum bisa membagikannya ke orang lain, sehingga muncul fitur publik dan sharing. Kebutuhan itu kemudian berkembang lagi ketika ada teman kuliah yang tertinggal kode saat mata kuliah pemrograman — kode bisa saya bagikan lewat DevNote, tapi begitu dia butuh banyak file sekaligus, mengirimkannya satu per satu jadi tidak praktis. Selain itu, membagikan banyak file biasanya butuh repository atau push ke GitHub dulu, padahal untuk kebutuhan berbagi cepat itu terasa berlebihan. Dari situ muncul kebutuhan untuk mengelompokkan banyak file dalam satu tempat dan membagikannya sekaligus tanpa harus membuat repository atau push ke GitHub.'
			},
			solution: {
				en: 'DevNote is a platform for storing, managing, and reusing snippets, code, and files needed throughout development. Beyond acting as a personal code library, it includes sharing so code or files can be handed off to others directly. Workspace extends that further, grouping several files into one shareable space instead of sending them one by one. What started as a personal snippet store grew into a way to manage and share knowledge and resources across developers.',
				id: 'DevNote adalah platform untuk menyimpan, mengelola, dan memakai ulang snippet, kode, serta file yang dibutuhkan selama development. Selain jadi personal code library, ada fitur sharing untuk membagikan kode atau file langsung ke orang lain. Workspace memperluas ini dengan mengelompokkan beberapa file ke satu ruang yang bisa dibagikan sekaligus, bukan satu per satu. Yang awalnya cuma tempat menyimpan snippet pribadi berkembang jadi cara mengelola dan berbagi knowledge maupun resource antar-developer.'
			}
		}
	},
	{
		slug: 'chatme',
		index: '04',
		order: 4,
		group: 'fullstack',
		title: 'ChatMe',
		tag: 'Chat-UI-based personal notes and reminders web application',
		thumb: '/preview/image/chatme.webp',
		video: '/preview/video/chatme2',
		desc: 'A simple way to capture thoughts, save notes, and manage reminders through a familiar chat-based interface.',
		techPreview: [
			{ name: 'Next.js', icon: si(siNextdotjs) },
			{ name: 'TypeScript', icon: si(siTypescript) },
			{ name: 'PostgreSQL', icon: si(siPostgresql) }
		],
		techGroups: [
			{
				label: 'FRAMEWORK & LANG',
				items: [
					{ name: 'Next.js', icon: si(siNextdotjs) },
					{ name: 'TypeScript', icon: si(siTypescript) }
				]
			},
			{
				label: 'BACKEND & API',
				items: [
					{ name: 'tRPC', icon: si(siTrpc) },
					{ name: 'NextAuth', icon: nextAuthIcon },
					{ name: 'Upstash QStash', icon: si(siUpstash) },
					{ name: 'Upstash Ratelimit', icon: si(siUpstash) }
				]
			},
			{
				label: 'DATABASE',
				items: [
					{ name: 'PostgreSQL', icon: si(siPostgresql) },
					{ name: 'Prisma', icon: si(siPrisma) },
					{ name: 'Upstash Redis', icon: si(siUpstash) },
					{ name: 'Neon', icon: si(siNeon) }
				]
			},
			{
				label: 'PWA & REALTIME',
				items: [{ name: 'Serwist' }, { name: 'Web Push' }]
			}
		],
		metrics: ['offline-ready', '3+ months of daily use'],
		demo: 'https://chatme-jet.vercel.app',
		repo: 'https://github.com/itsflaid/chatme',
		caseStudy: {
			problem: {
				en: 'WhatsApp had become a familiar place for keeping track of almost everything. Things to remember, tasks, shop-related matters, and random ideas that came up were often written down in chat so they would not be forgotten. While this habit was convenient, WhatsApp was not designed specifically for managing notes and reminders. Information could easily get mixed with other conversations and become harder to manage as it accumulated. There was a need for a dedicated place to keep track of things while still maintaining the familiar chat-based interaction.',
				id: 'WhatsApp sudah terbiasa digunakan sebagai tempat untuk mencatat hampir semua hal. Ketika ingin mengingat sesuatu, ada tugas, urusan warung, maupun sekadar ide yang muncul tiba-tiba, semuanya ditulis di chat agar tidak terlupakan. Kebiasaan tersebut memang praktis, tetapi WhatsApp bukan dirancang khusus untuk mengelola catatan dan pengingat. Informasi akhirnya bercampur dengan percakapan lain dan semakin sulit dikelola ketika jumlahnya bertambah. Dibutuhkan tempat khusus untuk mencatat dan mengingat berbagai hal, tetapi tetap dengan pola interaksi chat yang sudah familiar.'
			},
			solution: {
				en: 'ChatMe is a notes-and-reminders web app that keeps the chat-based interface intact, so the existing habit didn\u2019t need to change. Instead of pushing a new notes-app or task-manager mental model, it keeps the familiar chat interaction but moves it into a space actually designed for capturing, organizing, and recalling things.',
				id: 'ChatMe adalah web app catatan dan pengingat yang tetap mempertahankan interface berbasis chat, jadi kebiasaan yang sudah ada tidak perlu berubah. Alih-alih memaksa beradaptasi dengan notes app atau task manager baru, interaksi chat yang familiar tetap dipakai, cuma dipindah ke ruang yang memang dirancang untuk mencatat, mengelola, dan mengingat.'
			}
		}
	},
	{
		slug: 'dailyfit',
		index: '06',
		order: 6,
		group: 'fullstack',
		title: 'DailyFit',
		tag: 'Simple daily home workout web application',
		thumb: '/preview/image/dailyfit.webp',
		video: '/preview/video/dailyfit',
		desc: 'Follow daily workouts, track completed activities, and keep an eye on your progress through a simple fitness experience.',
		techPreview: [
			{ name: 'Next.js', icon: si(siNextdotjs) },
			{ name: 'TypeScript', icon: si(siTypescript) },
			{ name: 'PostgreSQL', icon: si(siPostgresql) }
		],
		techGroups: [
			{
				label: 'FRAMEWORK & LANG',
				items: [
					{ name: 'Next.js', icon: si(siNextdotjs) },
					{ name: 'TypeScript', icon: si(siTypescript) }
				]
			},
			{
				label: 'BACKEND & API',
				items: [{ name: 'NextAuth', icon: nextAuthIcon }]
			},
			{
				label: 'DATABASE',
				items: [
					{ name: 'PostgreSQL', icon: si(siPostgresql) },
					{ name: 'Prisma', icon: si(siPrisma) },
					{ name: 'Neon', icon: si(siNeon) }
				]
			},
			{
				label: 'FEATURES',
				items: [
					{ name: 'React-PDF' },
					{ name: 'Recharts' },
					{ name: 'Radix UI', icon: si(siRadixui) }
				]
			}
		],
		metrics: ['PDF reports', '487 movement logged'],
		demo: 'https://dailyfit-alpha.vercel.app',
		repo: 'https://github.com/itsflaid/dailyfit',
		caseStudy: {
			problem: {
				en: 'Like ChatMe, this started with WhatsApp — this time for tracking a workout list. The list kept changing: swapping exercises or building a new routine meant starting a fresh list each time, and old ones just piled up with no practical way to manage routines or track progress over time. The goal was a fitness app sized to daily use, without the complexity of features that weren\u2019t actually needed.',
				id: 'Sama seperti ChatMe, ini berawal dari WhatsApp — kali ini untuk menyimpan daftar gerakan workout. Daftarnya sering berubah: ganti gerakan atau menyusun rutinitas baru berarti bikin daftar baru lagi, dan yang lama cuma menumpuk tanpa cara praktis untuk mengelola rutinitas atau melihat perkembangan dari waktu ke waktu. Targetnya adalah fitness app yang pas untuk kebutuhan harian, tanpa fitur kompleks yang sebenarnya tidak dipakai.'
			},
			solution: {
				en: 'DailyFit is a simple fitness app built around daily workout needs, with four core pieces: Daily Checklist for logging completed workouts, Exercise List for managing movements, Plan List for building routines, and Stats for tracking progress over time. No more starting a new list every time a routine changes — everything lives in one place, kept simple and practical for everyday use.',
				id: 'DailyFit adalah fitness app sederhana yang fokus pada kebutuhan workout harian, dengan empat fitur utama: Daily Checklist untuk mencatat workout yang sudah dilakukan, Exercise List untuk mengelola daftar gerakan, Plan List untuk menyusun rutinitas, dan Stats untuk melihat perkembangan dari waktu ke waktu. Tidak perlu lagi bikin daftar baru tiap kali rutinitas berubah — semuanya ada di satu tempat, simple dan practical untuk pemakaian sehari-hari.'
			}
		}
	},
	{
		slug: 'mufadz-portal',
		index: '08',
		order: 8,
		group: 'fullstack',
		title: 'Mufadz Portal',
		tag: 'An all-in-one platform for Islamic services, from Quran to prayer schedule.',
		thumb: '/preview/image/mufadz.webp',
		video: '/preview/video/mufadz',
		desc: 'Brings Islamic services together in one platform — Quran reader and prayer schedule anchor daily use, alongside dzikir, zakat calculator, and an AI chatbot.',
		techPreview: [
			{ name: 'React', icon: si(siReact) },
			{ name: 'Express', icon: si(siExpress) },
			{ name: 'MySQL', icon: si(siMysql) }
		],
		techGroups: [
			{
				label: 'FRONTEND',
				items: [
					{ name: 'React (Vite)', icon: si(siReact) },
					{ name: 'TypeScript', icon: si(siTypescript) },
					{ name: 'React Router', icon: si(siReactrouter) }
				]
			},
			{
				label: 'BACKEND',
				items: [
					{ name: 'Express', icon: si(siExpress) },
					{ name: 'JWT', icon: si(siJsonwebtokens) },
					{ name: 'Multer' }
				]
			},
			{
				label: 'DATABASE',
				items: [{ name: 'MySQL', icon: si(siMysql) }]
			},
			{
				label: 'AI & PWA',
				items: [
					{ name: 'Groq', icon: groqIcon },
					{ name: 'Vite PWA', icon: si(siVite) }
				]
			}
		],
		metrics: ['25 Stars', '3 APIs integrated'],
		demo: 'https://mufadz-app.vercel.app',
		repo: 'https://github.com/itsflaid/mufadz-portal',
		caseStudy: {
			problem: {
				en: 'This was a first attempt at full-stack development, built around a platform for Islamic services. The idea started from small everyday needs — checking prayer times without searching Google, and reading the Qur\u2019an with a cleaner layout and more comfortable typography. Beyond that, the project doubled as a way to learn how a full-stack app actually fits together.',
				id: 'Ini jadi percobaan pertama di full-stack development, dibangun dalam bentuk platform untuk kebutuhan Islami. Idenya berawal dari kebutuhan sehari-hari yang sederhana — cek jadwal adzan tanpa harus mencari di Google, serta Qur\u2019an dengan tampilan yang lebih clean dan font yang nyaman dibaca. Di luar itu, project ini juga jadi media belajar bagaimana aplikasi full-stack sebenarnya saling terhubung.'
			},
			solution: {
				en: 'Mufadz Portal brings several Islamic services into one place, including prayer schedules and a Qur\u2019an reader tailored to those everyday needs. It also served as a full-stack learning project — a way to practice how frontend, backend, database, and authentication connect into a single working system.',
				id: 'Mufadz Portal menggabungkan beberapa layanan Islami dalam satu tempat, termasuk jadwal adzan dan Qur\u2019an reader yang disesuaikan dengan kebutuhan sehari-hari tadi. Project ini juga berfungsi sebagai full-stack learning project — cara mempraktikkan bagaimana frontend, backend, database, dan authentication terhubung jadi satu sistem yang utuh.'
			}
		}
	},
	{
		slug: 'de-home-spa',
		index: '09',
		order: 9,
		group: 'competition',
		title: 'De Home Spa',
		tag: 'An AI-powered home spa platform for personalized treatment recommendations and guidance.',
		thumb: '/preview/image/de-home-spa.webp',
		video: '/preview/video/dehomespa',
		desc: 'Get personalized home spa recommendations based on your needs through guided selections or direct conversations with AI.',
		techPreview: [
			{ name: 'Next.js', icon: si(siNextdotjs) },
			{ name: 'TypeScript', icon: si(siTypescript) },
			{ name: 'Groq', icon: groqIcon }
		],
		techGroups: [
			{
				label: 'FRAMEWORK & LANG',
				items: [
					{ name: 'Next.js', icon: si(siNextdotjs) },
					{ name: 'TypeScript', icon: si(siTypescript) }
				]
			},
			{
				label: 'BACKEND & API',
				items: [{ name: 'Groq', icon: groqIcon }, { name: 'Vercel Functions' }]
			},
			{
				label: 'UI & BOOKING',
				items: [
					{ name: 'Radix UI', icon: si(siRadixui) },
					{ name: 'React Day Picker' },
					{ name: 'Framer Motion', icon: si(siFramer) },
					{ name: 'Sonner' }
				]
			}
		],
		metrics: ['Ranked 6th — TechnoFest 2026 FE AI Hackathon'],
		demo: 'http://de-home-spa-v2-uwxp.vercel.app/',
		repo: 'https://github.com/itsflaid/de-home-spa-v2',
		caseStudy: {
			problem: {
				en: 'Built for Frontend AI Augmented Hackathon TechnoFest 2026 UMKT Samarinda. Home massage booking sites typically list dozens of treatments in technical language with no real guidance, and no space to describe symptoms or set a pressure preference. That made it easy to pick the wrong treatment, leave unsatisfied, or just abandon the site — a lost customer for the business and an underused home-service offering.',
				id: 'Dibangun untuk Hackathon Frontend AI Augmented pada TechnoFest 2026 UMKT Samarinda. Website booking pijat pada umumnya menampilkan puluhan treatment dengan istilah teknis tanpa panduan yang jelas, dan tidak ada ruang untuk menjelaskan keluhan atau menentukan preferensi tekanan. Akibatnya, salah pilih treatment, merasa kurang puas, atau akhirnya meninggalkan situs jadi hal yang mudah terjadi — bisnis kehilangan calon pelanggan dan potensi layanan home service kurang optimal.'
			},
			solution: {
				en: 'De Home Spa is a massage-booking landing page pairing AI recommendations with WhatsApp to simplify treatment selection. Users describe what\u2019s bothering them in plain language, and a Groq-powered model recommends a treatment — name, duration, scent, and pressure — along with a quick tip, while also picking up on preferences like soft, normal, or firm pressure automatically. Once a treatment\u2019s chosen, a short form (name, address, schedule, phone, payment method) sends the booking straight to the admin over WhatsApp. An interactive price list covers 26+ treatments across 4 duration options, viewable in a modal with no login or database needed — the whole flow is built responsively with Tailwind CSS, targeting a booking completed in under a minute.',
				id: 'De Home Spa adalah landing page booking pijat yang menggabungkan AI recommendation dan WhatsApp untuk menyederhanakan proses pemilihan treatment. Pengguna cukup menjelaskan keluhan dengan bahasa sehari-hari, lalu model AI melalui Groq API merekomendasikan treatment — nama, durasi, aroma, dan tekanan — sekaligus tips singkat, dan otomatis mengenali preferensi seperti lembut, normal, atau keras. Setelah memilih treatment, form singkat (nama, alamat, jadwal, nomor HP, metode pembayaran) mengirim detail booking langsung ke admin lewat WhatsApp. Pricelist interaktif mencakup 26+ treatment dengan 4 pilihan durasi, bisa dilihat lewat modal tanpa login atau database — seluruh alur dibangun responsif dengan Tailwind CSS, menargetkan proses booking yang selesai dalam waktu kurang dari satu menit.'
			}
		}
	},
	{
		slug: 'katalyst',
		index: '10',
		order: 10,
		group: 'competition',
		title: 'Katalyst',
		tag: 'Pricing simulator & business analytics engine for UMKM',

		thumb: '/preview/image/katalyst.webp',
		video: '/preview/video/katalyst',
		desc: 'Business decision-support platform that helps UMKM owners analyze performance and simulate pricing decisions.',
		techPreview: [
			{ name: 'SvelteKit', icon: si(siSvelte) },
			{ name: 'Drizzle', icon: si(siDrizzle) },
			{ name: 'Better Auth', icon: si(siBetterauth) }
		],
		techGroups: [
			{
				label: 'FRAMEWORK & UI',
				items: [
					{ name: 'SvelteKit', icon: si(siSvelte) },
					{ name: 'Tailwind CSS', icon: si(siTailwindcss) },
					{ name: 'Chart.js', icon: si(siChartdotjs) }
				]
			},
			{
				label: 'DATABASE & AUTH',
				items: [
					{ name: 'Better Auth', icon: si(siBetterauth) },
					{ name: 'Drizzle ORM', icon: si(siDrizzle) },
					{ name: 'PostgreSQL', icon: si(siPostgresql) },
					{ name: 'Neon', icon: si(siNeon) }
				]
			},
			{
				label: 'DEPLOY',
				items: [{ name: 'Cloudflare Pages', icon: si(siCloudflarepages) }]
			}
		],

		repo: 'https://github.com/itsflaid/katalyst',
		demo: 'https://katalyst-6pk.pages.dev/',
		caseStudy: {
			problem: {
				en: 'Built for the  3rd PTKIN Islamic Studies, Science, and Research Olympiad (OASE PTKIN III) 2026 in Yogyakarta. Small businesses often record transactions in Excel or manually, but those records do not automatically show which products perform best or what might happen if prices change. For one UMKM partner, business indicators were not routinely analyzed, making it harder to compare product performance and explore pricing scenarios, especially for core products such as rice.',
				id: 'Dibangun untuk Olimpiade Agama, Sains, dan Riset PTKIN III 2026 di Yogyakarta. Banyak UMKM mencatat transaksi melalui Excel atau secara manual, tetapi catatan tersebut tidak otomatis menunjukkan produk mana yang berkinerja baik atau dampak dari perubahan harga. Pada salah satu mitra UMKM, data usaha belum dianalisis secara rutin untuk membandingkan kinerja produk dan menjajaki skenario keputusan, terutama karena ruang penyesuaian harga produk inti seperti beras cukup terbatas.'
			},
			solution: {
				en: 'Katalyst connects transaction analytics, an AI Copilot, and a what-if simulator in one business decision-support system. Owners can review revenue, costs, profit, and margin by period, ask the Copilot to explain figures grounded in server-side analytical results, and compare pricing scenarios before making a decision. The simulator makes its assumptions visible and does not alter historical transactions, while role-based access separates Owner and Staff permissions. Katalyst supports the owners judgment rather than replacing it.',
				id: 'Katalyst menghubungkan analitik transaksi, AI Copilot, dan simulator what-if dalam satu sistem pendukung keputusan bisnis. Pemilik dapat meninjau pendapatan, biaya, laba, dan margin berdasarkan periode, meminta Copilot menjelaskan angka yang bersumber dari hasil analitik server, serta membandingkan skenario harga sebelum mengambil keputusan. Simulator menampilkan asumsi yang digunakan tanpa mengubah transaksi historis, sementara pembatasan akses memisahkan hak Owner dan Staff. Katalyst membantu pertimbangan pemilik usaha, bukan menggantikan keputusan mereka'
			}
		}
	},
	{
		slug: 'kasbonin',
		index: '07',
		order: 7,
		group: 'fullstack',
		title: 'Kasbon.in',
		tag: 'Real-time Shared Ledger System for a family-run store',

		thumb: '/preview/image/kasbonin.webp',
		video: '',
		desc: 'Multi-user debt tracking for a family store, so every transaction anyone logs is visible to the whole family in real time.',
		techPreview: [
			{ name: 'Livewire', icon: si(siLivewire) },
			{ name: 'Laravel', icon: si(siLaravel) },
			{ name: 'MySQL', icon: si(siMysql) }
		],
		techGroups: [
			{
				label: 'FRONTEND',
				items: [
					{ name: 'Livewire', icon: si(siLivewire) },
					{ name: 'Tailwind CSS', icon: si(siTailwindcss) }
				]
			},
			{
				label: 'BACKEND',
				items: [
					{ name: 'Laravel', icon: si(siLaravel) },
					{ name: 'Laravel Reverb' }
				]
			},
			{
				label: 'DATABASE',
				items: [{ name: 'MySQL', icon: si(siMysql) }]
			}
		],

		repo: 'https://github.com/itsflaid/kasbon.in',
		caseStudy: {
			problem: {
				en: 'At my family’s store, debt records were handled in several different ways — sometimes written in a notebook, sometimes told directly to my parents, and sometimes noted in WhatsApp or ChatMe. Each method could still cause information to be missed. For example, my mother might write someone’s debt at the back of the notebook, while my father records another debt for the same person at the front without knowing about the previous entry. When someone else checks the book later, they might only look at one side and miss the other record entirely. Verbal handoffs could also be forgotten before they were written down. The same thing could happen when I noted a debt in WhatsApp or ChatMe but forgot to inform my parents. When a customer came to pay, whoever was minding the store had to search through the records manually or ask another family member to figure out what was still owed, to whom, and how much. The total often had to be calculated by hand, while details such as the item, price, who recorded it, and when it happened were not always complete. Sometimes the price was not even known when the debt was first recorded. The real problem wasn’t the lack of an app, but the lack of one shared source of truth for the whole family.',
				id: 'Di warung keluarga saya, pencatatan utang dilakukan dengan beberapa cara yang berbeda — kadang ditulis di buku, kadang disampaikan langsung kepada orang tua, dan kadang dicatat di WhatsApp atau ChatMe. Setiap cara tetap bisa menyebabkan informasi terlewat. Misalnya, Ibu saya mencatat utang seseorang di bagian belakang buku, sementara bapak saya mencatat utang orang yang sama di bagian depan tanpa mengetahui catatan sebelumnya. Ketika anggota keluarga lain mencari catatan tersebut, bisa saja hanya melihat satu sisi buku dan melewatkan catatan yang lainnya. Informasi yang disampaikan secara lisan juga bisa terlupakan sebelum sempat dicatat. Hal yang sama bisa terjadi ketika saya mencatat utang di WhatsApp atau ChatMe tetapi lupa memberitahukannya kepada orang tua. Saat pelanggan datang untuk membayar, siapa pun yang sedang menjaga warung harus mencari catatan secara manual atau bertanya kepada anggota keluarga lain untuk mengetahui apa yang masih menjadi utang, kepada siapa utang tersebut dicatat, dan berapa jumlahnya. Totalnya pun sering harus dihitung sendiri, sementara detail seperti barang, harga, siapa yang mencatat, dan kapan transaksi terjadi tidak selalu lengkap. Bahkan, harga terkadang belum diketahui saat utang pertama kali dicatat.Masalah utamanya bukan karena belum ada aplikasi, tetapi karena belum ada satu sumber informasi yang digunakan bersama oleh seluruh keluarga'
			},
			solution: {
				en: 'Kasbon.in is a shared debt-tracking app for the family store, built multi-user with real-time updates. Anyone can log a debt against an existing customer or a new one, recording the item, price, who was on duty, and the timestamp — price is optional, since it can be filled in later if it isn\u2019t known yet. Every family member sees the same transactions, so nothing stays split across notebook pages, private chats, or a single person\u2019s memory. Each customer\u2019s running total is calculated automatically, and payments can be partial or full, each one logged with its own date and history. Debt tracking went from scattered and memory-dependent to one transparent system that\u2019s still simple enough for daily use.',
				id: 'Kasbon.in adalah aplikasi pencatatan utang bersama untuk warung keluarga, dibangun multi-user dengan update real-time. Siapa pun bisa mencatat utang ke pelanggan yang sudah ada atau menambah baru, lengkap dengan barang, harga, anggota yang sedang jaga, dan waktu pencatatan — harga bersifat opsional, bisa dilengkapi belakangan kalau belum diketahui. Semua anggota keluarga melihat transaksi yang sama, jadi tidak ada lagi catatan yang terpisah di buku, chat pribadi, atau ingatan satu orang saja. Total utang tiap pelanggan dihitung otomatis, dan pembayaran bisa sebagian atau lunas, masing-masing tercatat dengan tanggal dan riwayatnya sendiri. Pencatatan utang berubah dari tersebar dan bergantung ingatan jadi satu sistem transparan yang tetap sederhana untuk dipakai sehari-hari.'
			}
		}
	},
	{
		slug: 'opentask',
		index: '02',
		order: 2,
		group: 'developer-tools',
		title: 'OpenTask',
		tag: 'Local-first coordination board for AI coding agents',
		thumb: '/preview/image/opentask.webp',
		video: '',
		desc: 'Lets several coding agents share one task board in a repository without claiming the same task or editing the same files.',
		techPreview: [{ name: 'TypeScript', icon: si(siTypescript) }, { name: 'Node.js', icon: si(siNodedotjs) }, { name: 'SQLite', icon: si(siSqlite) }],
		techGroups: [
			{
				label: 'CLI & ENGINE',
				items: [
					{ name: 'TypeScript', icon: si(siTypescript) },
					{ name: 'Node.js', icon: si(siNodedotjs) },
					{ name: 'Commander' },
					{ name: 'Ink' },
					{ name: 'React', icon: si(siReact) }
				]
			},
			{
				label: 'DATABASE',
				items: [
					{ name: 'SQLite', icon: si(siSqlite) }
				]
			},
			{
				label: 'AGENT & TESTING',
				items: [
					{ name: 'MCP SDK', icon: si(siModelcontextprotocol) },
					{ name: 'Zod', icon: si(siZod) },
					{ name: 'Vitest', icon: si(siVitest) }
				]
			}
		],
		npm: 'https://www.npmjs.com/package/opentask',
		repo: 'https://github.com/itsflaid/OpenTask',
		caseStudy: {
			problem: { en: loremProblem, id: loremProblem },
			solution: { en: loremSolution, id: loremSolution }
		}
	},
	{
		slug: 'skillstarter',
		index: '03',
		order: 3,
		group: 'developer-tools',
		title: 'SkillStarter',
		tag: 'Package manager for agent skills',
		thumb: '/preview/image/skillstarter.webp',
		video: '',
		desc: 'Pick individual skills or presets and install them into a project for Claude Code, OpenCode, Codex, or a custom folder.',
		techPreview: [{ name: 'TypeScript', icon: si(siTypescript) }, { name: 'Node.js', icon: si(siNodedotjs) }, { name: 'Zod', icon: si(siZod) }],
		techGroups: [
			{
				label: 'CLI',
				items: [
					{ name: 'TypeScript', icon: si(siTypescript) },
					{ name: 'Node.js', icon: si(siNodedotjs) },
					{ name: 'Commander' },
					{ name: 'Clack' }
				]
			},
			{
				label: 'DATA',
				items: [
					{ name: 'Zod', icon: si(siZod) },
					{ name: 'YAML' },
					{ name: 'tar' }
				]
			},
			{
				label: 'BUILD & TESTING',
				items: [
					{ name: 'tsup' },
					{ name: 'Vitest', icon: si(siVitest) }
				]
			}
		],
		npm: 'https://www.npmjs.com/package/skillstarter',
		repo: 'https://github.com/itsflaid/SkillStarter',
		caseStudy: {
			problem: { en: loremProblem, id: loremProblem },
			solution: { en: loremSolution, id: loremSolution }
		}
	},
	{
		slug: 'sanitair',
		index: '11',
		order: 11,
		group: 'competition',
		title: 'Sanitair',
		tag: 'DevFest Vol. 3, ITK Balikpapan',
		thumb: '/preview/image/sanitair.webp',
		video: '',
		desc: 'A preventive health platform for early awareness of waterborne disease risk in East Kalimantan.',
		techPreview: [{ name: 'Next.js', icon: si(siNextdotjs) }, { name: 'Prisma', icon: si(siPrisma) }, { name: 'Leaflet', icon: si(siLeaflet) }],
		techGroups: [
			{
				label: 'FRAMEWORK & UI',
				items: [
					{ name: 'Next.js', icon: si(siNextdotjs) },
					{ name: 'React', icon: si(siReact) },
					{ name: 'TypeScript', icon: si(siTypescript) },
					{ name: 'Tailwind CSS', icon: si(siTailwindcss) },
					{ name: 'shadcn/ui', icon: si(siShadcnui) }
				]
			},
			{
				label: 'BACKEND & DATABASE',
				items: [
					{ name: 'NextAuth', icon: nextAuthIcon },
					{ name: 'Prisma', icon: si(siPrisma) },
					{ name: 'PostgreSQL', icon: si(siPostgresql) }
				]
			},
			{
				label: 'MAPS',
				items: [
					{ name: 'Leaflet', icon: si(siLeaflet) }
				]
			}
		],
		repo: 'https://github.com/FlaidHack/sanitair',
		caseStudy: {
			problem: { en: loremProblem, id: loremProblem },
			solution: { en: loremSolution, id: loremSolution }
		}
	},
	{
		slug: 'kuesioner',
		index: '12',
		order: 12,
		group: 'academic',
		title: 'Pusat Kuesioner',
		tag: 'Research questionnaire hub for UINSI Samarinda students',
		thumb: '/preview/image/pusat-kuesioner.webp',
		video: '',
		desc: 'One place to find student research questionnaires instead of links getting buried in group chats.',
		techPreview: [{ name: 'Laravel', icon: si(siLaravel) }, { name: 'Bootstrap', icon: si(siBootstrap) }, { name: 'MySQL', icon: si(siMysql) }],
		techGroups: [
			{
				label: 'FRONTEND',
				items: [
					{ name: 'Bootstrap', icon: si(siBootstrap) },
					{ name: 'Sass', icon: si(siSass) },
					{ name: 'Chart.js', icon: si(siChartdotjs) },
					{ name: 'Vite', icon: si(siVite) }
				]
			},
			{
				label: 'BACKEND',
				items: [
					{ name: 'Laravel', icon: si(siLaravel) },
					{ name: 'PHP', icon: si(siPhp) }
				]
			},
			{
				label: 'DATABASE',
				items: [
					{ name: 'MySQL', icon: si(siMysql) }
				]
			}
		],
		repo: 'https://github.com/itsflaid/sistem-informasi-pusat-kuisioner-penelitian',
		caseStudy: {
			problem: { en: loremProblem, id: loremProblem },
			solution: { en: loremSolution, id: loremSolution }
		}
	},
	{
		slug: 'smart-clinic',
		index: '13',
		order: 13,
		group: 'academic',
		title: 'Smart Clinic',
		tag: 'Clinic reservation system',
		thumb: '/preview/image/smart-clinic.webp',
		video: '',
		desc: 'Patients book doctor slots while receptionists manage schedules, appointment status, and medical records.',
		techPreview: [{ name: 'Vue 3', icon: si(siVuedotjs) }, { name: 'Laravel', icon: si(siLaravel) }, { name: 'MySQL', icon: si(siMysql) }],
		techGroups: [
			{
				label: 'FRONTEND',
				items: [
					{ name: 'Vue 3', icon: si(siVuedotjs) },
					{ name: 'TypeScript', icon: si(siTypescript) },
					{ name: 'Pinia', icon: si(siPinia) },
					{ name: 'Tailwind CSS', icon: si(siTailwindcss) },
					{ name: 'Vite', icon: si(siVite) }
				]
			},
			{
				label: 'BACKEND',
				items: [
					{ name: 'Laravel', icon: si(siLaravel) },
					{ name: 'Sanctum' }
				]
			},
			{
				label: 'DATABASE',
				items: [
					{ name: 'MySQL', icon: si(siMysql) }
				]
			},
			{
				label: 'TESTING',
				items: [
					{ name: 'Pest' },
					{ name: 'Vitest', icon: si(siVitest) }
				]
			}
		],
		repo: 'https://github.com/itsflaid/smart-clinic-system',
		caseStudy: {
			problem: { en: loremProblem, id: loremProblem },
			solution: { en: loremSolution, id: loremSolution }
		}
	},
	{
		slug: 'techgear',
		index: '14',
		order: 14,
		group: 'academic',
		title: 'TechGear Store',
		tag: 'Online computer accessories store',
		thumb: '/preview/image/techgear-store.webp',
		video: '',
		desc: 'A simple store with cart, orders, testimonials, and an admin panel for managing products.',
		techPreview: [{ name: 'PHP', icon: si(siPhp) }, { name: 'MySQL', icon: si(siMysql) }, { name: 'JavaScript', icon: si(siJavascript) }],
		techGroups: [
			{
				label: 'FRONTEND',
				items: [
					{ name: 'HTML', icon: si(siHtml5) },
					{ name: 'CSS', icon: si(siCss) },
					{ name: 'JavaScript', icon: si(siJavascript) }
				]
			},
			{
				label: 'BACKEND',
				items: [
					{ name: 'PHP Native', icon: si(siPhp) }
				]
			},
			{
				label: 'DATABASE',
				items: [
					{ name: 'MySQL', icon: si(siMysql) }
				]
			}
		],
		repo: 'https://github.com/itsflaid/techgear-store-v2',
		caseStudy: {
			problem: { en: loremProblem, id: loremProblem },
			solution: { en: loremSolution, id: loremSolution }
		}
	},

];

export const allProjects: Project[] = [...projects].sort((a, b) => a.order - b.order);

export const projectsByGroup = projectGroups.map((group) => ({
	...group,
	projects: allProjects.filter((p) => p.group === group.id)
}));
