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
const theme = document.querySelector('#theme')!;
const root = document.documentElement;
const dark = () => root.dataset.palette === 'dark';
theme.setAttribute('aria-pressed', String(dark()));
theme.addEventListener('click', () => {
	const url = new URL(location.href);
	delete root.dataset.split;
	if (dark()) {
		delete root.dataset.palette;
		url.searchParams.delete('palette');
	} else {
		root.dataset.palette = 'dark';
		url.searchParams.set('palette', 'dark');
	}
	history.replaceState(null, '', url);
	theme.setAttribute('aria-pressed', String(dark()));
});
