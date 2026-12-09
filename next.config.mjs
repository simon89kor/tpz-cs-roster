/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    // 근무표 화면은 로그인한 사람마다 다르게 보이므로 공유 캐시에 두지 않는다
    return [{ source: '/roster.html', headers: [{ key: 'Cache-Control', value: 'private, no-cache' }] }];
  },
};
export default nextConfig;
