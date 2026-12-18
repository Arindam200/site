/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dev-to-uploads.s3.amazonaws.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "dev-to-uploads.s3.us-east-2.amazonaws.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "media2.dev.to",
        port: "",
      },
      {
        protocol: "https",
        hostname: "www.google.com",
        pathname: "/s2/favicons/**",
      },
    ],
  },
  turbopack: {
    root: __dirname,
  },
  // Static HTML decks live in public/slides/<slug>/ and get clean URLs here.
  async rewrites() {
    return [
      {
        source: "/slides/ship-it-together",
        destination: "/slides/ship-it-together/index.html",
      },
      {
        source: "/slides/ship-it-together/handout",
        destination: "/slides/ship-it-together/handout.html",
      },
      {
        source: "/slides/oss-help",
        destination: "/slides/oss-help/index.html",
      },
      {
        source: "/slides/voice-agent-101",
        destination: "/slides/voice-agent-101/index.html",
      },
      {
        source: "/slides/mcp-events",
        destination: "/slides/mcp-events/index.html",
      },
      {
        source: "/slides/harness2",
        destination: "/slides/harness2/index.html",
      },
    ];
  },
};

module.exports = nextConfig;
