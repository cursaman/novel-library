import Link from 'next/link';
export default function NotFound() { return <main id="main" className="not-found"><span className="eyebrow">A MISSING PAGE</span><h1>이 페이지는 아직 쓰이지 않았어요.</h1><p>서재에서 다른 이야기를 펼쳐보세요.</p><Link href="/" className="button primary">서재로 돌아가기</Link></main>; }
