import { defineConfig } from 'astro/config';
import svelte, { vitePreprocess } from '@astrojs/svelte';
import vercel from '@astrojs/vercel';

export default defineConfig({
	site: 'https://sandroguras.dev',
	adapter: vercel(),
	build: { inlineStylesheets: 'always' },
	integrations: [svelte({ preprocess: vitePreprocess() })],
	markdown: {
		shikiConfig: {
			theme: 'one-dark-pro'
		}
	}
});
