'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Bookmark } from './icons';
export default function BookActions({ slug }: {slug: string}) {
  const [chapter, setChapter] = useState<number | null>(null);
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(`pages:reading:v1:${slug}`) || 'null'); if (saved && Number.isInteger(saved.chapter) && saved.chapter > 0) setChapter(saved.chapter); } catch {} }, [slug]);
  return <div className="detail-actions"><Link className="button primary" href={`/read/${slug}/1?start=1`}>첫 화부터 읽기 <ArrowRight size={18} /></Link>{chapter ? <Link className="button secondary" href={`/read/${slug}/${chapter}`}><Bookmark size={17} /> {chapter}화 이어 읽기</Link> : null}</div>;
}
