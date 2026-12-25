import { currentMonth, formatDuration, formatMonth } from "@/lib/time";

const byId = <T extends HTMLElement = HTMLElement>(id: string) =>
	document.getElementById(id) as T;

const app = byId("app");
const plot = byId("plot");
const tree = byId("rows");
const minimap = byId("minimap");
const viewWindow = byId("window");
const crosshair = byId("crosshair");
const inspector = byId("inspector");
const rows = [...tree.querySelectorAll<HTMLElement>(".row")];
const articles = [...inspector.querySelectorAll<HTMLElement>("article")];
const handles = [...minimap.querySelectorAll<HTMLElement>(".handle")];
const steps = [...inspector.querySelectorAll<HTMLButtonElement>("[data-step]")];
const zoomButton = (name: string) =>
	app.querySelector(`[data-zoom="${name}"]`) as HTMLButtonElement;

const phone = matchMedia("(max-width: 719px)");
const sheet = matchMedia("(max-width: 1099px)");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value: number, low: number, high: number) =>
	Math.min(high, Math.max(low, value));

// The page is built ahead of time, so move "now" to the visitor's date.
const now = currentMonth();
const domain = {
	start: Number(app.style.getPropertyValue("--d0")),
	end: now + 2.5,
};
app.style.setProperty("--now", String(now));
app.style.setProperty("--d1", String(domain.end));
for (const time of app.querySelectorAll<HTMLElement>("[data-open-since]")) {
	time.textContent = formatDuration(Number(time.dataset.openSince), now);
}

// Visible range

interface View {
	start: number;
	size: number;
}

const fullSize = domain.end - domain.start;
const minSize = 4;
const full: View = { start: domain.start, size: fullSize };
let view = { ...full };
let target = { ...full };
let frame = 0;
let lastFrame = 0;

function fitted({ start, size }: View): View {
	const next = clamp(size, minSize, fullSize);
	return { start: clamp(start, domain.start, domain.end - next), size: next };
}

const firstStart = Math.min(...rows.map((row) => Number(row.dataset.start)));
const labelWidth = 44;
const collegeLabelWidth = 190;
const plotWidth = () => minimap.clientWidth;

function draw() {
	const { start, size } = view;
	const end = start + size;
	for (const element of [plot, minimap]) {
		element.style.setProperty("--v0", String(start));
		element.style.setProperty("--vs", String(size));
	}
	const zoomed = size < fullSize - 0.05;
	minimap.classList.toggle("zoomed", zoomed);

	const monthWidth = plotWidth() / size;
	plot.dataset.level =
		monthWidth > 34 ? "month" : monthWidth > 15 ? "quarter" : "year";
	for (const row of rows) {
		const spanStart = Number(row.dataset.start);
		const spanEnd = Number(row.dataset.end ?? now);
		if (spanEnd <= start) row.dataset.off = "left";
		else if (spanStart >= end) row.dataset.off = "right";
		else delete row.dataset.off;
		const shown = spanEnd - Math.max(spanStart, start);
		const college = row.classList.contains("college");
		const needed = college ? collegeLabelWidth : labelWidth;
		const narrow = shown * monthWidth < needed;
		const room = (end - spanEnd) * monthWidth >= needed;
		row.classList.toggle("outside", room && (narrow || college));
		row.classList.toggle("before", narrow && !room);
	}

	if (phone.matches) return;
	const first = formatMonth(Math.max(start, firstStart));
	const last = end > now ? "now" : formatMonth(end);
	byId("range").textContent = `${first} to ${last}`;
	handles[0].ariaValueText = first;
	handles[1].ariaValueText = last;
	handles[0].ariaValueNow = start.toFixed(1);
	handles[1].ariaValueNow = end.toFixed(1);
	zoomButton("out").disabled = zoomButton("fit").disabled =
		target.size > fullSize - 0.05;
	zoomButton("in").disabled = target.size <= minSize;
}

