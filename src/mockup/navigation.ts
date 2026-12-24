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

const clock = document.querySelector<HTMLTimeElement>('#dc-time');
if (clock) {
	const dcTime = new Intl.DateTimeFormat('en-US', {
		timeZone: 'America/New_York',
		hour: 'numeric',
		minute: '2-digit'
	});
	let timer: number;
	const updateClock = () => {
		window.clearTimeout(timer);
		if (document.hidden) return;
		const now = new Date();
		clock.dateTime = now.toISOString();
		clock.textContent = dcTime.format(now);
		timer = window.setTimeout(updateClock, 60_000 - (now.getTime() % 60_000));
	};
	document.addEventListener('visibilitychange', updateClock);
	updateClock();
}
