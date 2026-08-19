import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prevent Next.js from bundling AWS SDK — use native Node.js require() instead
  serverExternalPackages: ['@aws-sdk/client-bedrock-runtime', '@aws-sdk/client-s3', 'pg', 'bcryptjs'],
};

export default nextConfig;
