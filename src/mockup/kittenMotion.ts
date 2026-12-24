import { gait } from './cats.js';

export const legDuration = 12;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function ease(t: number, start: number, end: number) {
	const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
	return x * x * (3 - 2 * x);
}
export function place(node: Element, x: number, y: number, scale = 1, flip = 1) {
	node.setAttribute('transform', `translate(${x} ${y}) scale(${scale * flip} ${scale})`);
}

// Each scene owns its clock and gait selection.
export function createKitten(kitten: Element) {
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

	return function renderCat(
		local: number,
		unit: number,
		floor: number,
		scale: number,
		back: boolean,
		width: number
	) {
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
	};
}
