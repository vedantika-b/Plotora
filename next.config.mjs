/** @type {import("next").NextConfig} */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const remotePatterns = supabaseUrl
  ? (() => {
      const url = new URL(supabaseUrl);
      return [{
        protocol: url.protocol.slice(0, -1),
        hostname: url.hostname,
        pathname: "/storage/v1/object/public/**",
      }];
    })()
  : [];

const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns,
  },
};
export default nextConfig;