function step(time: number) {
	const blend = 1 - Math.exp(-Math.min(time - lastFrame, 50) / 70);
	lastFrame = time;
	view.start += (target.start - view.start) * blend;
	view.size += (target.size - view.size) * blend;
	const gap =
		Math.abs(target.start - view.start) + Math.abs(target.size - view.size);
	if (gap < target.size * 0.0005) {
		view = { ...target };
		frame = 0;
	} else {
		frame = requestAnimationFrame(step);
	}
	draw();
}

function show(next: View, animate = true) {
	target = fitted(next);
	if (!animate || still.matches) {
		cancelAnimationFrame(frame);
		frame = 0;
		view = { ...target };
		draw();
	} else if (!frame) {
		lastFrame = performance.now();
		frame = requestAnimationFrame(step);
	}
}

/** Keeps the month at `anchor`, a share of the width, in place. */
function zoomBy(factor: number, anchor = 0.5, animate = true) {
	const { size } = fitted({ ...target, size: target.size * factor });
	const start = target.start + (target.size - size) * anchor;
	show({ start, size }, animate);
}

function zoomTo(row: HTMLElement) {
	const start = Number(row.dataset.start);
	const size = Number(row.dataset.end ?? now) - start;
	const padding = Math.max(size * 0.15, 0.6);
	show({ start: start - padding, size: size + padding * 2 });
}

// On phones, zoom changes how tall a month is.
const monthHeight = { min: 11, max: 34 };
let height = monthHeight.min;

function setHeight(next: number, y = innerHeight / 2) {
	const top = plot.getBoundingClientRect().top;
	const previous = height;
	height = clamp(next, monthHeight.min, monthHeight.max);
	app.style.setProperty("--ppm", `${height}px`);
	if (top < y) {
		scrollBy({ top: (y - top) * (height / previous - 1), behavior: "instant" });
	}
	drawHeight();
}

function drawHeight() {
	zoomButton("out").disabled = zoomButton("fit").disabled =
		height <= monthHeight.min;
	zoomButton("in").disabled = height >= monthHeight.max;
}

function zoom(kind?: string) {
	const factor = { in: 0.6, out: 1 / 0.6 }[kind ?? ""];
	if (phone.matches) {
		setHeight(factor ? height / factor : monthHeight.min);
	} else if (factor) {
		zoomBy(factor);
	} else {
		show(full);
	}
}

for (const button of app.querySelectorAll<HTMLElement>("[data-zoom]")) {
	button.addEventListener("click", () => zoom(button.dataset.zoom));
}

// Plot pointer input

const share = (x: number) => {
	const box = minimap.getBoundingClientRect();
	return (x - box.left) / box.width;
};

plot.addEventListener(
	"wheel",
	(event) => {
		if (phone.matches || share(event.clientX) < 0) return;
		const unit = event.deltaMode === 1 ? 16 : 1;
		const x = event.deltaX * unit;
		const y = event.deltaY * unit;
		if (Math.abs(x) > Math.abs(y) || event.shiftKey) {
			event.preventDefault();
			const distance = event.shiftKey ? x || y : x;
			show({
				...target,
				start: target.start + (distance / plotWidth()) * target.size,
			});
			return;
		}
		const factor = Math.exp(
			clamp(y, -120, 120) * (event.ctrlKey ? 0.01 : 0.003),
		);
		// At full size, scrolling out moves the page as usual.
		if (factor > 1 && target.size >= fullSize && !event.ctrlKey) return;
		event.preventDefault();
		zoomBy(factor, share(event.clientX));
	},
	{ passive: false },
);

const pointers = new Map<number, PointerEvent>();
let dragged = false;
let origin: { x: number; view: View } | undefined;
let pinch:
	| { gap: number; middle: number; view: View; height: number }
	| undefined;

function startPinch() {
	const [a, b] = [...pointers.values()];
	const gap = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
	const middle = share((a.clientX + b.clientX) / 2);
	pinch = { gap: Math.max(gap, 20), middle, view: { ...view }, height };
	dragged = true;
}

