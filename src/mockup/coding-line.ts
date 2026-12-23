import { drawFactory, factoryFrame, loopFrames } from './robots';

const events = [
	'Queued',
	'Plan saved',
	'Code written',
	'Test failed',
	'Fix applied',
	'Checks passed',
	'Shipped'
];
const tasks = [
	['Add the export button', 'Write CSV rows', 'Verify the download'],
	['Save the filter', 'Clear the filter', 'Restore the filter on reload']
];
const checks = [
	[
		'The tester checks that the export button works.',
		'The tester tries a customer name that contains a comma.',
		'The tester opens the CSV and checks every column.'
	],
	[
		'The tester checks that the URL includes the selected filter.',
		'The tester clears the filter and checks the URL.',
		'The tester reloads a shared link and checks the selected filter.'
	]
];
function eventAt(frame: number) {
	const { active, job, failed, retry, t, batch } = factoryFrame(frame);
	const run = batch % tasks.length;
	if (active === 0) return { active, run, job, step: 0 };
	if (active === 1) return { active, run, job, step: 1 };
	if (failed) return { active, run, job, step: 3 };
	if (retry && t < 114) return { active, run, job, step: 4 };
	if (t < 114) return { active, run, job, step: 2 };
	return { active, run, job, step: active === 4 && job === 2 && t >= 144 ? 6 : 5 };
}
class CodingFactory extends HTMLElement {
	cleanup?: () => void;
	connectedCallback() {
		const panel = this.querySelector<HTMLElement>('#run')!;
		const runs: string[][] = JSON.parse(panel.dataset.runs!);
		const stages = this.querySelectorAll<HTMLButtonElement>('.stage');
		const playback = this.querySelector<HTMLButtonElement>('#playback')!;
		const next = this.querySelector<HTMLButtonElement>('#advance')!;
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const ctx = this.querySelector('canvas')!.getContext('2d')!;
		let paused = motion.matches || !!window.frameElement?.hasAttribute('inert');
		let visible = false,
			elapsed = 0,
			previous = 0,
			frame = 0,
			raf = 0;
		let last = '';
		const show = (value: number) => {
			frame = value;
			drawFactory(ctx, frame);
			const { active, run, job, step } = eventAt(frame);
			const key = [active, run, job, step].join();
			if (key === last) return;
			last = key;
			stages.forEach((button, i) => button.setAttribute('aria-pressed', String(active === i)));
			this.dataset.step = String(step);
			this.querySelector('#issue')!.textContent = '#' + String(run + 1).padStart(2, '0');
			let title = events[step];
			let copy = runs[run][step];
			if (job === 2 && step === 0) {
				title = 'Next task';
				copy = 'The queue sends the next brief to the planner.';
			}
			if (job === 2 && step === 1) {
				title = 'Planning';
				copy =
					'The planner splits the next brief into three tickets while the last ticket is tested.';
			}
			if (step === 2 && job > 0)
				copy =
					'The coding agent implements ticket ' + (job + 1) + ' of 3. ' + tasks[run][job] + '.';
			if (step === 5 && job < 2)
				copy = 'Ticket ' + (job + 1) + ' of 3 passes its checks and joins the release.';
			if (active === 3 && (step === 2 || step === 4)) {
				title = step === 4 ? 'Retesting' : 'Testing';
				copy = checks[run][job];
			}
			if (active === 2 && step === 3) title = 'Fixing';
			this.querySelector('#event-title')!.textContent = title;
			this.querySelector('#event-copy')!.textContent = copy;
		};
		const tick = (now: number) => {
			if (previous) elapsed += Math.min(100, now - previous);
			previous = now;
			const value = Math.floor(elapsed / 50);
			if (value !== frame) show(value);
			raf = requestAnimationFrame(tick);
		};
		const schedule = () => {
			cancelAnimationFrame(raf);
			previous = 0;
			playback.toggleAttribute('data-paused', paused);
			playback.title = paused ? 'Play' : 'Pause';
			playback.setAttribute('aria-label', playback.title);
			panel.setAttribute('aria-live', paused ? 'polite' : 'off');
			if (visible && !paused && !document.hidden) raf = requestAnimationFrame(tick);
		};
		function seek(target?: number) {
			const current = eventAt(frame);
			for (let n = frame + 1; n <= frame + 2 * loopFrames; n++) {
				const state = eventAt(n);
				if (
					target === undefined
						? state.step === current.step && state.active === current.active
						: state.active !== target || eventAt(n - 1).active === target
				)
					continue;
				paused = true;
				let stop = n;
				while (
					stop < n + 7 &&
					eventAt(stop + 1).active === state.active &&
					eventAt(stop + 1).step === state.step
				)
					stop++;
				elapsed = stop * 50;
				show(stop);
				schedule();
				break;
			}
		}
		stages.forEach((button, i) => (button.onclick = () => seek(i)));
		playback.onclick = () => {
			paused = !paused;
			schedule();
		};
		next.onclick = () => seek();
		const abort = new AbortController();
		motion.addEventListener(
			'change',
			() => {
				paused = motion.matches;
				schedule();
			},
			{ signal: abort.signal }
		);
		document.addEventListener('visibilitychange', schedule, { signal: abort.signal });
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			schedule();
		});
		observer.observe(this);
		this.cleanup = () => {
			abort.abort();
			observer.disconnect();
			cancelAnimationFrame(raf);
		};
		show(0);
		schedule();
	}
	disconnectedCallback() {
		this.cleanup?.();
	}
}
customElements.define('coding-factory', CodingFactory);
