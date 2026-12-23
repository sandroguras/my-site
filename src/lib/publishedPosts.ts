import { getCollection } from 'astro:content';

// Keep the source available without publishing a page over its permanent redirect.
export function publishedPosts() {
	return getCollection('blog', ({ id }) => id !== 'sveltekit-installation-tutorial');
}
