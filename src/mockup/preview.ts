import './delivery';
import './coding-line';
import { drawFactory, loopFrames } from './robots';
const sections = [...document.querySelectorAll<HTMLElement>('.workflows article')];
const tabs = document.querySelectorAll<HTMLAnchorElement>('.services aside a');
const chooser = document.querySelector<HTMLSelectElement>('.services select')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let animation = 0;
let inView = false;
const visibility = new IntersectionObserver(
	([entry]) => {
		inView = entry.intersectionRatio >= 0.35;
		if (inView) illustrate(sections[chooser.selectedIndex]);
		else cancelAnimationFrame(animation);
	},
	{ threshold: 0.35 }
);
visibility.observe(document.querySelector('.workflows')!);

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
	chooser.value = current.id;
	sections.forEach((section, i) => {
		const active = section === current;
		section.hidden = !active;
		tabs[i].classList.toggle('active', active);
		if (active) tabs[i].setAttribute('aria-current', 'true');
		else tabs[i].removeAttribute('aria-current');
	});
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
chooser.addEventListener('change', () => choose(chooser.value));
selectFlow(location.hash.slice(1));
window.addEventListener('hashchange', () => selectFlow(location.hash.slice(1)));
reducedMotion.addEventListener('change', () => selectFlow(chooser.value));

const carousel = new IntersectionObserver(([entry]) => {
	if (!entry.isIntersecting) return;
	carousel.disconnect();
	void import('./testimonials');
}, { rootMargin: '100% 0px' });
carousel.observe(document.querySelector('.testimonials')!);
