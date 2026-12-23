import { defineConfig } from 'astro/config';
import svelte, { vitePreprocess } from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

export default defineConfig({
	site: 'https://sandroguras.dev',
	adapter: vercel(),
	build: { inlineStylesheets: 'always' },
	integrations: [
		svelte({ preprocess: vitePreprocess() }),
		sitemap({
			filter: (url) => {
				const path = new URL(url).pathname.replace(/\/$/, '');
				return (
					!path.endsWith('-preview') &&
					path !== '/resume' && path !== '/contact' && path !== '/David_Guras_resume.pdf' &&
					path !== '/blog/sveltekit-installation-tutorial'
				);
			}
		})
	],
	markdown: {
		shikiConfig: {
			theme: 'one-dark-pro'
		}
	}
});
