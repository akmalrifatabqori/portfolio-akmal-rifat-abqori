import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // better-sqlite3 memuat biner native, jadi harus tetap di luar bundle server.
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
