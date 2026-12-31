/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // INSIDE_BASE_PATH is set only by codelove-parent-domain/scripts/build-inside.mjs, for the copy at codelove.in/products/iloveconvert/.
  basePath: process.env.INSIDE_BASE_PATH || undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
