// Switch both sides together when the public Turnstile key is configured.
export const testing = import.meta.env.DEV && !import.meta.env.PUBLIC_TURNSTILE_SITE_KEY;
export const turnstile = testing || Boolean(import.meta.env.PUBLIC_TURNSTILE_SITE_KEY);
export const sitekey = testing
	? '1x00000000000000000000AA'
	: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || '0ac851b0-d0fb-4ecb-afa8-f83139f68766';
