import type { APIRoute } from 'astro';

import { rssResponse } from '../_rss';

export const GET: APIRoute = ({ site }) => rssResponse('en', site);