plot.addEventListener("pointerdown", (event) => {
	if (event.button !== 0) return;
	if (pointers.size === 0) dragged = false;
	if (!phone.matches && share(event.clientX) < 0) return;
	pointers.set(event.pointerId, event);
	origin = { x: event.clientX, view: { ...view } };
	if (pointers.size === 2) startPinch();
});

addEventListener("pointermove", (event) => {
	if (!pointers.has(event.pointerId) || !origin) return;
	pointers.set(event.pointerId, event);
	if (pinch && pointers.size === 2) {
		const [a, b] = [...pointers.values()];
		const gap = Math.max(
			Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
			20,
		);
		if (phone.matches) {
			setHeight(pinch.height * (gap / pinch.gap), (a.clientY + b.clientY) / 2);
			return;
		}
		const size = clamp(pinch.view.size * (pinch.gap / gap), minSize, fullSize);
		const month = pinch.view.start + pinch.middle * pinch.view.size;
		const middle = share((a.clientX + b.clientX) / 2);
		show({ start: month - middle * size, size }, false);
		return;
	}
	if (phone.matches) return;
	const distance = event.clientX - origin.x;
	if (!dragged && Math.abs(distance) < 5) return;
	dragged = true;
	plot.classList.add("panning");
	const { start, size } = origin.view;
	show({ start: start - (distance / plotWidth()) * size, size }, false);
});

function release(event: PointerEvent) {
	if (!pointers.delete(event.pointerId)) return;
	pinch = undefined;
	plot.classList.remove("panning");
	const [left] = pointers.values();
	if (left) origin = { x: left.clientX, view: { ...view } };
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);

function showCrosshair(event: PointerEvent) {
	const at = share(event.clientX);
	const month = view.start + at * view.size;
	const visible =
		event.pointerType === "mouse" &&
		at >= 0 &&
		month >= firstStart &&
		month <= now;
	plot.classList.toggle("hovering", visible);
	if (!visible) return;
	crosshair.style.setProperty("--at", String(month));
	(crosshair.firstElementChild as HTMLElement).textContent = formatMonth(month);
}
plot.addEventListener("pointermove", showCrosshair);
plot.addEventListener("pointerleave", () => plot.classList.remove("hovering"));

// Minimap

type Edge = "start" | "end";

function moveEdge(edge: Edge, month: number, from: View, animate = false) {
	const end = from.start + from.size;
	if (edge === "start") {
		const start = clamp(month, domain.start, end - minSize);
		show({ start, size: end - start }, animate);
	} else {
		const next = clamp(month, from.start + minSize, domain.end);
		show({ start: from.start, size: next - from.start }, animate);
	}
}

minimap.addEventListener("pointerdown", (event) => {
	if (event.button !== 0) return;
	event.preventDefault();
	const element = event.target as HTMLElement;
	const edge = element.dataset.edge as Edge | undefined;
	const monthAt = (x: number) =>
		domain.start + clamp(share(x), 0, 1) * fullSize;
	const from = { ...view };
	const pressed = monthAt(event.clientX);
	const moving =
		!edge &&
		minimap.classList.contains("zoomed") &&
		viewWindow.contains(element);
	if (edge) element.focus();
	minimap.classList.toggle("moving", moving);
	minimap.setPointerCapture(event.pointerId);
	const drag = new AbortController();
	minimap.addEventListener(
		"pointermove",
		({ clientX }) => {
			const month = monthAt(clientX);
			if (edge) {
				moveEdge(edge, month, from);
			} else if (moving) {
				show({ ...from, start: from.start + month - pressed }, false);
			} else if (Math.abs(clientX - event.clientX) > 4) {
				const start = Math.min(month, pressed);
				show({ start, size: Math.abs(month - pressed) }, false);
			}
		},
		{ signal: drag.signal },
	);
	const stop = () => {
		drag.abort();
		minimap.classList.remove("moving");
	};
	minimap.addEventListener("pointerup", stop, { signal: drag.signal });
	minimap.addEventListener("pointercancel", stop, { signal: drag.signal });
});
minimap.addEventListener("dblclick", () => show(full));

