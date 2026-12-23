// At 20 fps, the second ticket takes one extra trip through Code and Test.
// Only the first ticket needs intake. Hold the planner while the brief splits.
const splitFrames = 15;
// The next ticket is already at Code when the previous delivery finishes.
const codeStart = 58;
const ticketFrames = 144;
const retryFrames = 70;
// Give the first coding pass time to overlap the previous launch.
const codingOverlap = 16;
const second = ticketFrames + splitFrames + codingOverlap;
const third = second + ticketFrames - codeStart + retryFrames;
// Final handoff starts at ticket time 116 and takes 12 frames.
// The person starts reaching early enough for the brief to drop during it.
const nextIntake = third - (ticketFrames - 116) - 8;
const starts = [0, second, third];
const launchFrame = third + ticketFrames - codeStart;
// The final Code → Test move brings the new brief to Plan. The new
// tickets fan out immediately, then the first leaves with Test → Ship.
const planArrival = 32;
const nextArrival = third + 88 - codeStart;
export const loopFrames = nextArrival - planArrival;
const rocketEnd = launchFrame + 64;
const switchFrame = launchFrame + 8;
export function factoryFrame(frame: number) {
	// Keep the outgoing ticket in view until it has entered the rocket.
	const batch = Math.max(0, Math.floor((frame - switchFrame) / loopFrames) + 1);
	const f = frame - batch * loopFrames;
	const planning = f >= nextArrival ? f - loopFrames : f;
	const job = f >= starts[2] ? 2 : f >= starts[1] ? 1 : 0;
	const elapsed = f - starts[job];
	const firstPass = elapsed - Math.min(splitFrames, Math.max(0, elapsed - 43));
	const age =
		job === 0
			? firstPass - Math.min(codingOverlap, Math.max(0, (firstPass - codeStart) / 2))
			: elapsed + codeStart;
	const retry = job === 1 && age >= 114;
	const failed = retry && age < 142;
	// Resume the ordinary timeline when the failed card returns to the coder.
	const t = retry && age >= 128 ? age - retryFrames : age;
	const station = failed
		? age < 125
			? 3
			: 2
		: t < 26
			? 0
			: t < 52
				? 1
				: t < 82
					? 2
					: t < 121
						? 3
						: 4;
	const active = job === 2 && t >= 75 && t < 100 ? (t < 88 ? 0 : 1) : station;
	return { job, age, t, active, failed, retry, batchFrame: f, planning, batch };
}
export function drawFactory(
	c: CanvasRenderingContext2D,
	f: number,
	style: 'mitts' | 'claws' = 'claws'
) {
	const { job, age, t, failed, retry, active, batchFrame, planning, batch } = factoryFrame(f);
	const ink = '#202438',
		steel = '#828ca3',
		light = '#c4cddd',
		white = '#fffdf6',
		red = '#ff542b',
		gold = '#ffb51b',
		blue = '#62b3ff',
		purple = '#b19aff',
		mint = '#50d2ac',
		orange = '#ff833e';
	const round = Math.round,
		sin = Math.sin,
		phase = (n: number) => Math.PI * 2 * n;
	const ease = (n: number) => {
		n = Math.min(1, Math.max(0, n));
		return n * n * (3 - 2 * n);
	};
	function box(x: number, y: number, w: number, h: number, color: string) {
		c.fillStyle = color;
		c.fillRect(round(x), round(y), round(w), round(h));
	}
	function line(x: number, y: number, u: number, v: number, size: number, color: string) {
		const n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y)));
		for (let i = 0; i <= n; i++)
			box(
				x + ((u - x) * i) / n - Math.floor(size / 2),
				y + ((v - y) * i) / n - Math.floor(size / 2),
				size,
				size,
				color
			);
	}
	// Keep the task stripe throughout the run. The symbol and progress marks
	// record the last completed operation, even in transit between stations.
	function ticket(x: number, y: number, index: number, stage: -1 | 0 | 1 | 2 | 3 | 4) {
		c.save();
		c.translate(round(x), round(y));
		const colors = [blue, purple, mint, orange];
		const accent = stage === 4 ? red : stage === -1 ? white : colors[stage];
		box(-11, -11, 22, 21, ink);
		box(-10, -10, 20, 3, [orange, blue, mint][index % 3]);
		box(-10, -7, 20, 12, stage === 0 ? white : stage === 1 ? ink : accent);
		if (stage === -1) {
			for (let j = 0; j < 3; j++) box(-6, -5 + j * 3, 12 - j * 2, 2, steel);
		} else if (stage === 4) {
			line(-4, -5, 4, 3, 3, white);
			line(4, -5, -4, 3, 3, white);
		} else if (stage === 0) {
			for (let j = 0; j < 3; j++) {
				box(-7, -5 + j * 3, 2, 2, '#2875bd');
				box(-3, -5 + j * 3, 10 - j * 2, 2, '#414967');
			}
		} else if (stage === 1) {
			for (const d of [-1, 1]) {
				line(d * 5, -5, d * 9, -1, 2, purple);
				line(d * 9, -1, d * 5, 3, 2, purple);
			}
			line(2, -5, -1, 3, 2, white);
		} else if (stage === 2) {
			line(-5, -1, -2, 2, 3, ink);
			line(-2, 2, 5, -5, 3, ink);
		} else {
			// Sealed parcel at the launch pad.
			box(-6, -6, 12, 10, ink);
			box(-5, -5, 10, 8, '#ffdf91');
			box(-1, -5, 2, 4, ink);
			box(-4, 1, 3, 1, ink);
		}
		for (let j = 0; j < 4; j++)
			box(-9 + 5 * j, 6, 4, 3, j <= (stage === 4 ? 1 : stage) ? colors[j] : '#4c5062');
		c.restore();
	}
	function bot(i: number, x: number, y: number, color: string) {
		const jacket = ['#344771', '#7656c0', '#278977', '#db4923'][i];
		box(x - 9, 59, 6, 9, steel);
		box(x + 4, 59, 6, 9, steel);
		box(x - 10, 65, 9, 3, ink);
		box(x + 4, 65, 9, 3, ink);
		box(x - 10, 47, 21, 14, jacket);
		box(x - 8, 49, 17, 10, color);
		if (i === 0) {
			box(x - 9, 49, 19, 12, jacket);
			for (let j = 0; j < 6; j++) box(x - 5 + j, 49 + j, 13 - j * 2, 1, white);
			box(x, 50, 3, 9, red);
			box(x - 1, 50, 5, 2, red);
			box(x - 1, 56, 5, 2, red);
			box(x - 8, 55, 5, 2, white);
		} else if (i === 1) {
			box(x - 12, 46, 24, 6, jacket);
			box(x - 5, 51, 2, 5, white);
			box(x + 4, 51, 2, 5, white);
		} else {
			box(x - 6, 50, 13, 7, white);
			box(x - 4, 52, 9, 3, jacket);
		}
		c.save();
		c.translate(round(x), round(y));
		box(-1, -17, 3, 8, steel);
		box(-3, -19, 7, 4, color);
		box(-16, -5, 32, 10, steel);
		box(-13, -8, 27, 16, color);
		box(-11, -10, 23, 20, color);
		box(-10, -6, 22, 13, white);
		box(-9, -5, 20, 11, ink);
		const blink = (f + i * 13) % 60 < 3;
		for (const eye of [-4, 5]) box(eye, blink ? 2 : -2, 3, blink ? 1 : 6, color);
		if (i === 0) {
			box(-12, -6, 26, 2, ink);
			box(0, -5, 2, 11, white);
			box(-11, 1, 2, 5, ink);
			box(11, 1, 2, 5, ink);
			box(-12, 6, 26, 2, ink);
		} else if (i === 1) {
			box(-13, -13, 26, 3, jacket);
			box(-15, -11, 3, 13, jacket);
			box(12, -11, 3, 13, jacket);
			for (const a of [-17, 12]) {
				box(a, -6, 6, 13, '#503c86');
				box(a + 1, -4, 3, 9, purple);
			}
			box(-15, 6, 2, 5, ink);
			box(-15, 10, 10, 2, ink);
			box(-7, 9, 5, 4, ink);
		} else if (i === 2) {
			box(-14, -10, 28, 4, '#22796b');
			box(-11, -13, 22, 4, mint);
			box(-16, -8, 33, 3, gold);
			box(-10, -5, 22, 2, white);
			box(0, -4, 2, 8, white);
		} else {
			box(-13, -11, 27, 5, white);
			box(-10, -13, 21, 2, white);
			box(-3, -13, 6, 7, red);
			box(-15, -5, 3, 11, white);
			box(13, -5, 3, 11, white);
		}
		c.restore();
	}
	function hand(x: number, y: number, color: string, down = false) {
		c.save();
		c.translate(round(x), round(y));
		if (down) c.rotate(Math.PI / 2);
		if (style === 'mitts') {
			box(-4, -2, 8, 5, color);
			box(-3, -3, 6, 7, color);
			box(-2, -4, 3, 2, color);
		} else {
			box(-4, -3, 3, 6, ink);
			box(-3, -4, 7, 3, color);
			box(-3, 1, 7, 3, color);
			box(3, -3, 2, 2, color);
			box(3, 1, 2, 2, color);
		}
		c.restore();
	}
	function arm(x: number, y: number, u: number, v: number, color: string, down = false) {
		const bend = round((x + u) / 2);
		const sleeve = style === 'mitts' ? color : steel;
		box(x - 1, y - 2, bend - x + 3, 4, sleeve);
		box(bend - 2, Math.min(y, v) - 1, 4, Math.abs(v - y) + 3, sleeve);
		box(bend, v - 1, u - bend, 3, steel);
		hand(u, v, color, down);
	}
	function resting(x: number, color: string) {
		box(x - 2, 52, 4, 8, style === 'mitts' ? color : steel);
		hand(x, 61, color, true);
	}
	// Roller displacement follows the same path as the ticket, including reverse travel.
	const intake =
		batchFrame < nextIntake ? (batch === 0 ? batchFrame : Infinity) : batchFrame - nextIntake;
	const spread = ease((planning - planArrival) / 10);
	const pendingX = (i: number) => 144 + (1 - i) * 24 * spread;
	const release = ease((t - 45) / 13);
	const returning = retry && age < 128;
	const handoff = returning ? 0 : ease((t - 116) / 12);
	const travel =
		96 * ease((t - 19) / 13) +
		(pendingX(job) - 144) * (1 - release) +
		96 * (release + ease((t - 75) / 13) + (returning ? -ease((age - 120) / 8) : handoff));
	c.clearRect(0, 0, 480, 123);
	for (let x = 0; x < 480; x += 96) {
		for (const foot of [x + 18, x + 78]) {
			box(foot - 2, 73, 4, 25, '#b7b9c3');
			box(foot - 2, 110, 4, 7, steel);
			box(foot - 4, 117, 9, 2, '#44485b');
		}
		box(x + 10, 68, 76, 3, steel);
		box(x + 10, 71, 76, 2, '#44485b');
	}
	box(0, 98, 480, 12, '#555b70');
	box(0, 100, 480, 8, '#383949');
	for (let x = (round(travel) % 8) - 8; x < 480; x += 8) {
		box(x + 1, 101, 6, 6, '#a2a8b8');
		box(x + 3, 103, 2, 2, '#45485b');
	}
	c.save();
	c.beginPath();
	c.rect(0, 73, 480, 25);
	c.clip();
	const state = failed ? 4 : t < planArrival ? -1 : t < 72 ? 0 : t < 114 ? 1 : t < 128 ? 2 : 3;
	// Each successful transfer advances the next card by one station.
	// Slide the remaining card into the planner's dispatch position.
	if (batchFrame >= planArrival) {
		for (let i = 2; i > job; i--) {
			const x = job === 0 ? pendingX(i) : 144;
			const destination = i === job + 1 ? 240 : 144;
			ticket(x + (destination - x) * handoff, 88, i, 0);
		}
	}
	const drop = ease((t - 12) / 5);
	ticket(48 + travel, 63 + 25 * (drop - ease((t - 133) / 4)), job, state);
	// Advance the new brief with the final ticket's Code → Test transfer.
	if (batchFrame >= nextArrival) {
		for (let i = 2; i >= 0; i--) {
			const x = pendingX(i);
			ticket(i === 0 ? x + (240 - x) * handoff : x, 88, i, 0);
		}
	} else if (batchFrame >= nextIntake) {
		const toPlan = job === 2 ? ease((t - 75) / 13) : 0;
		ticket(48 + 96 * toPlan, 63 + 25 * ease((intake - 12) / 5), 0, -1);
	}
	c.restore();
	// The requester drops the next brief into the queue.
	const skin = '#ffc094',
		hair = '#613828';
	box(15, 54, 13, 14, ink);
	box(14, 65, 16, 3, ink);
	box(14, 40, 15, 16, orange);
	box(11, 42, 4, 12, orange);
	box(11, 54, 4, 4, skin);
	box(15, 26, 14, 14, skin);
	box(28, 31, 3, 5, skin);
	box(18, 39, 6, 3, skin);
	box(13, 25, 17, 5, hair);
	box(15, 23, 12, 3, hair);
	box(13, 29, 4, 8, hair);
	box(17, 29, 3, 3, hair);
	box(25, 31, 2, 3, ink);
	const reach = ease(intake / 7) - ease((intake - 10) / 9);
	line(27, 44, 33, 50, 5, orange);
	line(33, 50, 35 + 7 * reach, 48 - 13 * reach, 4, skin);
	if (intake >= 0 && intake < 14) {
		const x = round(41 + 8 * ease(intake / 7)),
			y = round(47 - 12 * ease(intake / 7) + 24 * ease((intake - 7) / 7));
		box(x - 7, y - 8, 14, 17, ink);
		box(x - 6, y - 7, 12, 15, white);
		box(x - 5, y - 6, 10, 3, orange);
		box(x - 4, y, 8, 1, steel);
		box(x - 4, y + 3, 6, 1, steel);
	}
	box(35, 53, 29, 15, '#b7531c');
	box(36, 56, 27, 11, gold);
	box(34, 51, 31, 4, gold);
	box(42, 59, 15, 6, white);
	box(46, 61, 7, 2, hair);
	c.save();
	c.translate(77, 68);
	c.scale(-0.68, 0.68);
	c.translate(0, -68);
	bot(3, 0, 38, gold);
	arm(8, 51, 20, 46 + 3 * reach, gold);
	c.restore();
	c.save();
	c.translate(96, 0);
	bot(0, 22, 38 + (t < 8 ? 1 : 0), blue);
	// Project board with three tasks. Each row is checked as its card leaves.
	box(47, 32, 32, 36, steel);
	box(49, 34, 28, 31, white);
	box(56, 30, 14, 6, ink);
	for (let j = 0; j < 3; j++) {
		if (planning < planArrival + j * 4) continue;
		const y = 39 + j * 8;
		box(52, y, 5, 5, [orange, blue, mint][j]);
		box(60, y, 13, 2, ink);
		box(60, y + 3, 9, 1, steel);
		const sent =
			batchFrame >= nextArrival
				? handoff > 0
					? 1
					: 0
				: job + (job === 0 ? Number(release > 0) : 1 + Number(handoff > 0));
		if (j < sent) {
			line(52, y + 2, 54, y + 4, 2, ink);
			line(54, y + 4, 57, y, 2, ink);
		}
	}
	const row =
		planning < 44
			? Math.max(0, Math.min(2, Math.floor((planning - planArrival) / 4)))
			: batchFrame >= nextArrival
				? 0
				: job;
	const point = 41 + row * 8;
	const pointerY = 51 + 2 * sin(phase(f / 40));
	line(39, pointerY, 53 - 7 * ease((planning - 43) / 10), point, 2, ink);
	arm(30, 51, 39, pointerY, blue);
	resting(9, blue);
	// Laptop, keyboard and a fresh buffer on arrival.
	const typing = job === 2 && t >= 128 ? (t - 128) / 2 : t < codeStart ? 16 : t - codeStart;
	bot(1, 122, 39 + round(sin(phase(f / 20))), purple);
	box(120, 65, 59, 3, steel);
	box(144, 38, 36, 28, '#444365');
	box(146, 40, 32, 23, ink);
	box(146, 40, 32, 4, '#5a587b');
	for (let j = 0; j < 3; j++) box(148 + j * 3, 41, 2, 2, [red, gold, mint][j]);
	for (let j = 0; j < 5; j++) {
		const w = Math.min(1, Math.max(0, (typing - j * 3) / 3));
		const x = 149 + (j % 3) * 2;
		box(x, 46 + j * 3, 6 * w, 2, j % 2 ? purple : blue);
		box(x + 8, 46 + j * 3, (12 - j) * w, 2, j % 2 ? gold : mint);
	}
	// Short, squared sleeves and alternating block hands.
	const tap = f % 6 < 3 ? 0 : 2;
	for (const [x, lift] of [
		[115, tap],
		[129, 2 - tap]
	]) {
		box(x, 54, 4, 9 - lift, style === 'mitts' ? purple : steel);
		box(x + 3, 59 - lift, 4, 3, steel);
		hand(x + 8, 61 - lift, purple, true);
	}
	box(104, 61, 6, 5, ink);
	box(106, 59, 8, 9, white);
	box(107, 59, 6, 2, '#8b5237');
	box(108, 63, 4, 3, purple);
	c.translate(192, 0);
	const passed = t < 88 || t >= 114;
	const h = passed ? 0 : t - 88,
		impact = h >= 13 && h < 18;
	bot(2, 23 + (impact ? 2 : 0), 38 + (impact ? 2 : 0), mint);
	const shake = impact ? (h % 2 ? 2 : -2) : 0;
	c.save();
	c.translate(shake, impact ? 1 : 0);
	box(52, 48, 30, 20, '#258574');
	box(54, 50, 26, 16, ink);
	if (failed) {
		line(62, 53, 72, 63, 3, red);
		line(72, 53, 62, 63, 3, red);
	} else if (passed) {
		line(60, 57, 65, 62, 3, mint);
		line(65, 62, 74, 53, 3, mint);
	} else {
		for (const dir of [-1, 1]) {
			line(67 + dir * 6, 54, 67 + dir * 10, 58, 2, mint);
			line(67 + dir * 10, 58, 67 + dir * 6, 62, 2, mint);
		}
		line(69, 53, 65, 63, 2, white);
	}
	if (h >= 13 && h < 25) {
		line(65, 48, 69, 53, 2, gold);
		line(69, 53, 66, 56, 2, gold);
		line(66, 56, 70, 61, 2, gold);
	}
	c.restore();
	const swing = ease((h - 8) / 5) - ease((h - 16) / 11);
	const angle = -1.55 + 1.55 * swing;
	const px = 43 + 3 * swing,
		py = 46 - 4 * swing;
	const hx = px + 20 * Math.cos(angle),
		hy = py + 20 * Math.sin(angle);
	if (!passed) line(px - 3 * Math.cos(angle), py - 3 * Math.sin(angle), hx, hy, 4, '#ac5a29');
	if (!passed) {
		for (const [r, w, color] of [
			[6, 8, ink],
			[5, 6, steel]
		] as const) {
			line(
				hx - r * Math.sin(angle),
				hy + r * Math.cos(angle),
				hx + r * Math.sin(angle),
				hy - r * Math.cos(angle),
				w,
				color
			);
		}
		arm(31, 51, px, py, mint);
		box(7, 51, 3, 15, steel);
		box(4, 49, 9, 5, steel);
		box(4, 46, 3, 4, steel);
		box(10, 46, 3, 4, steel);
		hand(9, 60, mint);
	} else {
		const a = sin(phase(f / 30));
		const ux = 43 + 2 * a,
			uy = 49 - 4 * a;
		line(ux, uy, 69, 48, 4, steel);
		box(65, 43, 10, 6, steel);
		box(68, 43, 5, 3, ink);
		arm(31, 51, ux, uy, mint);
		resting(8, mint);
	}
	if (impact)
		for (let i = 0; i < 5; i++) {
			const a = 3.45 + i * 0.63,
				r = 10 + (h - 13) * 2;
			box(66 + r * Math.cos(a), 44 + r * Math.sin(a), 3, 3, i % 2 ? red : gold);
		}
	// Ignition, ascent, return burn and landing.
	// Keep the finished rocket on screen while the next job enters the queue.
	const cycle = f < rocketEnd ? f : ((f - rocketEnd) % loopFrames) + rocketEnd - loopFrames;
	const deliveries = [second, third, launchFrame];
	const built = deliveries.filter((frame) => cycle >= frame).length;
	const ready = built === 3;
	const s = ready ? (cycle - deliveries[2]) * 1.85 + 8 : 0;
	const press = ease((s - 14) / 6) - ease((s - 27) / 6);
	bot(3, 120, 38 + 2 * press, orange);
	box(111, 48, 19, 13, ink);
	line(114, 57, 126, 52, 1, white);
	box(122, 52, 3, 3, white);
	resting(107, orange);
	box(134, 60, 15, 8, steel);
	box(137, 56 + press * 3, 9, 5, ready ? red : light);
	arm(128, 51, 140, 48 + press * 7, orange, true);
	box(153, 65, 32, 3, ink);
	box(156, 63, 26, 2, steel);
	for (let i = 0; i < 3; i++) box(135 + i * 5, 62, 4, 3, built > i ? [orange, blue, mint][i] : ink);
	const altitude = 85 * (ease((s - 29) / 38) - ease((s - 71) / 41));
	const burn = s >= 20 && s < 109;
	const jitter = s >= 20 && s < 32 ? (f % 3) - 1 : 0;
	c.save();
	c.beginPath();
	c.rect(150, 0, 40, 68);
	c.clip();
	c.translate(169 + jitter, 63 - round(altitude) + round(45 * ease((cycle - (rocketEnd - 6)) / 6)));
	const moduleDrop = (index: number) => {
		const remaining = deliveries[index] - cycle;
		return remaining > 9 ? -75 : -round((18 - index * 4) * ease(remaining / 9));
	};
	if (cycle < deliveries[2] + 6) {
		for (const [index, finish] of deliveries.entries()) {
			if (cycle >= finish && cycle < finish + 6) {
				const d = cycle - finish;
				for (const side of [-1, 1]) box(side * (7 + d), -5 - index * 11 - d, 3, 3, gold);
			}
		}
	}
	c.save();
	c.translate(0, moduleDrop(0));
	if (burn) {
		const len = 5 + (f % 4) * 2 + (s > 30 && s < 70 ? 7 : 0);
		box(-4, 0, 9, len, red);
		box(-2, 0, 5, len + 2, gold);
		box(-1, 0, 3, len - 3, white);
	}
	box(-5, -11, 11, 8, light);
	box(-4, -11, 8, 5, orange);
	c.restore();
	c.save();
	c.translate(0, moduleDrop(1));
	box(-5, -23, 11, 12, steel);
	box(-4, -23, 9, 11, white);
	box(-2, -21, 5, 7, ink);
	box(-1, -20, 3, 5, blue);
	c.restore();
	c.save();
	c.translate(0, moduleDrop(2));
	box(-5, -33, 11, 10, steel);
	box(-4, -34, 8, 11, white);
	box(-4, -37, 9, 4, white);
	box(-2, -40, 5, 4, white);
	box(0, -42, 1, 3, ink);
	box(-5, -30, 11, 6, ink);
	box(-3, -29, 6, 3, mint);
	c.restore();
	c.translate(0, moduleDrop(0));
	box(-5, -8, 11, 6, ink);
	box(-3, -2, 7, 2, steel);
	for (const dir of [-1, 1]) {
		const leg = 1 - ease((altitude - 4) / 22);
		line(dir * 4, -10, dir * (5 + 5 * leg), -1, 2, ink);
		box(dir * (5 + 5 * leg) - 2, -1, 5, 1, ink);
	}
	c.restore();
	if ((s >= 21 && s < 47) || (s >= 99 && s < 113)) {
		for (const d of [-1, 1])
			for (let i = 0; i < 4; i++) {
				const q = (Math.floor(s) + i * 4) % 16;
				box(166 + d * (5 + q), 60 - q * 0.45, 7 - q * 0.25, 6 - q * 0.2, i % 2 ? light : steel);
			}
	}
	c.restore();
	return active;
}
