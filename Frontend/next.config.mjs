/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // If you need to skip middleware URL normalization
  skipMiddlewareUrlNormalize: true,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.pravatar.cc",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.clerk.com",
        port: "",
        pathname: "/**",
      }
    ],
  },
};

export default nextConfig;
