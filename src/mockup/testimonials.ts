const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
import Swiper from 'swiper';
import { A11y, Navigation, Pagination } from 'swiper/modules';

const testimonials = new Swiper('.testimonials .swiper', {
	modules: [Navigation, Pagination, A11y],
	initialSlide: 2,
	loop: true,
	spaceBetween: 48,
	grabCursor: true,
	speed: reducedMotion.matches ? 0 : 400,
	navigation: { prevEl: '.quote-prev', nextEl: '.quote-next' },
	pagination: { el: '.quote-pages', clickable: true, bulletElement: 'button' },
	a11y: {
		paginationBulletMessage: 'Show testimonial {{index}}',
		prevSlideMessage: 'Previous testimonial',
		nextSlideMessage: 'Next testimonial'
	}
});
reducedMotion.addEventListener('change', () => {
	testimonials.params.speed = reducedMotion.matches ? 0 : 400;
});
