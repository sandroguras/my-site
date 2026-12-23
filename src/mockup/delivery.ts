import { gait } from './cats.js';

// Both couriers and the crane share one clock and one physical envelope.
const scene = document.querySelector<SVGSVGElement>('.delivery')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const legDuration = 12;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(t: number, start: number, end: number) {
	const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
	return x * x * (3 - 2 * x);
}
function place(node: Element, x: number, y: number, scale = 1, flip = 1) {
	node.setAttribute('transform', `translate(${x} ${y}) scale(${scale * flip} ${scale})`);
}
function block(node: Element, x: number, y: number, width: number, height: number) {
	node.setAttribute('x', String(x));
	node.setAttribute('y', String(y));
	node.setAttribute('width', String(width));
	node.setAttribute('height', String(height));
}
const stations = Array.from(scene.querySelectorAll('.station'), (g) => {
	const element = (name: string) => g.querySelector('.' + name)!;
	return {
		g,
		base: element('base'),
		upper: element('upper'),
		dock: element('dock'),
		step: element('step'),
		box: element('box'),
		flag: element('signal'),
		robot: element('robot'),
		body: element('body'),
		arm: element('arm'),
		feet: g.querySelectorAll('.leg'),
		cat: element('kitten'),
		gem: element('gem')
	};
});
const claw = scene.querySelector('.claw')!,
	jaws = scene.querySelectorAll('.jaw');
const cable = scene.querySelector('.cable')!,
	letter = scene.querySelector('.letter')!;
let width = 0,
	height = 0;

const kitten = scene.querySelector('.kitten')!;
const torso = kitten.querySelector('.cat-body')!;
const collar = kitten.querySelector('.collar')!;
const tail = kitten.querySelector('.tail')!;
const walking = kitten.querySelector('.walking')!;
const head = kitten.querySelector('.cat-head')!;
const paw = kitten.querySelector('.groom')!;
const tongue = kitten.querySelector('.tongue')!;

// Draw without replacement, including across the boundary of two shuffles.
const walks = ['stroll', 'sneak', 'trot'];
let remaining: number[] = [];
let style = -1;
let lastDirection: boolean | undefined;
function chooseWalk() {
	if (!remaining.length) remaining = walks.map((_, i) => i);
	const choices = remaining.filter((i) => i !== style);
	style = choices[Math.floor(Math.random() * choices.length)];
	remaining = remaining.filter((i) => i !== style);
	walking.setAttribute('data-walk', walks[style]);
}

// Keep a single silhouette, face and collar, even while changing posture.
function poseCat(stand: number, distance: number, speed: number, seconds: number) {
	const { sneak, trot, bounce, angle, step } = gait(style, distance, speed);
	const round = Math.round;
	const dip = round(stand * (sneak ? 4 : 1)) - bounce;
	const forward = round(stand * (sneak ? 5 : 4));
	const hip = round(4 - 3 * stand);
	const shoulder = round(18 + stand);
	const top = round(11 - (sneak ? 1 : 3) * stand + 0.48 * Math.sin(angle * 2) * speed) - bounce;
	const belly = round(20 - (sneak ? 3 : 4) * stand) - bounce;
	// Stepped haunches and a low belly keep the same chunky silhouette in all three gaits.
	const toe = round(1 - stand);
	torso.setAttribute(
		'd',
		[
			`M${hip + 2} ${belly}h-2v-1h-1V${top + 3}h1v-2h2v-1`,
			`H${shoulder - 2}v1h2v2h1V${belly - 2}h-2v1h-2v1Z`,
			`M${8 + forward} ${9 + dip}h7v${belly - 10 - dip}h-7Z`,
			`M${shoulder - 5} ${belly - 2}h${5 + toe}v${toe * 2}h-${5 + toe}Z`
		].join(' ')
	);
	place(collar, forward, dip);
	const wave = Math.sin((seconds * Math.PI) / 1.62);
	const tailX = round(stand * ((sneak ? -9 : trot ? -6 : -4) + wave));
	const tailY = round(mix(16, top + 2, stand));
	const rise = round(5 + stand * ((sneak ? -2 : 3) + wave));
	tail.setAttribute(
		'd',
		`M${hip + 2} ${tailY + 2}H${tailX + 2}v-2h-2v${-rise}h2v${rise - 1}h2v1H${hip + 2}Z`
	);
	walking.setAttribute('display', stand > 0 ? 'inline' : 'none');
	if (stand > 0) {
		for (let i = 0; i < 4; i++) {
			const front = i >= 2;
			const { dx, raised } = step(front, i % 2 === 0);
			const root = (front ? shoulder - 3 : hip + 1) + (i % 2);
			const x = root + round(dx * 0.75);
			const y = 20 - bounce - round(raised * 2);
			const knee = round((root + x) / 2);
			const bend = round((belly + y) / 2);
			walking.children[i].setAttribute(
				'd',
				`M${root} ${belly - 2}L${knee} ${bend}L${x} ${y - 1}v1h3v-1h-1L${knee + 2} ${bend}L${root + 2} ${belly - 2}Z`
			);
		}
	}
	return { forward, dip };
}

