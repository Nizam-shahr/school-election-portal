import path from 'path';
import { fileURLToPath } from 'url';

const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';

// Only these API paths are forwarded to the backend. Anything else is a 404.
const PROXIED_PATHS = [
  '/api/health',
  '/api/sign-in',
  '/api/ballot',
  '/api/vote',
  '/api/results',
  '/api/admin/login',
  '/api/admin/overview',
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The project root (one level up) holds data/elections, read at build time.
  outputFileTracingRoot: path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  async rewrites() {
    return PROXIED_PATHS.map((route) => ({ source: route, destination: `${backendUrl}${route}` }));
  },
};

export default nextConfig;
