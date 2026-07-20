/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The page is fully static — exportable to any CDN/edge host.
  // (Remove `output: "export"` if the waitlist API route should run serverful.)
  poweredByHeader: false,
};

export default nextConfig;
