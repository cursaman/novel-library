import Link from 'next/link';
import { notFound } from 'next/navigation';
import { books, getBook } from '@/lib/library';
import Header from '@/components/header';
import Cover from '@/components/cover';
import BookActions from '@/components/book-actions';
import { ArrowLeft, ArrowRight, BookOpen } from '@/components/icons';
export const dynamicParams = false;
export function generateStaticParams() { return books.map(book => ({ slug: book.slug })); }
export async function generateMetadata({ params }: { params: Promise<{slug: string}> }) { const { slug } = await params; return { title: getBook(slug)?.title }; }
export default async function BookPage({ params }: { params: Promise<{slug: string}> }) {
  const { slug } = await params; const book = getBook(slug); if (!book) notFound();
  const parts = [...new Set(book.chapters.map(chapter => chapter.part))];
  return <><Header /><main id="main" className="detail-main"><Link className="back-link" href="/"><ArrowLeft size={16} /> 서재로 돌아가기</Link><section className="book-detail"><div className="detail-cover"><Cover title={book.title} /></div><div><span className="eyebrow">BETWEEN THE PAGES · NOVEL</span><div className="tags">{book.genres.map(genre => <span key={genre}>{genre}</span>)}</div><h1>{book.title}</h1><p className="detail-description">{book.description}</p><div className="book-meta"><span>{book.status}</span><i /><span>총 {book.chapters.length}화</span></div><BookActions slug={slug} /></div></section><section className="chapters-section"><div className="chapter-heading"><div><span className="eyebrow">TABLE OF CONTENTS</span><h2>이야기의 순서</h2></div><span>{book.chapters.length}개의 이야기 <BookOpen size={18} /></span></div>{parts.map(part => <div key={part}><h3 className="part-heading">{part}</h3><ol className="chapter-list">{book.chapters.filter(chapter => chapter.part === part).map(chapter => <li key={chapter.number}><Link href={`/read/${slug}/${chapter.number}`}><span className="chapter-index">{String(chapter.number).padStart(2,'0')}</span><span>{chapter.title}</span><small>{chapter.number}화</small><ArrowRight size={17} /></Link></li>)}</ol></div>)}</section></main><footer className="detail-footer">마지막 장까지, 당신의 속도로.</footer></>;
}
