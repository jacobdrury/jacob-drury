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
for (const row of rows) {
	if (row.dataset.end) continue;
	const start = Number(row.dataset.start);
	const title = row.querySelector(".title")?.textContent;
	row.ariaLabel = `${title}, ${formatMonth(start)} to now, ${formatDuration(start, now)}`;
}
for (const handle of handles) handle.ariaValueMax = domain.end.toFixed(1);

const ticks = [...plot.querySelectorAll<HTMLElement>(".tick")].map(
	(element) => ({
		element,
		at: Number(element.style.getPropertyValue("--at")),
	}),
);
for (const { element, at } of ticks) element.hidden = at > now;
const nowLine = plot.querySelector(".now-line") as HTMLElement;
const nowLabel = nowLine.firstElementChild as HTMLElement;
const crosshairLabel = crosshair.firstElementChild as HTMLElement;

/** Unlike `disabled`, this keeps focus on the button. */
function setDisabled(button: HTMLElement, disabled: boolean) {
	button.ariaDisabled = String(disabled);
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
const isFull = () => target.size > fullSize - 0.05;

function fitted({ start, size }: View): View {
	const next = clamp(size, minSize, fullSize);
	return { start: clamp(start, domain.start, domain.end - next), size: next };
}

const firstStart = Math.min(...rows.map((row) => Number(row.dataset.start)));
// How wide a bar must be to hold its label. Hidden labels measure 0, so each
// width is kept from when the label was last on screen.
const labelWidths = new Map<HTMLElement, number>();
function labelWidth(row: HTMLElement) {
	const known = labelWidths.get(row);
	if (known) return known;
	const label = row.querySelector<HTMLElement>(".bar-label");
	const width = label?.offsetWidth ? label.offsetWidth + 14 : 0;
	labelWidths.set(row, width);
	return width;
}
const plotWidth = () => minimap.clientWidth;

/** Keeps a line's label inside the plot while the line is near an edge. */
function placeLabel(line: HTMLElement, label: HTMLElement, x: number) {
	const reach = label.offsetWidth / 2 + 4;
	const center = clamp(x, reach, plotWidth() - reach);
	line.style.setProperty("--shift", `${center - x}px`);
	return { center, reach };
}

type Placed = ReturnType<typeof placeLabel>;
/** Room for half of a tick's own label, such as "2023". */
const tickReach = 16;
let nowPlaced: Placed = { center: 0, reach: 0 };

const overlaps = (label: Placed, center: number, reach = tickReach) =>
	Math.abs(center - label.center) < label.reach + reach;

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
		const shown = Math.min(spanEnd, end) - Math.max(spanStart, start);
		const college = row.classList.contains("college");
		const needed = labelWidth(row);
		const narrow = shown * monthWidth < needed;
		const room = (end - spanEnd) * monthWidth >= needed;
		row.classList.toggle("outside", room && (narrow || college));
		row.classList.toggle("before", narrow && !room);
	}

	if (phone.matches) return;
	const width = plotWidth();
	nowLine.hidden = now < start || now > end;
	nowPlaced = placeLabel(nowLine, nowLabel, (now - start) * monthWidth);
	for (const { element, at } of ticks) {
		const x = (at - start) * monthWidth;
		element.classList.toggle("edge", x < 18 || x > width - 18);
		element.classList.toggle(
			"under-now",
			!nowLine.hidden && overlaps(nowPlaced, x),
		);
	}
	// The handles stay whole when the window touches an end.
	const share = width / fullSize;
	const inset = (gap: number) => `${clamp(6 - gap * share, 0, 6)}px`;
	handles[0].style.setProperty("--inset", inset(start - domain.start));
	handles[1].style.setProperty("--inset", inset(domain.end - end));
	const first = formatMonth(Math.max(start, firstStart));
	const last = end > now ? "now" : formatMonth(end);
	byId("range").textContent = `${first} to ${last}`;
	handles[0].ariaValueText = first;
	handles[1].ariaValueText = last;
	handles[0].ariaValueNow = start.toFixed(1);
	handles[1].ariaValueNow = end.toFixed(1);
	setDisabled(zoomButton("out"), isFull());
	setDisabled(zoomButton("fit"), isFull());
	setDisabled(zoomButton("in"), target.size <= minSize);
	drawCrosshair();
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
	if (phone.matches) return;
	const start = Number(row.dataset.start);
	const size = Number(row.dataset.end ?? now) - start;
	const padding = Math.max(size * 0.15, 0.6);
	show({ start: start - padding, size: size + padding * 2 });
}

// On phones, zoom changes how tall a month is.
const monthHeight = { min: 14, max: 34 };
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
	nowLine.hidden = false;
	for (const { element, at } of ticks) {
		element.classList.toggle("under-now", (now - at) * height < 14);
	}
	setDisabled(zoomButton("out"), height <= monthHeight.min);
	setDisabled(zoomButton("fit"), height <= monthHeight.min);
	setDisabled(zoomButton("in"), height >= monthHeight.max);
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
	button.addEventListener("click", () => {
		if (button.ariaDisabled !== "true") zoom(button.dataset.zoom);
	});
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
		// Scrolling moves the page when the zoom can't change, or when the
		// page is part way down and the timeline is at full size.
		const stuck = factor > 1 ? isFull() : target.size <= minSize;
		if (!event.ctrlKey && (stuck || (isFull() && scrollY > 0))) return;
		event.preventDefault();
		zoomBy(factor, share(event.clientX));
	},
	{ passive: false },
);