for (const handle of handles) {
	handle.addEventListener("keydown", (event) => {
		const edge = handle.dataset.edge as Edge;
		const amount = event.shiftKey ? 6 : 1;
		const delta = { ArrowLeft: -amount, ArrowRight: amount }[event.key];
		const at = edge === "start" ? target.start : target.start + target.size;
		const limit = { Home: domain.start, End: domain.end }[event.key];
		if (delta === undefined && limit === undefined) return;
		event.preventDefault();
		moveEdge(edge, limit ?? at + (delta ?? 0), target, true);
	});
}

// Selection

const selected = () =>
	rows.find((row) => row.ariaSelected === "true") as HTMLElement;
const visibleRows = () => rows.filter((row) => !row.hidden);

function expand(row: HTMLElement, open: boolean) {
	row.ariaExpanded = String(open);
	for (const child of rows) {
		if (child.dataset.parent === row.id) child.hidden = !open;
	}
	if (selected().hidden) select(row);
}

function select(row: HTMLElement) {
	const parent = rows.find(({ id }) => id === row.dataset.parent);
	if (row.hidden && parent) expand(parent, true);
	for (const other of rows) {
		other.ariaSelected = String(other === row);
		other.tabIndex = other === row ? 0 : -1;
	}
	for (const article of articles) {
		article.hidden = article.dataset.span !== row.id;
	}
	(inspector.querySelector(".inspector-body") as HTMLElement).scrollTop = 0;
	const order = visibleRows();
	steps[0].disabled = row === order[0];
	steps[1].disabled = row === order.at(-1);

	// Bring a span that is off screen back into the visible range.
	const start = Number(row.dataset.start);
	const end = Number(row.dataset.end ?? now);
	const outside = end <= target.start || start >= target.start + target.size;
	if (outside) {
		show({ ...target, start: (start + end) / 2 - target.size / 2 });
	}
}

function setInspector(open: boolean) {
	app.dataset.inspector = open ? "open" : "closed";
	inspector.style.removeProperty("--drag");
}

function revealAboveSheet(row: HTMLElement) {
	if (!sheet.matches) return;
	const { top, bottom } = row.getBoundingClientRect();
	const limit = innerHeight - inspector.offsetHeight - 16;
	const move = bottom > limit ? Math.min(bottom - limit, top - 16) : top - 16;
	if (bottom > limit || top < 16) {
		scrollBy({ top: move, behavior: still.matches ? "instant" : "smooth" });
	}
}

function open(row: HTMLElement, moveFocus = sheet.matches) {
	select(row);
	setInspector(true);
	revealAboveSheet(row);
	if (moveFocus) {
		const heading = articles
			.find((article) => !article.hidden)
			?.querySelector("h2");
		heading?.focus({ preventScroll: true });
	}
}

function close() {
	setInspector(false);
	selected().focus({ preventScroll: true });
}

function walk(by: number) {
	const order = visibleRows();
	return order[clamp(order.indexOf(selected()) + by, 0, order.length - 1)];
}

tree.addEventListener("click", (event) => {
	if (dragged) return;
	const element = event.target as HTMLElement;
	const row = element.closest<HTMLElement>(".row");
	if (!row) return;
	if (element.closest(".toggle")) {
		expand(row, row.ariaExpanded !== "true");
		return;
	}
	open(row);
	if (!sheet.matches) row.focus({ preventScroll: true });
});

tree.addEventListener("dblclick", (event) => {
	const row = (event.target as HTMLElement).closest<HTMLElement>(".row");
	if (row && !phone.matches) zoomTo(row);
});

