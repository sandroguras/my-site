<script lang="ts">
	import { onMount } from 'svelte';
	import { slide } from 'svelte/transition';
	import { sineOut } from 'svelte/easing';
	import DOMPurify from 'dompurify';

	const hCaptchaSiteKey = '0ac851b0-d0fb-4ecb-afa8-f83139f68766';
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
	let captcha: HTMLDivElement;
	let widget: ReturnType<typeof window.hcaptcha.render> | undefined;

	onMount(() => {
		function renderCaptcha() {
			if (!captcha?.isConnected) return;
			widget = window.hcaptcha.render(captcha, {
				sitekey: hCaptchaSiteKey,
				size: captcha.clientWidth < 304 ? 'compact' : 'normal'
			});
		}
		if (window.hcaptcha) {
			renderCaptcha();
			return;
		}
		const script = document.createElement('script');
		script.src = 'https://js.hcaptcha.com/1/api.js?render=explicit';
		script.onload = renderCaptcha;
		script.onerror = () => {
			error = 'Verification could not load. Please refresh the page and try again.';
		};
		document.head.appendChild(script);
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
		if (widget === undefined) {
			error = 'Verification is unavailable. Please refresh the page and try again.';
			return;
		}
		const token = window.hcaptcha.getResponse(widget);
		if (!token) {
			error = 'Please complete the verification before sending.';
			return;
		}
		const body = new FormData();
		body.set('name', name);
		body.set('email', formData.email.trim());
		body.set('message', message);
		body.set('token', token);
		isSubmitting = true;
		try {
			const response = await fetch('/api/contact', { method: 'POST', body });
			if (!response.ok) throw new Error('Contact request failed');
			formSubmitted = true;
		} catch {
			error = 'Your message could not be sent. Please verify again and retry.';
			window.hcaptcha.reset(widget);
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
						id="nameContact"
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
						id="emailContact"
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
					<div bind:this={captcha} id="h-captcha" data-sitekey={hCaptchaSiteKey}></div>
				</div>
				<div class="col-12 col-md-4">
					{#if error}<p role="alert">{error}</p>{/if}
					<button class="btn" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send Message'}</button>
				</div>
			</div>
		</form>
	</div>
{:else}
	<div class="thank-you-message" role="status">
		<h3>Thank you!</h3>
		<p>Your message was sent. I’ll be in touch soon.</p>
	</div>
{/if}
