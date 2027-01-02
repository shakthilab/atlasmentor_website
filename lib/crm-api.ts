// The CRM's public API. NEXT_PUBLIC_CRM_API_URL overrides it for local testing;
// next.config.ts adds the same origin to connect-src.
export const CRM_API_URL = (process.env.NEXT_PUBLIC_CRM_API_URL || 'https://api.atlasmentor.com').replace(/\/+$/, '');
