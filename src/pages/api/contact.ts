import type { APIRoute } from 'astro';
import { testing, turnstile } from '$lib/contactCaptcha';

if (import.meta.env.DEV) {
	const { config } = await import('dotenv');
	config();
}

export const prerender = false;

const maxMessageLength = 500;

export const POST: APIRoute = async ({ request }) => {
	const formData = await request.formData().catch(() => null);
	const field = (key: string) => {
		const value = formData?.get(key);
		return typeof value === 'string' ? value.trim() : '';
	};
	const name = field('name');
	const email = field('email');
	const message = field('message');
	const token = field('token');
	const service = field('service');

	// Keep the sender fields on separate lines in the Telegram notification.
	if (
		!name ||
		name.length > 150 ||
		/[\r\n\0]/.test(name) ||
		email.length > 254 ||
		!/^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) ||
		(service && !/^[a-zA-Z &-]{1,64}$/.test(service)) ||
		!message ||
		message.length > maxMessageLength ||
		!token ||
		token.length > 2048
	) {
		return Response.json({ message: 'Form data validation failed' }, { status: 400 });
	}

	const secretKey = testing
		? '1x0000000000000000000000000000000AA'
		: turnstile
			? process.env.TURNSTILE_SECRET_KEY
			: process.env.HCAPTCHA_SECRET_KEY;
	const endpoint = turnstile
		? 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
		: 'https://api.hcaptcha.com/siteverify';
	const unavailable = () => Response.json({ message: 'Verification unavailable' }, { status: 503 });
	if (!secretKey) return unavailable();

	try {
		const verification = await fetch(endpoint, {
			method: 'POST',
			body: new URLSearchParams({ secret: secretKey, response: token }),
			signal: AbortSignal.timeout(8000)
		});
		if (!verification.ok) return unavailable();
		const result = await verification.json();
		if (result?.success !== true) {
			return Response.json({ message: 'Verification failed' }, { status: 400 });
		}
	} catch {
		return unavailable();
	}

	const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
	const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
	const deliveryError = () => Response.json({ message: 'Delivery unavailable' }, { status: 503 });
	if (!botToken || !chatId) {
		console.error('Contact form Telegram configuration missing');
		return deliveryError();
	}

	try {
		const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				chat_id: chatId,
				text: `New message from sandroguras.dev\n\nName: ${name}\nEmail: ${email}${service ? `\nService: ${service}` : ''}\n\n${message}`,
				link_preview_options: { is_disabled: true }
			}),
			redirect: 'error',
			signal: AbortSignal.timeout(8000)
		});
		if (!response.ok || (await response.json())?.ok !== true) {
			console.error('Contact form Telegram delivery rejected', response.status);
			return deliveryError();
		}
		return Response.json({ message: 'Message sent' });
	} catch {
		// The URL contains the bot token. Never log raw fetch errors.
		console.error('Contact form Telegram request failed');
		return deliveryError();
	}
};
