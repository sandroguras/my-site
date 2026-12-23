interface Window {
	hcaptcha?: Window['turnstile'];
	turnstile?: {
		render(container: HTMLElement, options: {
			sitekey: string;
			theme: 'light' | 'dark';
			size: 'normal' | 'flexible' | 'compact';
			callback: (token: string) => void;
			'expired-callback': () => void;
			'error-callback': () => boolean;
		}): string;
		reset(id: string): void;
		remove(id: string): void;
	};
}
