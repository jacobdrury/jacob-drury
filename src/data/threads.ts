import {
	education,
	employer,
	patches,
	projects,
	quotes,
	roles,
	type Work,
} from "@/data/profile";

interface Item {
	name: string;
	text: string;
	href?: string;
}

export interface Thread {
	id: string;
	question: string;
	/** Open threads are still going on. Solved ones are in the past. */
	open: boolean;
	answer: string[];
	items?: Item[];
}

const rolesAt = (company: string): Item[] =>
	roles
		.filter((role) => role.company === company)
		.reverse()
		.map(({ title, start, summary, points = [] }) => ({
			name: `${title}, from ${start}`,
			text: [summary, ...points].join(" "),
		}));

const code: Work[] = [
	...projects.filter(({ name }) => name === "Review Desk" || name === "Grove"),
	...patches,
];

export const threads: Thread[] = [
	{
		id: "who",
		question: "Who are you, and what do you do?",
		open: true,
		answer: [
			`I'm Jacob, a principal software engineer at ${employer}. I work mostly on the backend, in Go and on AWS.`,
			"My first job in tech was running a customer support team, so I set this site up as a support inbox. Pick the question you came with.",
		],
	},
	{
		id: "pulsar",
		question: "What are you working on now?",
		open: true,
		answer: [
			`I joined ${employer} as a software engineer in November 2023 and I'm now a principal engineer there.`,
		],
		items: rolesAt(employer),
	},
	{
		id: "home",
		question: "What do you run at home?",
		open: true,
		answer: [
			"More servers than I need. The setup is public, so you can read all of it.",
		],
		items: projects.filter(
			({ name }) => name === "Homelab" || name === "Dotfiles",
		),
	},
	{
		id: "code",
		question: "Can I read some of your code?",
		open: true,
		answer: [
			"Yes. The first two are mine. The rest are pull requests merged into projects I use.",
		],
		items: code,
	},
	{
		id: "netchex",
		question: "What did you do at Netchex?",
		open: false,
		answer: ["I was a backend developer on .NET services for most of 2023."],
		items: rolesAt("Netchex"),
	},
	{
		id: "asap",
		question: "How did you get from support to engineering?",
		open: false,
		answer: [
			"I led a support team at ASAP, then started automating the work around me. Two years later I was on the engineering team.",
			`I finished my ${education.degree} at the ${education.school} in ${education.year}, while working there.`,
		],
		items: rolesAt("ASAP"),
	},
	{
		id: "references",
		question: "What do your old managers say?",
		open: false,
		answer: ["These are from my LinkedIn recommendations."],
		items: quotes.map((quote) => ({
			name: `${quote.name}, who ${quote.relation.replace("Jacob", "me").replace("him", "me")}`,
			text: `"${quote.text}"`,
		})),
	},
];
