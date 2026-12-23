import type { APIRoute } from 'astro';

export const prerender = false;
export const GET: APIRoute = ({ redirect }) => redirect('/#contact', 308);
export const HEAD = GET;
