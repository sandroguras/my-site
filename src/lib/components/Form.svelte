<script lang="ts">
	import MailDelivered from './MailDelivered.svelte';
	import { onMount } from 'svelte';
	import { slide } from 'svelte/transition';
	import { sineOut } from 'svelte/easing';
	import DOMPurify from 'dompurify';
	import { sitekey, turnstile } from '$lib/contactCaptcha';

	const api = () => turnstile ? window.turnstile : window.hcaptcha;
	let messageLength = $state(0);
	const maxMessageLength = 500;
	let isSubmitting = $state(false);

	function sanitize(dirty: string): string {
		return DOMPurify.sanitize(dirty);
	}

	function handleNameInput(event: Event) {
		const target = event.target as HTMLInputElement;
		let inputValue = target.value;

		// Check if the entire input is just spaces and there's no non-space character
		if (inputValue.trim().length === 0 && inputValue.length > 0) {
			// If there are only spaces (and possibly the input was spaces before),
			// keep the current value without adding more spaces.
			// This condition prevents adding more spaces if there's no non-space character yet.
			formData.name = formData.name.trimEnd();
		} else {
			// Sanitize the input value
			formData.name = sanitize(inputValue);
		}
	}

	function handleMessageInput(event: Event) {
		const target = event.target as HTMLTextAreaElement;
		let inputValue = target.value;

		// Check if the entire input is just spaces and there's no non-space character
		if (inputValue.trim().length === 0 && inputValue.length > 0) {
			// If there are only spaces (and possibly the input was spaces before),
			// keep the current value without adding more spaces.
			// This condition prevents adding more spaces if there's no non-space character yet.
			formData.message = formData.message.trimEnd();
		} else {
			// Allow the input if it's not only spaces or if there's at least one non-space character
			formData.message = sanitize(inputValue.slice(0, maxMessageLength)); // Sanitize the input value
		}

		messageLength = formData.message.length;
	}

	let formData = $state({
		name: '',
		email: '',
		message: ''
	});

	let formSubmitted: boolean = $state(false);

	let error = $state('');
	let captcha = $state<HTMLDivElement>();
	let widget: string | undefined;
	let token = $state('');
	let verificationError = $state('');

	onMount(() => {
		function failed() {
			token = '';
			verificationError = 'Verification is unavailable. Please refresh and try again.';
			return true;
		}
		function renderCaptcha() {
			if (!captcha?.isConnected) return;
			const provider = api();
			if (!provider) return failed();
			try {
				widget = provider.render(captcha, {
					sitekey,
					theme: document.documentElement.dataset.palette === 'dark' ? 'dark' : 'light',
					size: captcha.clientWidth < 304 ? 'compact' : turnstile ? 'flexible' : 'normal',
					callback: (value) => {
						token = value;
						verificationError = '';
					},
					'expired-callback': () => { token = ''; },
					'error-callback': failed
				});
			} catch {
				failed();
			}
		}
		if (api()) {
			renderCaptcha();
		} else {
			const script = document.createElement('script');
			script.src = turnstile
				? 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
				: 'https://js.hcaptcha.com/1/api.js?render=explicit';
			script.onload = renderCaptcha;
			script.onerror = failed;
			document.head.appendChild(script);
		}
		return () => {
			if (widget !== undefined) api()?.remove(widget);
		};
	});

	async function handleSubmit(event: Event) {
		event.preventDefault();
		if (isSubmitting) return;
		error = '';
		const name = formData.name.trim();
		const message = formData.message.trim();
		if (!name || !message) {
			error = 'Please enter your name and a message.';
			return;
		}
		if (widget === undefined || !token) {
			error = 'Please complete the verification before sending.';
			return;
		}
		const body = new FormData();
		body.set('name', name);
		body.set('email', formData.email.trim());
		body.set('message', message);
		const service = (event.currentTarget as HTMLElement).closest<HTMLElement>('[data-service]')?.dataset.service;
		if (service) body.set('service', service);
		body.set('token', token);
		isSubmitting = true;
		try {
			const response = await fetch('/api/contact', { method: 'POST', body });
			if (!response.ok) {
				const result = await response.json().catch(() => null);
				if (result?.message === 'Verification failed') {
					error = 'Verification expired or failed. Please try again.';
				} else if (result?.message === 'Form data validation failed') {
					error = 'Please check your name, email address and message.';
				} else {
					error = 'The contact service is temporarily unavailable. Please try again later.';
				}
				throw new Error('Contact request failed');
			}
			formSubmitted = true;
			api()?.remove(widget);
			widget = undefined;
		} catch {
			error ||= 'Could not reach the contact service. Check your connection and try again.';
			token = '';
			if (widget !== undefined) api()?.reset(widget);
		} finally {
			isSubmitting = false;
		}
	}
</script>

{#if !formSubmitted}
	<div transition:slide={{ duration: 250, delay: 50, easing: sineOut }}>
		<form method="post" id="contact-form" class="contact-form" onsubmit={handleSubmit}>
			<div class="row">
				<div class="form-group col-12 col-md-6">
					<input
						type="text"
						class="input form-control"
						id="nameContact" maxlength="150"
						name="nameContact"
						aria-label="Full name"
						placeholder="Full name"
						required
						autocomplete="on"
						bind:value={formData.name}
						oninput={handleNameInput}
					/>
					<div class="help-block with-errors"></div>
				</div>
				<div class="form-group col-12 col-md-6">
					<input
						type="email"
						class="input form-control"
						id="emailContact" maxlength="254"
						name="emailContact"
						aria-label="Email address"
						placeholder="Email address"
						required
						autocomplete="on"
						bind:value={formData.email}
					/>
					<div class="help-block with-errors"></div>
				</div>
				<div class="form-group">
					<textarea
						class="textarea form-control"
						id="messageContact"
						name="messageContact"
						aria-label="Your Message"
						placeholder="Your Message"
						rows="4"
						required
						bind:value={formData.message}
						oninput={handleMessageInput}
						maxlength={maxMessageLength}
					></textarea>
					<div class="help-block with-errors"></div>
					<div class="message-length">{messageLength}/{maxMessageLength}</div>
				</div>
				<div class="col-12 col-md">
					<div bind:this={captcha} id="contact-verification"></div>
				</div>
				<div class="col-12 col-md-4">
					{#if verificationError || error}<p role="alert">{verificationError || error}</p>{/if}
					<button class="btn" type="submit" disabled={isSubmitting || !token}>{isSubmitting ? 'Sending…' : 'Send Message'}</button>
				</div>
			</div>
		</form>
	</div>
{:else}
	<div class="thank-you-message" role="status">
		<MailDelivered />
		<h3>Thank you!</h3>
		<p>Your message was sent. I’ll be in touch soon.</p>
	</div>
{/if}
