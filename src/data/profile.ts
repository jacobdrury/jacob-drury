// Everything the site says about Jacob. All three concepts read from here.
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
}

/** Oldest first. */
export const roles: Role[] = [
	{
		title: "Customer Support Team Lead",
		company: "ASAP",
		start: "Jun 2020",
		summary: "Ran a team of 12 support agents and planned their daily work.",
	},
	{
		title: "Technical Support Engineer",
		company: "ASAP",
		start: "Mar 2021",
		summary:
			"Wrote Slack bots in C# to automate work that other departments did by hand.",
		points: [
			"Worked with each department to decide what its bot should do.",
			"Reproduced bugs and reported them to the engineering team.",
		],
	},
	{
		title: "Software Engineer I",
		company: "ASAP",
		start: "Jun 2022",
		summary:
			"Led the design and build of a system that handles pending orders without a person stepping in.",
		points: [
			"Built it on Node.js, AWS Lambda and Firebase Realtime Database.",
			"Worked with product and design to rebrand the dashboard used by restaurants and staff.",
		],
	},
	{
		title: "Software Engineer II",
		company: "Netchex",
		start: "Jan 2023",
		summary: "Moved a .NET Framework codebase to a .NET 7 microservice.",
		points: [
			"Raised automated test coverage by 50% in the task management product.",
			"Automated how new hires' equal employment data is collected and imported.",
			"Put the microservices and front ends in Docker for local development.",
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
		summary: "Promoted seven months after joining.",
	},
	{
		title: "Technical Lead",
		company: employer,
		start: "Dec 2025",
		summary: "Added the technical lead role to senior engineering work.",
	},
	{
		title: jobTitle,
		company: employer,
		start: "Aug 2026",
		summary: "My current role.",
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

/** Pull requests merged into other people's projects. */
export const patches: Work[] = [
	{
		name: "Restate Go SDK",
		text: "Fixed header serialization so handler calls and sends are deterministic.",
		href: "https://github.com/restatedev/sdk-go/pull/168",
	},
	{
		name: "Restate Go SDK",
		text: "Fixed JSON schema generation for optional protobuf enums.",
		href: "https://github.com/restatedev/sdk-go/pull/169",
	},
	{
		name: "proto",
		text: "Added the Restate plugins to the registry.",
		href: "https://github.com/moonrepo/proto/pull/951",
	},
	{
		name: "wsl, the Go whitespace linter",
		text: "Added support for cuddling assignments across a whole block.",
		href: "https://github.com/bombsimon/wsl/pull/163",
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
