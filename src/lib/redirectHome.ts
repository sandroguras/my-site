import type { APIRoute } from 'astro';

export const redirectHome: APIRoute = ({ redirect }) => redirect('/', 308);