function renderCat(local: number, unit: number, floor: number, scale: number, back: boolean) {
	if (lastDirection !== back) {
		chooseWalk();
		lastDirection = back;
	}
	const home = unit * 2.25;
	const start = Math.max(home, 2 * unit + 26 * scale);
	const stop = width - 2.5 * unit - 28 * scale;
	const duration = [5, 5.92, 3.85][style];
	const elapsedWalk = Math.max(0, Math.min(duration, local - 4.35));
	const ramp = 0.64;
	// Integrate a smooth acceleration curve at both ends, cruising in between.
	const edge = Math.min(elapsedWalk, duration - elapsedWalk);
	const u = Math.min(1, edge / ramp);
	const offset = (ramp * (u ** 3 - 0.5 * u ** 4) + Math.max(0, edge - ramp)) / (duration - ramp);
	const distance = stop - start;
	const travel = distance * (elapsedWalk < duration / 2 ? offset : 1 - offset);
	const end = 4.35 + duration;
	const stand = ease(local, 4.14, 4.56) * (1 - ease(local, end - 0.18, end + 0.21));
	const moving = stand > 0;

	const x = mix(home, start, ease(local, 4.1, 4.55)) + travel;
	const facing = back && moving ? -1 : 1;
	place(kitten, x - facing * 10 * scale, floor - 20 * scale, scale, facing);
	const { forward, dip } = poseCat(
		stand,
		(back ? distance - travel : travel) / scale,
		u,
		back ? duration - elapsedWalk : elapsedWalk
	);
	// Raise the near paw, then dip the muzzle three times before turning.
	const elapsed = (back ? 2 * legDuration - local : local) - 10.55;
	const lift = ease(elapsed, 0, 0.32) - ease(elapsed, 2.52, 2.86);
	const lick = Math.max(0, Math.sin(Math.max(0, elapsed - 0.32) * Math.PI * 3)) * lift;
	paw.setAttribute('display', lift > 0 ? 'inline' : 'none');
	place(paw, 0, 2 * (1 - lift));
	tongue.setAttribute('display', lick > 0.48 ? 'inline' : 'none');
	head.setAttribute(
		'transform',
		`translate(${forward + 2 * lift} ${dip + lick}) rotate(${lift * 6 + lick * 6} 12 10)`
	);
}

