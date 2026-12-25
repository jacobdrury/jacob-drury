// Everything the site says about Jacob. The page reads from here.
export const name = "Jacob Drury";
export const jobTitle = "Principal Software Engineer";
export const employer = "Pulsar Informatics";

export const email = {
	href: "mailto:jacobdrury75@gmail.com",
	label: "jacobdrury75@gmail.com",
};

export const links = [
	{ label: "GitHub", href: "https://github.com/jacobdrury" },
	{ label: "LinkedIn", href: "https://www.linkedin.com/in/jacobdrury/" },
];

export interface Role {
	title: string;
	company: string;
	/** Month the role started. */
	start: string;
	summary: string;
	points?: string[];
	/** A job held while studying, not a step in the engineering career. */
	college?: boolean;
}

// Placeholder copy until Jacob says what he can share about Pulsar.
const lorem = [
	"Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do.",
	"Ut enim ad minim veniam, quis nostrud exercitation ullamco.",
	"Duis aute irure dolor in reprehenderit in voluptate velit.",
	"Excepteur sint occaecat cupidatat non proident sunt in culpa.",
];

/** Oldest first. */
export const roles: Role[] = [
	{
		title: "Customer Support Team Lead",
		company: "ASAP",
		start: "Jun 2020",
		summary: "My college job. I managed a team of 12 support agents.",
		points: [
			"Planned the team's daily tasks so customer requests got finished on time.",
			"Set up systems that improved the team's productivity and customer satisfaction.",
		],
		college: true,
	},
	{
		title: "Technical Support Engineer",
		company: "ASAP",
		start: "Mar 2021",
		summary:
			"Part of my college job. I wrote Slack bots in C# to automate work that other departments did by hand.",
		points: [
			"Worked with each department to decide what its bot should do.",
			"Connected the bots to the company's existing systems.",
			"Reproduced bugs and reported them to the engineering team.",
		],
		college: true,
	},
	{
		title: "Software Engineer I",
		company: "ASAP",
		start: "Jun 2022",
		summary:
			"Led the design and build of a system that handles pending orders automatically.",
		points: [
			"Cut staffing costs by $20,000 a month and improved the customer's experience.",
			"Built the system with Node.js, AWS Lambda and Firebase Realtime Database.",
			"Worked with product and design to rebrand the whole dashboard that restaurants and employees use.",
		],
	},
	{
		title: "Software Engineer II",
		company: "Netchex",
		start: "Jan 2023",
		summary:
			"Led the move from .NET Framework to a .NET 7 microservice that is faster and easier to scale.",
		points: [
			"Built a global payroll setting that lets companies require pre-notes for direct deposit accounts. It won a client worth $500,000 a year.",
			"Raised automated test coverage by 50% in the task management product, with endpoint tests and unit tests for complex business logic.",
			"Designed and built an onboarding task that collects and imports Equal Employment Opportunity data, which cut work for HR admins.",
			"Put the microservices and UI projects in Docker to make local development and deployment easier.",
			"Mapped and documented which domains the team is responsible for.",
			"Worked with product and service teams to fix problems that clients reported.",
		],
	},
	{
		title: "Software Engineer",
		company: employer,
		start: "Nov 2023",
		summary: "Joined Pulsar to work with Go, AWS and GraphQL.",
	},
	{
		title: "Senior Software Engineer",
		company: employer,
		start: "May 2024",
		summary: "Promoted six months after joining.",
		points: lorem.slice(2),
	},
	{
		title: "Technical Lead",
		company: employer,
		start: "Dec 2025",
		summary: "Added the technical lead role to senior engineering work.",
		points: lorem.slice(0, 2),
	},
	{
		title: jobTitle,
		company: employer,
		start: "Aug 2026",
		summary: "My current role.",
		points: lorem,
	},
];

export interface Work {
	name: string;
	text: string;
	href: string;
}

export const projects: Work[] = [
	{
		name: "Homelab",
		text: "A Kubernetes cluster at home, running Talos Linux. Argo CD deploys everything from Git.",
		href: "https://github.com/jacobdrury/homelab",
	},
	{
		name: "Review Desk",
		text: "A desktop app for code review, written in Rust. It keeps pull requests on disk so the inbox opens without waiting on GitHub.",
		href: "https://github.com/jacobdrury/reviewdesk",
	},
	{
		name: "Grove",
		text: "A Go command line tool that gives every Git branch its own worktree and runs your setup hooks.",
		href: "https://github.com/jacobdrury/grove",
	},
	{
		name: "Dotfiles",
		text: "One chezmoi repo that sets up my Macs and my Arch Linux desktop.",
		href: "https://github.com/jacobdrury/dotfiles",
	},
];

/** Word for word from LinkedIn recommendations. */
export const quotes = [
	{
		text: "He is a fast analyst. His mental compiler is rarely wrong.",
		name: "Austin Jones",
		relation: "managed Jacob, then worked beside him as an engineer",
	},
	{
		text: "Jacob takes ownership of tasks, completing them with precision and diligence, even in high-pressure situations.",
		name: "Lelanya Zaunbrecher",
		relation: "managed Jacob on the ASAP support team",
	},
];

export const education = {
	degree: "BS in Computer Science",
	school: "University of Louisiana at Lafayette",
	year: "2022",
};
