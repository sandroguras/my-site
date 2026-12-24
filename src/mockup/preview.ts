import './delivery';
import './coding-line';
import { drawFactory, loopFrames } from './robots';
const sections = [...document.querySelectorAll<HTMLElement>('.workflows article')];
const tabs = document.querySelectorAll<HTMLAnchorElement>('.services aside a');
const groups = document.querySelectorAll<HTMLButtonElement>('.categories button');
const rail = document.querySelector<HTMLElement>('.services aside')!;
const cards = document.querySelector<HTMLElement>('.workflows')!;
let selected = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let animation = 0;
let inView = false;
const visibility = new IntersectionObserver(
	([entry]) => {
		inView = entry.intersectionRatio >= 0.35;
		if (inView) illustrate(sections[selected]);
		else cancelAnimationFrame(animation);
	},
	{ threshold: 0.35 }
);
visibility.observe(cards);

function illustrate(section: HTMLElement) {
	cancelAnimationFrame(animation);
	const scene = section.querySelector('canvas');
	if (!scene) return;
	const ctx = scene.getContext('2d')!;
	const role = Number(scene.dataset.role);
	// Use the same agents and pixel grid as the conveyor.
	const [start, end, still] = [
		[30, 74, 74],
		[74, 106, 101],
		[104, 154, 141],
		[loopFrames + 76, loopFrames + 139, loopFrames + 91]
	][role];
	ctx.setTransform(1, 0, 0, 1, -96 * (role + 1), 0);
	if (!inView || reducedMotion.matches) {
		drawFactory(ctx, still);
		return;
	}
	const began = performance.now();
	let previous = -1;
	function animate(now: number) {
		const frame = Math.min(end, start + Math.floor((now - began) / 50));
		if (frame !== previous) drawFactory(ctx, frame);
		previous = frame;
		if (frame < end) animation = requestAnimationFrame(animate);
	}
	animate(began);
}
function selectFlow(id: string) {
	const current = sections.find((section) => section.id === id) ?? sections[0];
	selected = sections.indexOf(current);
	const tab = tabs[selected];
	const group = tab.dataset.group;
	groups.forEach((button) =>
		button.setAttribute('aria-pressed', String(button.dataset.group === group))
	);
	sections.forEach((section, i) => {
		const active = section === current;
		section.hidden = !active;
		tabs[i].hidden = tabs[i].dataset.group !== group;
		tabs[i].classList.toggle('active', active);
		if (active) tabs[i].setAttribute('aria-current', 'true');
		else tabs[i].removeAttribute('aria-current');
	});
	if (rail.scrollWidth > rail.clientWidth) {
		rail.scrollTo({
			left:
				rail.scrollLeft +
				tab.getBoundingClientRect().left -
				rail.getBoundingClientRect().left +
				(tab.offsetWidth - rail.clientWidth) / 2,
			behavior: reducedMotion.matches ? 'instant' : 'smooth'
		});
	}
	illustrate(current);
}
function choose(id: string) {
	selectFlow(id);
	history.replaceState(history.state, '', '#' + id);
}
tabs.forEach((tab) =>
	tab.addEventListener('click', (event) => {
		if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
		event.preventDefault();
		choose(tab.hash.slice(1));
	})
);
groups.forEach((button) =>
	button.addEventListener('click', () => {
		if (button.getAttribute('aria-pressed') !== 'true') choose(button.dataset.first!);
	})
);

let start: Touch | undefined;
cards.addEventListener(
	'touchstart',
	(event) => {
		start = event.touches.length === 1 ? event.touches[0] : undefined;
	},
	{ passive: true }
);
cards.addEventListener('touchend', (event) => {
	if (!start || !matchMedia('(max-width: 48rem)').matches) return;
	const end = event.changedTouches[0];
	const dx = end.clientX - start.clientX;
	const dy = end.clientY - start.clientY;
	start = undefined;
	if (Math.abs(dx) < Math.max(48, Math.abs(dy) * 2)) return;
	const next = sections[selected + (dx < 0 ? 1 : -1)];
	if (next) choose(next.id);
});
selectFlow(location.hash.slice(1));
window.addEventListener('hashchange', () => selectFlow(location.hash.slice(1)));
reducedMotion.addEventListener('change', () => illustrate(sections[selected]));

const carousel = new IntersectionObserver(
	([entry]) => {
		if (!entry.isIntersecting) return;
		carousel.disconnect();
		void import('./testimonials');
	},
	{ rootMargin: '100% 0px' }
);
carousel.observe(document.querySelector('.testimonials')!);

const endAction = document.querySelector('.end-action');
if (endAction && !reducedMotion.matches) {
	endAction.classList.add('waiting');
	const observer = new IntersectionObserver(([entry]) => {
		if (!entry.isIntersecting) return;
		endAction.classList.remove('waiting');
		observer.disconnect();
	}, { threshold: 0.5 });
	observer.observe(endAction);
}
