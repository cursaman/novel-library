import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const catalog=JSON.parse(fs.readFileSync('content/catalog.json','utf8'));
test('Every published chapter has complete content and unique routing',()=>{
 const slugs=new Set();
 for(const book of catalog.books){
  assert(!slugs.has(book.slug));slugs.add(book.slug);assert.match(book.slug,/^[a-z0-9-]+$/);assert(book.title);
  const numbers=new Set();
  for(const meta of book.chapters){assert(!numbers.has(meta.number));numbers.add(meta.number);const chapter=JSON.parse(fs.readFileSync(path.join('content/chapters',book.slug,`${meta.number}.json`),'utf8'));assert.equal(chapter.title,meta.title);assert.equal(chapter.number,meta.number);assert(chapter.paragraphs.length>0);assert(chapter.paragraphs.every(p=>typeof p==='string'&&p.trim()));assert(!chapter.paragraphs.some(p=>/^\[페이지 \d+\]$/.test(p)));}
 }
});
test('The requested first part contains all twenty chapters',()=>{
 const book=catalog.books.find(book=>book.slug==='lotto-407');assert(book);assert.deepEqual(book.chapters.filter(ch=>ch.part==='1부').map(ch=>ch.number),Array.from({length:20},(_,i)=>i+1));
 const first=JSON.parse(fs.readFileSync('content/chapters/lotto-407/1.json','utf8'));assert.equal(first.paragraphs[0],'2026년 12월.');
 const last=JSON.parse(fs.readFileSync('content/chapters/lotto-407/20.json','utf8'));assert(last.paragraphs.at(-1).includes('이제 제대로 시작해 봅시다.'));
});