const pointers = new Map<number, PointerEvent>();
let dragged = false;
let origin: { x: number; view: View } | undefined;
let focusBefore: Element | null = null;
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
	// Control and click opens the context menu on a Mac.
	if (event.button !== 0 || event.ctrlKey) return;
	if (pointers.size === 0) dragged = false;
	if (!phone.matches && share(event.clientX) < 0) return;
	pointers.set(event.pointerId, event);
	origin = { x: event.clientX, view: { ...view } };
	focusBefore = document.activeElement;
	if (pointers.size === 2) startPinch();
});

addEventListener("pointermove", (event) => {
	if (!pointers.has(event.pointerId) || !origin) return;
	if (event.pointerType === "mouse" && event.buttons === 0) {
		release(event);
		return;
	}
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
	if (!dragged) restoreFocus();
	dragged = true;
	plot.classList.add("panning");
	const { start, size } = origin.view;
	show({ start: start - (distance / plotWidth()) * size, size }, false);
});

/** Pressing on a row focuses it, but a drag must leave the focus alone. */
function restoreFocus() {
	const focused = document.activeElement as HTMLElement;
	if (focused === focusBefore) return;
	if (focusBefore === document.body) focused.blur();
	else (focusBefore as HTMLElement).focus({ preventScroll: true });
}

function release(event: PointerEvent) {
	if (!pointers.delete(event.pointerId)) return;
	pinch = undefined;
	plot.classList.remove("panning");
	const [left] = pointers.values();
	if (left) origin = { x: left.clientX, view: { ...view } };
	// The click that ends a drag comes first, and is ignored.
	else setTimeout(() => (dragged = false));
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);

// Kept between moves, because the view can change under a still mouse.
let mouseX: number | null = null;

