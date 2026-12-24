import { createKitten, ease, legDuration, mix, place } from './kittenMotion';

// Both couriers and the crane share one clock and one physical envelope.
const scene = document.querySelector<SVGSVGElement>('.delivery')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
const renderCat = createKitten(kitten);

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
			renderCat(catTime, unit, height - step, scale, returning, width);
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
