// Draws the planet scenes at build time. The same seed always gives the same shape.
export const width = 1600;
export const height = 900;

function random(seed: number) {
	let state = seed;
	return () => {
		state = (state * 16807) % 2147483647;
		return state / 2147483647;
	};
}

interface Ridge {
	seed: number;
	/** Height of the ridge line, measured from the top of the scene. */
	y: number;
	/** How far peaks rise and fall around that line. */
	swing: number;
	/** Distance between points. */
	step: number;
	jagged?: boolean;
}

/** A hill or mountain silhouette, filled down to the bottom edge. */
export function ridge({ seed, y, swing, step, jagged }: Ridge) {
	const next = random(seed);
	const points: [number, number][] = [];
	for (let x = -step; x <= width + step; x += step) {
		const side = points.length % 2 ? -1 : 1;
		points.push([x, Math.round(y + side * swing * (0.35 + next() * 0.65))]);
	}
	const line = points
		.map(([x, top], i) => {
			if (i === 0) return `M${x} ${top}`;
			if (jagged) return `L${x} ${top}`;
			const [fromX, fromTop] = points[i - 1];
			const middle = (fromX + x) / 2;
			return `C${middle} ${fromTop} ${middle} ${top} ${x} ${top}`;
		})
		.join("");
	return `${line}V${height}H${-step}Z`;
}

interface Forest {
	seed: number;
	/** Where the trunks meet the ground. */
	y: number;
	/** Tallest tree. */
	tall: number;
	gap: number;
}

/** A row of conifers. */
export function forest({ seed, y, tall, gap }: Forest) {
	const next = random(seed);
	let path = "";
	for (let x = 0; x <= width; x += gap * (0.6 + next() * 0.8)) {
		const size = tall * (0.55 + next() * 0.45);
		const half = size * 0.17;
		const top = y - size;
		for (const [from, to, spread] of [
			[0, 0.4, 0.55],
			[0.22, 0.68, 0.8],
			[0.48, 0.92, 1],
		]) {
			path += `M${Math.round(x)} ${Math.round(top + size * from)}l${Math.round(half * spread)} ${Math.round(size * (to - from))}h${Math.round(-2 * half * spread)}Z`;
		}
		path += `M${Math.round(x - 6)} ${Math.round(y - size * 0.1)}h12V${height}h-12Z`;
	}
	return path;
}