tree.addEventListener("keydown", (event) => {
	if (event.metaKey || event.ctrlKey || event.altKey) return;
	const row = selected();
	const move = (next?: HTMLElement) => {
		if (!next) return;
		select(next);
		next.focus();
	};
	const pan = (by: number) =>
		show({ ...target, start: target.start + by * target.size });
	const actions: Record<string, () => void> = {
		ArrowDown: () => move(walk(1)),
		ArrowUp: () => move(walk(-1)),
		Home: () => move(visibleRows()[0]),
		End: () => move(visibleRows().at(-1)),
		ArrowLeft: () => {
			if (event.shiftKey) pan(-0.2);
			else if (row.ariaExpanded === "true") expand(row, false);
			else move(rows.find(({ id }) => id === row.dataset.parent));
		},
		ArrowRight: () => {
			if (event.shiftKey) pan(0.2);
			else if (row.ariaExpanded === "false") expand(row, true);
			else if (row.ariaExpanded === "true") move(walk(1));
		},
		Enter: () => open(row, true),
		" ": () => open(row, true),
		Escape: close,
		z: () => zoomTo(row),
		"+": () => zoom("in"),
		"=": () => zoom("in"),
		"-": () => zoom("out"),
		"0": () => zoom("fit"),
	};
	const action = actions[event.key];
	if (!action) return;
	event.preventDefault();
	action();
});

for (const button of app.querySelectorAll<HTMLElement>("[data-select]")) {
	button.addEventListener("click", () => {
		const row = byId(button.dataset.select ?? "");
		open(row, true);
		if (!sheet.matches && !inspector.contains(button)) {
			row.scrollIntoView({
				block: "nearest",
				behavior: still.matches ? "instant" : "smooth",
			});
		}
	});
}

for (const button of steps) {
	button.addEventListener("click", () => {
		const row = walk(Number(button.dataset.step));
		select(row);
		revealAboveSheet(row);
	});
}

byId("focus-span").addEventListener("click", () => zoomTo(selected()));
byId("close").addEventListener("click", close);
inspector.addEventListener("keydown", (event) => {
	if (event.key === "Escape") close();
});

// Sheet drag

inspector
	.querySelector<HTMLElement>(".inspector-bar")
	?.addEventListener("pointerdown", (event) => {
		if (!sheet.matches || (event.target as HTMLElement).closest("button")) {
			return;
		}
		const bar = event.currentTarget as HTMLElement;
		const drag = new AbortController();
		let distance = 0;
		bar.setPointerCapture(event.pointerId);
		inspector.classList.add("dragging");
		bar.addEventListener(
			"pointermove",
			({ clientY }) => {
				distance = Math.max(0, clientY - event.clientY);
				inspector.style.setProperty("--drag", `${distance}px`);
			},
			{ signal: drag.signal },
		);
		const stop = () => {
			drag.abort();
			inspector.classList.remove("dragging");
			if (distance > 80) close();
			else inspector.style.removeProperty("--drag");
		};
		bar.addEventListener("pointerup", stop, { signal: drag.signal });
		bar.addEventListener("pointercancel", stop, { signal: drag.signal });
	});

// Tabs

const tabs = [...app.querySelectorAll<HTMLElement>('[role="tab"]')];

function openTab(tab: HTMLElement) {
	for (const other of tabs) {
		const active = other === tab;
		other.ariaSelected = String(active);
		other.tabIndex = active ? 0 : -1;
		byId(other.getAttribute("aria-controls") ?? "").hidden = !active;
	}
}

for (const [i, tab] of tabs.entries()) {
	tab.addEventListener("click", () => openTab(tab));
	tab.addEventListener("keydown", ({ key }) => {
		const by = { ArrowLeft: -1, ArrowRight: 1 }[key];
		if (!by) return;
		const next = tabs[(i + by + tabs.length) % tabs.length];
		openTab(next);
		next.focus();
	});
}

// Email

const copy = byId<HTMLButtonElement>("copy");
let copied = 0;
copy.addEventListener("click", async () => {
	const status = byId("status");
	try {
		await navigator.clipboard.writeText(copy.dataset.email ?? "");
		status.textContent = "Email address copied";
		copy.classList.add("copied");
	} catch {
		status.textContent =
			"Your browser blocked copying. Select the address instead.";
	}
	clearTimeout(copied);
	copied = window.setTimeout(() => {
		copy.classList.remove("copied");
		status.textContent = "";
	}, 1800);
});

new ResizeObserver(draw).observe(minimap);
phone.addEventListener("change", () => (phone.matches ? drawHeight() : draw()));
select(selected());
draw();
if (phone.matches) drawHeight();
