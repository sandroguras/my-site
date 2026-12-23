import type { APIRoute } from 'astro';
import sanitizeHtml from 'sanitize-html';
import nodemailer from 'nodemailer';
import { testing, turnstile } from '$lib/contactCaptcha';
import dotenv from 'dotenv';

dotenv.config();

export const prerender = false;

const maxMessageLength = 500;

export const POST: APIRoute = async ({ request }) => {
	const formData = await request.formData();
	const name = formData.get('name');
	const email = formData.get('email');
	const message = formData.get('message');
	const token = formData.get('token');

	if (
		typeof name !== 'string' ||
		typeof email !== 'string' ||
		typeof message !== 'string' ||
		typeof token !== 'string' || !token.trim() || token.length > 2048
	) {
		return new Response(JSON.stringify({ message: 'Form data validation failed' }), {
			status: 400
		});
	}

	let truncatedMessage = message;
	if (message.length > maxMessageLength) {
		truncatedMessage = message.slice(0, maxMessageLength);
	}

	const sanitizedName = sanitizeHtml(name);
	const sanitizedEmail = sanitizeHtml(email);
	const sanitizedMessage = sanitizeHtml(truncatedMessage);

	const secretKey = testing
		? '1x0000000000000000000000000000000AA'
		: turnstile ? process.env.TURNSTILE_SECRET_KEY : process.env.HCAPTCHA_SECRET_KEY;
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

	const transporter = nodemailer.createTransport({
		service: 'gmail',
		host: 'smtp.gmail.com',
		port: 587,
		secure: false,
		auth: {
			user: process.env.GMAIL_USER,
			pass: process.env.GMAIL_PASSWORD
		}
	});

	const mailOptions = {
		from: process.env.GMAIL_USER,
		to: process.env.GMAIL_USER,
		replyTo: sanitizedEmail,
		subject: `Contact Form Submission from ${sanitizedName}`,
		text: `Name: ${sanitizedName}\nEmail: ${sanitizedEmail}\nMessage: ${sanitizedMessage}`
	};

	try {
		await transporter.sendMail(mailOptions);
		return new Response(JSON.stringify({ message: 'Email sent successfully' }), { status: 200 });
	} catch (err) {
		console.error('Error sending email:', err);
		return new Response(JSON.stringify({ message: 'Error sending email' }), { status: 500 });
	}
};
