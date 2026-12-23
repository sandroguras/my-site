<svg viewBox="-32 -34 64 38" aria-hidden="true" shape-rendering="crispEdges">
	<path fill="#ffb000" d="M-16 0H0v2h-16Z" />
	<path fill="#ff8615" d="M0 0h10v2H0Z" />
	<path fill="#ff5229" d="M10 0h6v2h-6Z" />
	<path fill="var(--edge)" d="M-3 0v-9h-8v-11h2v-2H8v2h2v11H2v7h3v2Z" />
	<path fill="#3976bb" d="M-9-19H8v8H-9zm8 10h2v8h-2Z" />
	<path fill="#96d5ff" d="M-9-19h6v8h-6zm2-2H7v2H-7Z" />
	<path fill="#172139" d="M-8-18h15v5H-8Z" />
	<path fill="white" d="M-8-18h4v1h-4Z" />
	<g class="letter">
		<path fill="#ff762b" d="M-5-18H3v6h-8Z" />
		<path fill="#fff9eb" d="M-4-17h6v4h-6Z" />
		<path fill="#ff762b" d="M-4-17h2v1h2v-1h2v1H0v1h-2v-1h-2Z" />
	</g>
	<path class="flag" fill="#ff5229" d="M6-12v-15h8v5H8v10Z" />
	<path fill="#ffd06a" d="M6-16h2v2H6Z" />
	<path class="spark" fill="#ffb000" d="M18-30h2v2h2v2h-2v2h-2v-2h-2v-2h2ZM9-33h2v2H9Zm13 12h2v2h-2Z" />
</svg>

<style>
	svg {
		--edge: #172139;
		width: 12rem;
		max-width: 100%;
	}
	:global([data-palette='dark']) svg,
	:global([data-palette='ink']) svg {
		--edge: #c1dfff;
	}
	.spark { opacity: 0; }
	@media (prefers-reduced-motion: no-preference) {
		.letter {
			transform-box: fill-box;
			transform-origin: center;
			animation: deliver 560ms 260ms ease-in-out backwards;
		}
		.flag {
			/* The gold pin at (7, -15) is one unit across and twelve down the flag. */
			transform-box: fill-box;
			transform-origin: 1px 12px;
			animation: raise 400ms 780ms ease-in-out backwards;
		}
		.spark { animation: ping 540ms 1020ms ease-out; }
	}
	@keyframes deliver {
		0% { transform: translate(-24px, -4px) rotate(-15deg) scale(1.6); opacity: 0; }
		35% { opacity: 1; }
		60% { transform: translate(-12px, -2px) rotate(8deg) scale(1.5); }
		100% { transform: none; }
	}
	@keyframes raise {
		0% { transform: rotate(90deg); }
		100% { transform: rotate(0deg); }
	}
	@keyframes ping {
		0% { opacity: 0; }
		25%, 55% { opacity: 1; }
		100% { opacity: 0; transform: translate(3px, -3px); }
	}
</style>
