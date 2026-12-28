import './delivery';
import './coding-line';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
