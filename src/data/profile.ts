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
	/** A support job, drawn in a muted color and left out of the engineering total. */
	support?: boolean;
}

/** Oldest first. */
export const roles: Role[] = [
	{
		title: "Customer Support Team Lead",
		company: "ASAP",
		start: "Jun 2020",
		summary: "Managed a team of 12 support agents.",
		points: [
			"Planned the team's daily tasks so customer requests got finished on time.",
			"Set up systems that improved the team's productivity and customer satisfaction.",
		],
		support: true,
	},
	{
		title: "Technical Support Engineer",
		company: "ASAP",
		start: "Mar 2021",
		summary:
			"Wrote Slack bots in C# to automate work that other departments did by hand.",
		points: [
			"Worked with each department to decide what its bot should do.",
			"Connected the bots to the company's existing systems.",
			"Reproduced bugs and reported them to the engineering team.",
		],
		support: true,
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
		summary:
			"Built Go and GraphQL features for Fatigue Meter, an app for managing fatigue risk.",
		points: [
			"Saved fatigue predictions and model checkpoints in PostgreSQL so later calculations could resume from saved results.",
			"Added a GraphQL query that calculates fatigue predictions on demand.",
			"Built follow-up actions for fatigue assessments, from database storage to the GraphQL API and search.",
			"Extended flight schedule imports to handle flights with no known end time and keep them up to date.",
		],
	},
	{
		title: "Senior Software Engineer",
		company: employer,
		start: "May 2024",
		summary:
			"Built the background prediction, caching and data import systems behind Fatigue Meter's Go backend.",
		points: [
			"Built a Go service that recalculates fatigue predictions when schedules, sleep records or model settings change.",
			"Added a shared Valkey cache and batched GraphQL data loading to avoid repeated database queries.",
			"Moved imported data changes to Amazon SQS and processed schedule and personnel updates in parallel.",
			"Changed prediction storage to group results by day and write only the values that changed.",
		],
	},
	{
		title: "Technical Lead",
		company: employer,
		start: "Dec 2025",
		summary:
			"Led platform infrastructure for a new fatigue risk management system.",
		points: [
			"Led the setup of its Go backend, including gRPC services and a GraphQL gateway.",
			"Built the first version of its event system with PostgreSQL, NATS and Restate.",
			"Created service templates, shared Go packages and guides for engineers building new services.",
			"Set code review and commit standards, and added automated checks for them to GitLab CI.",
		],
	},
	{
		title: jobTitle,
		company: employer,
		start: "Aug 2026",
		summary: "Run day-to-day operations for our team of about 10 engineers.",
		points: [
			"Support the commercial engineering team through platform and developer experience work, and still write code as an individual contributor.",
			"Lead code review automation, including custom checks for Go, Protobuf and GraphQL.",
			"Built a Slack assistant in Go that lets employees request time off and links GitLab merge requests to review channels.",
			"Built release tooling that updates Linear, writes changelogs and announces releases in Slack.",
			"Develop the shared Go authentication library for sign-in, invitations and service access.",
		],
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
