import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import catalog from '@/content/catalog.json';
export type ChapterMeta = { number: number; title: string; part: string };
export type Book = { slug: string; title: string; subtitle: string; description: string; genres: string[]; status: string; cover: string; chapters: ChapterMeta[] };
export type Chapter = ChapterMeta & { paragraphs: string[] };
export const books: Book[] = catalog.books;
export function getBook(slug: string) { return books.find(book => book.slug === slug); }
export function getChapter(slug: string, number: number): Chapter | undefined {
  const book = getBook(slug);
  if (!book?.chapters.some(chapter => chapter.number === number)) return undefined;
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'chapters', book.slug, `${number}.json`), 'utf8'));
}
