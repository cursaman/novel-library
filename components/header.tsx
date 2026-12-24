import Link from 'next/link';
import { BookOpen } from './icons';
export default function Header() { return <header className="site-header"><Link href="/" className="brand" aria-label="페이지 사이 서재 홈"><BookOpen size={24} strokeWidth={1.5} /><span>페이지 사이<span className="brand-dot">.</span></span></Link><nav aria-label="주 메뉴"><Link href="/" className="nav-current">서재</Link><Link href="/#continue">이어 읽기</Link></nav><span className="header-note">이야기가 머무는 작은 서재</span></header>; }
