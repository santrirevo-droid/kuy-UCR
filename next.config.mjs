/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Halaman khusus angkatan 2026 dipindah ke /angkatan-2026; tautan lama
  // yang sudah tersebar di grup tetap diarahkan ke tempat barunya.
  async redirects() {
    return [
      { source: "/housing", destination: "/angkatan-2026/housing", permanent: true },
      { source: "/housing/:path*", destination: "/angkatan-2026/housing/:path*", permanent: true },
      { source: "/tagihan", destination: "/angkatan-2026/tagihan", permanent: true },
      { source: "/album", destination: "/angkatan-2026/album", permanent: true },
      // Dua tahap ini khusus angkatan 2026 dan tidak ada di panduan umum.
      { source: "/tahap/struktur-kepengurusan", destination: "/angkatan-2026/catatan/struktur-kepengurusan", permanent: true },
      { source: "/tahap/itinerary-mingguan", destination: "/angkatan-2026/catatan/itinerary-mingguan", permanent: true },
    ];
  },
};

export default nextConfig;
