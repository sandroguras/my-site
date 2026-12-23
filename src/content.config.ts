import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
	schema: () =>
		z.object({
			listName: z.string(),
			title: z.string(),
			subtitle: z.string(),
			cover: z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() }),
			thumb: z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() }),
			openGraph: z.string(),
			category: z.string(),
			date: z.string(),
			excerpt: z.string()
		})
});

const testimonials = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/testimonials' }),
	schema: ({ image }) =>
		z.object({
			name: z.string(),
			image: image(),
			imageAlt: z.string(),
			shortCopy: z.string(),
			reviewDate: z.string(),
			order: z.number()
		})
});

export const collections = { blog, testimonials };
