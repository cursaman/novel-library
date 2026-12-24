import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = { title: { default: '페이지 사이 · 이야기가 머무는 작은 서재', template: '%s · 페이지 사이' }, description: '한 장씩, 나만의 속도로. 책장을 넘기며 만나는 소설과 새로운 이야기.', applicationName: '페이지 사이', icons: { icon: '/icon.svg' } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f7f5ef' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body><a className="skip-link" href="#main">본문으로 건너뛰기</a>{children}</body></html>;
}
