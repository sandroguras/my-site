const menu = document.querySelector('#menu')!;
const links = document.querySelector('#links')!;
function toggle(open: boolean) {
	links.classList.toggle('open', open);
	menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => toggle(!links.classList.contains('open')));
links.addEventListener('click', () => toggle(false));
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape') toggle(false);
});