function drawCrosshair() {
	const at = mouseX === null ? -1 : share(mouseX);
	const month = view.start + at * view.size;
	const visible = at >= 0 && month >= firstStart && month <= now;
	plot.classList.toggle("hovering", visible);
	if (!visible) {
		for (const label of plot.querySelectorAll(".covered")) {
			label.classList.remove("covered");
		}
		return;
	}
	crosshair.style.setProperty("--at", String(month));
	crosshairLabel.textContent = formatMonth(month);
	const placed = placeLabel(crosshair, crosshairLabel, at * plotWidth());
	const monthWidth = plotWidth() / view.size;
	for (const { element, at } of ticks) {
		const x = (at - view.start) * monthWidth;
		element.classList.toggle("covered", overlaps(placed, x));
	}
	nowLine.classList.toggle(
		"covered",
		overlaps(placed, nowPlaced.center, nowPlaced.reach),
	);
}
plot.addEventListener("pointermove", (event) => {
	mouseX = event.pointerType === "mouse" ? event.clientX : null;
	drawCrosshair();
});
plot.addEventListener("pointerleave", () => {
	mouseX = null;
	drawCrosshair();
});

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
	let selecting = false;
	minimap.addEventListener(
		"pointermove",
		({ clientX }) => {
			const month = monthAt(clientX);
			if (edge) {
				moveEdge(edge, month, from);
			} else if (moving) {
				show({ ...from, start: from.start + month - pressed }, false);
			} else if (selecting || Math.abs(clientX - event.clientX) > 4) {
				selecting = true;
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
	const finish = () => {
		stop();
		// A click outside the window moves the window there.
		if (!edge && !moving && !selecting && !isFull()) {
			show({ ...target, start: pressed - target.size / 2 });
		}
	};
	minimap.addEventListener("pointerup", finish, { signal: drag.signal });
	minimap.addEventListener("pointercancel", stop, { signal: drag.signal });
});
minimap.addEventListener("dblclick", () => show(full));

for (const handle of handles) {
	handle.addEventListener("keydown", (event) => {
		const edge = handle.dataset.edge as Edge;
		const amount = event.shiftKey ? 6 : 1;
		const delta = {
			ArrowLeft: -amount,
			ArrowDown: -amount,
			ArrowRight: amount,
			ArrowUp: amount,
			PageDown: -6,
			PageUp: 6,
		}[event.key];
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

function drawSteps() {
	const order = visibleRows();
	setDisabled(steps[0], selected() === order[0]);
	setDisabled(steps[1], selected() === order.at(-1));
}

function expand(row: HTMLElement, open: boolean) {
	row.ariaExpanded = String(open);
	for (const child of rows) {
		if (child.dataset.parent === row.id) child.hidden = !open;
	}
	const hidden = rows.length - visibleRows().length;
	tree.style.setProperty("--hidden-rows", String(hidden));
	if (selected().hidden) select(row);
	drawSteps();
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
	drawSteps();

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

function revealAboveSheet(element: HTMLElement) {
	if (!sheet.matches) return;
	const { top, bottom } = element.getBoundingClientRect();
	const limit = innerHeight - inspector.offsetHeight - 16;
	const move = bottom > limit ? Math.min(bottom - limit, top - 16) : top - 16;
	if (bottom > limit || top < 16) {
		scrollBy({ top: move, behavior: still.matches ? "instant" : "smooth" });
	}
}

function open(row: HTMLElement, moveFocus = sheet.matches) {
	select(row);
	setInspector(true);
	// Wait for the sheet, so a second click can't land on something else.
	setTimeout(() => {
		if (app.dataset.inspector === "open" && row === selected()) {
			revealAboveSheet(row);
		}
	}, 300);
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
	const element = event.target as HTMLElement;
	const row = element.closest<HTMLElement>(".row");
	if (row && !sheet.matches && !element.closest(".toggle")) zoomTo(row);
});

tree.addEventListener("keydown", (event) => {
	if (event.metaKey || event.ctrlKey || event.altKey) return;
	const row = (event.target as HTMLElement).closest<HTMLElement>(".row");
	if (!row) return;
	const move = (next?: HTMLElement) => {
		if (!next) return;
		select(next);
		next.focus();
	};
	const pan = (by: number) => {
		if (phone.matches) return;
		show({ ...target, start: target.start + by * target.size });
	};
	const actions: Record<string, () => void> = {
		ArrowDown: () => move(walk(1)),
		ArrowUp: () => move(walk(-1)),
		Home: () => move(visibleRows()[0]),
		End: () => move(visibleRows().at(-1)),
		ArrowLeft: () => {
			if (event.shiftKey) pan(-0.2);
			else if (row.ariaExpanded === "true" && !phone.matches)
				expand(row, false);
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
	const { key } = event;
	const action = actions[key.length === 1 ? key.toLowerCase() : key];
	if (!action) return;
	event.preventDefault();
	// The mouse can focus a row without selecting it.
	if (row !== selected()) select(row);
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
		if (button.ariaDisabled === "true") return;
		const row = walk(Number(button.dataset.step));
		select(row);
		revealAboveSheet(row);
	});
}

byId("focus-span").addEventListener("click", () => zoomTo(selected()));
byId("close").addEventListener("click", close);
document.addEventListener("keydown", (event) => {
	if (event.key !== "Escape" || event.defaultPrevented) return;
	const sheetOpen = sheet.matches && app.dataset.inspector === "open";
	if (sheetOpen || inspector.contains(document.activeElement)) close();
});

// Tabbing past the open sheet must not land on something it covers.
app.addEventListener("focusin", (event) => {
	const element = event.target as HTMLElement;
	if (app.dataset.inspector !== "open" || inspector.contains(element)) return;
	if (element.matches(":focus-visible")) revealAboveSheet(element);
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
		const started = performance.now();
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
			const speed = distance / (performance.now() - started);
			if (distance > 80 || (distance > 24 && speed > 0.4)) close();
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
	let failed = false;
	try {
		await navigator.clipboard.writeText(copy.dataset.email ?? "");
		status.textContent = "Email address copied";
	} catch {
		failed = true;
		status.textContent =
			"Your browser blocked copying. The address is selected, so you can copy it yourself.";
		getSelection()?.selectAllChildren(byId("address"));
	}
	copy.classList.toggle("copied", !failed);
	status.classList.toggle("failed", failed);
	clearTimeout(copied);
	copied = window.setTimeout(
		() => {
			copy.classList.remove("copied");
			status.classList.remove("failed");
			status.textContent = "";
		},
		failed ? 7000 : 1800,
	);
});

new ResizeObserver(draw).observe(minimap);
document.fonts.ready.then(() => {
	labelWidths.clear();
	draw();
});
const printing = matchMedia("print");
phone.addEventListener("change", () => {
	if (printing.matches) return;
	if (!phone.matches) {
		draw();
		return;
	}
	// Phones have no toggles, so nothing may stay collapsed.
	for (const row of rows) if (row.ariaExpanded === "false") expand(row, true);
	drawHeight();
});
// The panel and the sheet each start from their own default.
let wasSheet = sheet.matches;
sheet.addEventListener("change", () => {
	// Printing changes the width for a moment, which must not reset anything.
	if (printing.matches || sheet.matches === wasSheet) return;
	wasSheet = sheet.matches;
	const focused = inspector.contains(document.activeElement);
	app.dataset.inspector = "auto";
	if (focused && sheet.matches) selected().focus({ preventScroll: true });
});
// Turning a device can leave the selected role under the sheet. Only the width
// counts, because a phone's address bar changes the height while scrolling.
let lastWidth = innerWidth;
let settled = 0;
addEventListener("resize", () => {
	if (printing.matches || innerWidth === lastWidth) return;
	lastWidth = innerWidth;
	clearTimeout(settled);
	settled = window.setTimeout(() => {
		if (app.dataset.inspector === "open") revealAboveSheet(selected());
	}, 200);
});
select(selected());
draw();
if (phone.matches) drawHeight();
