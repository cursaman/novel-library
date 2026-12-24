import { notFound } from 'next/navigation';
import { books, getBook, getChapter } from '@/lib/library';
import Reader from '@/components/reader';
export const dynamicParams = false;
export function generateStaticParams() { return books.flatMap(book => book.chapters.map(chapter => ({slug: book.slug, chapter: String(chapter.number)}))); }
export async function generateMetadata({ params }: {params: Promise<{slug:string;chapter:string}>}) { const p = await params; const book = getBook(p.slug); const chapter = book?.chapters.find(c => c.number === Number(p.chapter)); return {title: chapter && book ? `${chapter.number}화. ${chapter.title} · ${book.title}` : '이야기를 찾을 수 없어요'}; }
export default async function ReaderPage({ params }: {params: Promise<{slug:string;chapter:string}>}) { const p = await params; const book = getBook(p.slug); const number = Number(p.chapter); if (!book || !Number.isInteger(number)) notFound(); const chapter = getChapter(p.slug,number); if (!chapter) notFound(); return <Reader book={book} chapter={chapter} />; }
