// Draw directly on a small pixel grid. One lane is 184 by 44 pixels.
export function catFrame(style, frame, dark = true) {
	const pixels = new Uint8ClampedArray(184 * 44 * 4);
	const duration = walkFrames[style];
	const time = frame % 108;
	const travel = Math.min(1, time / duration);
	drawCat(
		style,
		frame,
		dark,
		28 + 128 * travel,
		travel * 128,
		Math.min(1, travel * 24, (1 - travel) * 24),
		time - duration,
		(i, j, c) => {
			if (i >= 0 && i < 184 && j >= 0 && j < 44)
				pixels.set([c >> 16, (c >> 8) & 255, c & 255, 255], 4 * (184 * j + i));
		}
	);
	return pixels;
}
const walkFrames = [72, 90, 54];

// Share timing and paw placement between the study and the smaller hero sprite.
export function gait(style, distance, lively) {
	const sneak = style === 1,
		trot = style === 2;
	const cycles = [8, 10, 6][style];
	const phaseDistance = (distance * cycles) / 128;
	const angle = phaseDistance * 2 * Math.PI;

	const bounce = trot ? Math.round(2.6 * Math.max(0, -Math.cos(2 * angle)) * lively) : 0;

	function step(front, near) {
		const offset = (near ? 0 : 0.5) + (front ? (trot ? 0.5 : 0.25) : 0);
		const phase = (phaseDistance + offset) % 1;
		const contact = trot ? 0.34 : 0.54;
		const swing = Math.max(0, (phase - contact) / (1 - contact));
		const dx = (128 / cycles) * (contact / 2 - phase + swing * swing * (3 - 2 * swing)) * lively;
		const raised = Math.sin(swing * Math.PI) * lively;

		return { dx, raised };
	}
	return { sneak, trot, angle, bounce, step };
}
function drawCat(style, frame, dark, x, distance, lively, rest, paint) {
	const coat = dark ? 0xfff7e8 : 0x20222b,
		shade = dark ? 0xb2acac : 0x484852;
	const far = dark ? 0x918e93 : 0x666570,
		eye = dark ? 0x191921 : 0xfff5ce;
	const orange = 0xff6626;
	function box(x, y, w, h, c = coat) {
		x = Math.round(x);
		y = Math.round(y);
		for (let j = y; j < y + h; j++)
			for (let i = x; i < x + w; i++) {
				paint(i, j, c);
			}
	}
	function line(x, y, u, v, size, c) {
		const n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) * 2));
		for (let i = 0; i <= n; i++) box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, size, size, c);
	}
	const { sneak, trot, angle, bounce, step } = gait(style, distance, lively);
	const idle = rest > 0;
	const floor = 35 - bounce;
	const y = floor - (sneak ? 8 : 11) + Math.round(0.55 * Math.sin(angle * 2) * lively);
	const tailWave = Math.sin((frame * Math.PI) / 27);
	const tip = 2 * Math.sin((frame * Math.PI) / 18);
	// Tail bends in sections, with a delayed flick at the tip.
	if (sneak) {
		line(x - 7, y, x - 15, y + 1, 2);
		line(x - 15, y + 1, x - 20, y - 1 + tailWave, 2);
		line(x - 20, y - 1 + tailWave, x - 23, y - 4 + tip, 2);
	} else {
		const dx = trot ? 5 : 0;
		line(x - 7, y, x - 11 - dx, y - 3, 2);
		line(x - 11 - dx, y - 3, x - 12 - dx + tailWave * 2, y - 11 + dx, 2);
		line(x - 12 - dx + tailWave * 2, y - 11 + dx, x - 10 - dx + tailWave * 2, y - 13 + dx, 2);
		line(x - 10 - dx + tailWave * 2, y - 13 + dx, x - 8 - dx + tip, y - 13 + dx, 2);
	}
	function leg(front, near) {
		const { dx, raised } = step(front, near);
		const hip = x + (front ? 7 : -6) + (near ? 1 : -1);
		const foot = hip + dx,
			ankle = floor - 2 - raised * (trot ? 3 : 2);
		const color = near ? coat : far;
		const bend = (front ? -1 : 1) * (1 + raised);
		const knee = hip + 0.55 * dx + bend;
		line(hip, y + 2, knee, (y + ankle) / 2 + 1, 2, color);
		line(knee, (y + ankle) / 2 + 1, foot, ankle, 2, color);
		box(foot, ankle + 1, 3, 1, color);
	}
	leg(false, false);
	leg(true, false);
	// Arched haunches, waist and shoulders.
	box(x - 8, y, 18, 6);
	box(x - 7, y - 2, 6, 2);
	box(x - 8, y - 1, 8, 2);
	box(x - 2, y - 1, 12, 2);
	box(x - 7, y + 5, 5, 2);
	box(x + 5, y + 4, 5, 3);
	box(x + 6, y - 3, 5, 7);
	leg(false, true);
	leg(true, true);
	const headX = x + (sneak ? 12 : 10);
	const headY = floor - (sneak ? 10 : 17) + (idle && rest > 7 ? -1 : 0);
	box(headX - 5, headY + 6, 9, 2, orange);
	box(headX + 1, headY + 8, 2, 2, 0xffb322);
	const blink = idle && rest >= 5 && rest <= 7;
	const twitch = idle && rest >= 2 && rest <= 4;
	box(headX - 5, headY - 2, 11, 8);
	box(headX - 5, headY - 5, 2, 4);
	box(headX - 3, headY - 4, 1, 3);
	box(headX + 4, headY - (twitch ? 3 : 5), 2, twitch ? 2 : 4);
	box(headX + 3, headY - 4, 1, 3);
	box(headX - 4, headY + 5, 9, 2);
	box(headX + 5, headY + 3, 2, 2);
	const look = idle && rest > 7 ? -2 : 0;
	box(headX + look, headY + (blink ? 2 : 0), blink ? 2 : 1, blink ? 1 : 3, eye);
	box(headX + 4 + look, headY + (blink ? 2 : 0), blink ? 2 : 1, blink ? 1 : 3, eye);
	box(headX + 3 + look, headY + 3, 2, 1, 0xe87869);
	box(headX - 5, headY + 4, 2, 1, shade);
}
