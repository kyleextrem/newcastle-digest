import type { NextConfig } from 'next';

const packingSlipRoute = '/api/shop/admin/orders/[id]/packing-slip.pdf';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
  // Keep pdfkit's package layout intact so standard-fonts/*.cjs resolve, and
  // so NFT can trace every font file pdfkit needs at runtime on Vercel.
  serverExternalPackages: ['@react-pdf/renderer', 'pdfkit'],
  outputFileTracingIncludes: {
    [packingSlipRoute]: [
      './node_modules/pdfkit/js/standard-fonts/**/*',
      './node_modules/pdfkit/js/data/**/*',
      './public/nd-logo.png',
    ],
  },
  async redirects() {
    return [
      {
        source: '/previous-newsletters/what-s-on-in-newcastle',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/p/what-s-on-in-newcastle',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/p/whats-on-in-newcastle',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/what-s-on-in-newcastle',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/whats-on-in-newcastle',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/whats-on',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/what-s-on',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/whats-on-newcastle',
        destination: '/events',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