function render(clock: number) {
	const mobile = width <= 768;
	const unit = width / (mobile ? 11 : 12);
	const pixel = Math.min(2.35, Math.max(1.15, unit / 53));
	const half = unit / 2;
	const boxX = unit + half;
	const innerX = 2 * unit;
	// Give the cat a slower clock without delaying either courier.
	const catClock = (clock / 1.5) % (2 * legDuration);
	const returning = catClock >= legDuration;
	const catTime = returning ? 2 * legDuration - catClock : catClock;
	const back = clock % (2 * legDuration) >= legDuration;
	const t = clock % legDuration;
	// The two halves mirror one another, including the rise of the receiving dock.
	const source = back ? 1 : 0;
	const endpoints = stations.map((s, index) => {
		const sign = index === 0 ? 1 : -1;
		const origin = index === 0 ? 0 : width;
		const local = index === source ? t : legDuration - t;
		place(s.g, origin, 0, 1, sign);
		// Resting dimensions use a half-cell grid. Both outer blocks stay
		// identical in height; the dock meets their seam or their top.
		const dockLift = ease(local, 0, 0.78) - ease(local, 2.95, 3.78);
		const compress = ease(local, 4.35, 5.15) - ease(local, 7.1, 7.9);
		const base = mix(unit, half, compress);
		const stack = 2 * base;
		const dock = mix(unit, 2 * unit, dockLift);
		block(s.base, 0, height - base, unit, base);
		block(s.upper, 0, height - stack, unit, base);
		block(s.dock, unit, height - dock, unit, dock);

		const occupied = ease(local, 1.85, 2.12) - ease(local, 4, 4.28);
		const step = s.cat
			? mix(half, unit, ease(catTime, 1.85, 2.12)) * (1 - ease(catTime, 3.42, 4.1))
			: mix(unit, half, occupied);
		block(s.step, innerX, height - step, half, step);
		const center = innerX + half / 2;
		if (s.cat) {
			const scale = Math.min(pixel, half / 20);
			renderCat(catTime, unit, height - step, scale, returning);
		} else {
			const size = half / Math.SQRT2;
			block(s.gem, -size / 2, -size / 2, size, size);
			s.gem.setAttribute(
				'transform',
				`translate(${center} ${height - step - half / 2}) rotate(45)`
			);
		}
		const floor = height - dock;
		place(s.box, boxX, floor, pixel);
		s.flag.setAttribute('transform', `rotate(${(mobile ? 55 : 85) * (1 - occupied)} 7 -15)`);

		// Approach, plant both feet, reach, turn, and walk back past the edge.
		const walk = ease(local, 0.12, 1.38) - ease(local, 2.44, 3.48);
		const x = mix(-20 * pixel, boxX - 25 * pixel, walk);
		const stride = Math.sin(walk * 7 * Math.PI);
		const receiving = index !== source;
		const turn = receiving ? 1 - ease(local, 1.38, 1.62) : ease(local, 2.22, 2.44);
		const facing = turn < 0.5 ? 1 : -1;
		const bob = Math.abs(stride) * 1.7;
		const reach = ease(local, 1.4, 1.78) - ease(local, 2, 2.28);
		const ground = height - stack;
		place(s.robot, x, ground, pixel, facing);
		place(s.body, reach, -bob);
		s.arm.setAttribute('transform', `translate(${reach * 4} ${-reach * 3})`);
		s.feet.forEach((foot, i) => {
			const offset = stride * (i === 0 ? 1 : -1);
			place(foot, offset * 2, Math.min(0, offset * 3));
		});
		const deposit = ease(local, receiving ? 1.62 : 1.43, 1.94);
		return {
			x: origin + sign * boxX,
			y: floor - 15 * pixel,
			handX: origin + sign * mix(x + 13 * pixel * (1 - 2 * turn), boxX, deposit),
			handY:
				mix(ground - (9 + bob) * pixel, floor - 15 * pixel, deposit) -
				Math.sin(deposit * Math.PI) * 6 * pixel,
			size: 1 - 0.44 * deposit
		};
	});

	const from = endpoints[source],
		to = endpoints[1 - source];
	// Finish lifting before moving the trolley, then lower directly over the dock.
	const cross = ease(t, 5.32, 6.68);
	const grab = ease(t, 3.84, 4.13) - ease(t, 7.87, 8.16);
	const down =
		ease(t, 2.35, 3.84) - ease(t, 4.16, 5.32) + ease(t, 6.68, 7.84) - ease(t, 8.16, 9.65);
	const travelY = Math.min(110, height * 0.155);
	const high = mix(31 * pixel, travelY, ease(t, 1.8, 2.4) - ease(t, 9.6, 10.2));
	const y = mix(high, mix(from.y, to.y, cross), down);
	const x = mix(from.x, to.x, cross);
	cable.setAttribute('d', `M${x} 0V${y - 20 * pixel}`);
	place(claw, x, y, pixel);
	jaws.forEach((jaw, i) => {
		const direction = i === 0 ? 1 : -1;
		jaw.setAttribute('transform', `rotate(${direction * (1 - grab) * 38} ${-2 * direction} -10)`);
	});
	const box = t < 6 ? from : to;
	const held = ease(t, 4, 4.16) - ease(t, 7.84, 8);
	place(letter, mix(box.handX, x, held), mix(box.handY, y, held), pixel * mix(box.size, 1, held));
}

let clock = 1.22,
	frame = 0,
	last = 0,
	visible = false;
function tick(now: number) {
	if (last) clock += Math.min(100, now - last) / 1000;
	last = now;
	render(clock);
	frame = requestAnimationFrame(tick);
}
function sync() {
	cancelAnimationFrame(frame);
	last = 0;
	if (reduced.matches || window.frameElement?.hasAttribute('inert')) render(1.38);
	else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
}
new ResizeObserver(([entry]) => {
	// Keep the crane, couriers and walk distances in the same units as the hero.
	const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
	width = entry.contentRect.width / scale;
	height = entry.contentRect.height / scale;
	if (!width || !height) return;
	scene.setAttribute('viewBox', `0 0 ${width} ${height}`);
	render(clock);
	sync();
}).observe(scene);
new IntersectionObserver(([entry]) => {
	visible = entry.isIntersecting;
	sync();
}).observe(scene);
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', sync);
