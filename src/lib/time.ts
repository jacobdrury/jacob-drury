// Dates are counted in months since year 0, so Jan 2023 is 2023 * 12.
const monthNames = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
];

export function parseMonth(text: string) {
	const [month, year] = text.split(" ");
	return Number(year) * 12 + monthNames.indexOf(month);
}

export function currentMonth() {
	const date = new Date();
	return date.getFullYear() * 12 + date.getMonth() + (date.getDate() - 1) / 31;
}

export const yearOf = (at: number) => Math.floor(at / 12);
export const monthName = (at: number) => monthNames[Math.floor(at) % 12];
export const formatMonth = (at: number) => `${monthName(at)} ${yearOf(at)}`;

export function formatDuration(start: number, end: number) {
	const months = Math.max(1, Math.floor(end) - start);
	const years = Math.floor(months / 12);
	const rest = months % 12;
	return [years && `${years} yr`, rest && `${rest} mo`]
		.filter(Boolean)
		.join(" ");
}
