import { quotes, roles } from "@/data/profile";
import { currentMonth, formatDuration, formatMonth, parseMonth } from "./time";

export interface Span {
	id: string;
	title: string;
	company: string;
	/** Missing on a company, which is a parent span. */
	parent?: string;
	start: number;
	/** Missing while the span is still running. */
	end?: number;
	hue: number;
	summary?: string;
	points?: string[];
	college?: boolean;
}

export const now = currentMonth();
const companyHues = [62, 172, 278];

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const companies = [...new Set(roles.map(({ company }) => company))];
const starts = roles.map(({ start }) => parseMonth(start));

/** Newest first, with each company above its own roles. */
export const spans: Span[] = companies
	.map((company, c) => {
		const own = roles.flatMap((role, i) =>
			role.company === company ? [i] : [],
		);
		const parent = slug(company);
		const children = own.map((i, n) => ({
			...roles[i],
			id: `${parent}-${slug(roles[i].title)}`,
			parent,
			start: starts[i],
			// A role ends when the next one starts.
			end: starts[i + 1],
			hue: companyHues[c] + (n - (own.length - 1) / 2) * 9,
		}));
		return [
			{
				id: parent,
				title: company,
				company,
				start: children[0].start,
				end: children.at(-1)?.end,
				hue: companyHues[c],
			},
			...children.toReversed(),
		];
	})
	.reverse()
	.flat();

export const firstStart = Math.min(...starts);
/** The first job after college. */
export const engineeringStart =
	starts[roles.findIndex(({ college }) => !college)];

export const domain = {
	start: firstStart - 1.5,
	end: now + 2.5,
};

export const companyOf = (span: Span) =>
	spans.find(({ id }) => id === (span.parent ?? span.id)) as Span;

export const rolesAt = (span: Span) =>
	spans.filter(({ parent }) => parent === companyOf(span).id);

export const notesFor = ({ company }: Span) =>
	quotes.filter(({ relation }) => relation.includes(company));

export const spanStyle = ({ start, end, hue }: Span) =>
	`--s:${start};--e:${end ?? "var(--now)"};--h:${hue}`;

export const spanDuration = ({ start, end }: Span) =>
	formatDuration(start, end ?? now);

export const spanDates = ({ start, end }: Span) =>
	`${formatMonth(start)} to ${end ? formatMonth(end) : "now"}`;
