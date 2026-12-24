'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Book, Chapter } from '@/lib/library';
import { paginate, pageForPosition, type PaperPage, type ReadingPosition } from '@/lib/pagination';
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, Check, ChevronLeft, ChevronRight, List, Settings2, X, Sun, Moon, Type } from './icons';
type Settings = { size: number; theme: 'paper'|'white'|'night'; font: 'serif'|'sans'; spacing: number };
const defaults: Settings = {size:18,theme:'paper',font:'serif',spacing:1.95};
function PageBody({ page }: { page?: PaperPage }) { return page ? <>{page.blocks.map((block,index) => block.kind === 'title' ? <h2 className="paper-title" key={`${block.paragraph}:${index}`}>{block.text}</h2> : <p key={`${block.paragraph}:${block.offset}`} className={block.kind === 'scene' ? 'scene-break' : 'paper-paragraph'}>{block.text}</p>)}</> : null; }
export default function Reader({ book, chapter }: {book:Book;chapter:Chapter}) {
  const router = useRouter();
  const [settings,setSettings] = useState<Settings>(defaults);
  const [ready,setReady] = useState(false);
  const [pages,setPages] = useState<PaperPage[]>([]);
  const [page,setPage] = useState(0);
  const [spread,setSpread] = useState(1);
  const [panel,setPanel] = useState<'settings'|'chapters'|null>(null);
  const [direction,setDirection] = useState<'next'|'prev'>('next');
  const [turn,setTurn] = useState(0);
  const [leaf,setLeaf] = useState<PaperPage|undefined>(undefined);
  const leftBody = useRef<HTMLDivElement>(null);
  const location = useRef({paragraph:-1,offset:0});
  const pendingEnd = useRef(false);
  const touch = useRef<{x:number;y:number}|null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const originFocus = useRef<HTMLElement|null>(null);
  const chapters = book.chapters;
  const chapterIndex = chapters.findIndex(c=>c.number===chapter.number);
  const previousChapter = chapters[chapterIndex-1];
  const nextChapter = chapters[chapterIndex+1];
  useEffect(() => {
    setReady(false); setPages([]); setPage(0); location.current={paragraph:-1,offset:0};
    try {
      const savedSettings = JSON.parse(localStorage.getItem('pages:settings:v1') || 'null');
      if (savedSettings) setSettings({size:Math.max(14,Math.min(26,Number(savedSettings.size)||18)),theme:['paper','white','night'].includes(savedSettings.theme)?savedSettings.theme:'paper',font:savedSettings.font==='sans'?'sans':'serif',spacing:savedSettings.spacing===1.65?1.65:1.95});
      const saved:ReadingPosition|null=JSON.parse(localStorage.getItem(`pages:reading:v1:${book.slug}`)||'null');
      if(saved?.chapter===chapter.number && !new URLSearchParams(window.location.search).has('start')) location.current={paragraph:Number(saved.paragraph)||0,offset:Number(saved.offset)||0};
    } catch {}
    pendingEnd.current = new URLSearchParams(window.location.search).has('end');
    // Entry instructions apply once; refreshing must resume the position just saved.
    if(window.location.search)window.history.replaceState(window.history.state,'',window.location.pathname);
    setReady(true);
  },[book.slug,chapter.number]);
  useEffect(()=>{if(ready)try{localStorage.setItem('pages:settings:v1',JSON.stringify(settings));}catch{}},[settings,ready]);
  useEffect(()=>{
    const element=leftBody.current;if(!element||!ready)return;
    let frame=0;
    const reflow=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
      const columns=window.matchMedia('(min-width: 900px)').matches?2:1;
      const next=paginate(chapter.paragraphs,`${chapter.number}화. ${chapter.title}`,element);
      if(!next.length)return;
      let target=pendingEnd.current?next.length-1:pageForPosition(next,location.current.paragraph,location.current.offset);
      pendingEnd.current=false;target=Math.floor(target/columns)*columns;
      setSpread(columns);setPages(next);setPage(target);
    });};
    const observer=new ResizeObserver(reflow);observer.observe(element);reflow();
    let active=true;document.fonts.ready.then(()=>{if(active)reflow();});
    return()=>{active=false;observer.disconnect();cancelAnimationFrame(frame);};
  },[chapter,settings.size,settings.font,settings.spacing,ready]);
  useEffect(()=>{
    if(!pages.length||!ready)return;
    const first=pages[page]?.blocks.find(block=>block.paragraph>=0);
    if(first)location.current={paragraph:first.paragraph,offset:first.offset};
    try{localStorage.setItem(`pages:reading:v1:${book.slug}`,JSON.stringify({chapter:chapter.number,...location.current,percent:Math.round((page+spread)/pages.length*100),updatedAt:Date.now()}));}catch{}
  },[page,pages,spread,book.slug,chapter.number,ready]);
  const move=useCallback((by:number)=>{
    if(panel||!pages.length)return;
    setDirection(by>0?'next':'prev');
    const target=page+by*spread;
    if(target<0){if(previousChapter)router.push(`/read/${book.slug}/${previousChapter.number}?end=1`);return;}
    if(target>=pages.length){if(nextChapter)router.push(`/read/${book.slug}/${nextChapter.number}?start=1`);return;}
    setLeaf(pages[by>0?Math.min(page+spread-1,pages.length-1):page]);setPage(target);setTurn(t=>t+1);
  },[panel,pages.length,page,spread,previousChapter,nextChapter,router,book.slug]);
  useEffect(()=>{
    const onKey=(event:KeyboardEvent)=>{
      if(panel||event.altKey||event.ctrlKey||event.metaKey||event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement)return;
      if(event.key==='ArrowRight'||event.key==='PageDown'){event.preventDefault();move(1);}
      if(event.key==='ArrowLeft'||event.key==='PageUp'){event.preventDefault();move(-1);}
    };window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
  },[move,panel]);
  useEffect(()=>{
    const el=dialog.current;if(!el)return;
    if(panel&&!el.open){originFocus.current=document.activeElement as HTMLElement;el.showModal();}
    else if(!panel&&el.open){el.close();originFocus.current?.focus();}
  },[panel]);
  const percentage=pages.length?Math.min(100,Math.round(Math.min(page+spread,pages.length)/pages.length*100)):0;
  const firstPage=page===0&&!previousChapter;
  const lastPage=page+spread>=pages.length&&!nextChapter;
  const readerStyle={'--reading-size':`${settings.size}px`,'--reading-height':settings.spacing,'--reading-font':settings.font==='serif'?'"Noto Serif KR", "Batang", "바탕", Georgia, serif':'"Malgun Gothic", "맑은 고딕", system-ui, sans-serif'} as CSSProperties;
  return <div className={`reader theme-${settings.theme}`} style={readerStyle}>
    <header className="reader-header"><Link href={`/books/${book.slug}`} className="reader-back" aria-label="작품 소개와 목차로 돌아가기"><ArrowLeft size={20}/><span>작품으로</span></Link><div className="reader-book-title"><BookOpen size={17}/><span>{book.title}</span></div><button className="icon-button" onClick={()=>setPanel('settings')} aria-label="읽기 설정 열기"><Settings2 size={21}/></button></header>
    <main id="main" className="reader-main"><div className="reader-chapter-bar"><button className="chapter-menu" onClick={()=>setPanel('chapters')}><List size={17}/><span>{chapter.part} · {chapter.number}화</span><ChevronRight size={14}/></button><span className="chapter-bar-title">{chapter.title}</span><span className="saved-indicator"><Bookmark size={13}/> 자동 저장</span></div>
      <div className="reading-stage"><button className="side-turn side-prev" onClick={()=>move(-1)} disabled={firstPage||!pages.length} aria-label="이전 페이지"><ChevronLeft size={26} strokeWidth={1.5}/></button>
        <div className={`book-spread turn-${direction}`} data-turn={turn} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{if(!touch.current)return;const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5&&!window.getSelection()?.toString())move(dx<0?1:-1);touch.current=null;}}>
          <article className="paper-page paper-left" aria-label={`${page+1}쪽`}><div className="paper-running-head">{book.title}</div><div className="paper-content" ref={leftBody}><div key={`${chapter.number}:${page}:${turn}`} className={`page-ink ${turn?'ink-arriving':''}`}><PageBody page={pages[page]}/>{!pages.length?<p className="loading-page">이야기를 펼치고 있어요…</p>:null}</div></div><span className="paper-folio">{pages.length?page+1:'·'}</span></article>
          <article className="paper-page paper-right" aria-label={`${page+2}쪽`}><div className="paper-running-head">{chapter.number}화 · {chapter.title}</div><div className="paper-content"><div key={`${chapter.number}:${page+1}:${turn}`} className={`page-ink ${turn?'ink-arriving':''}`}><PageBody page={pages[page+1]}/>{pages.length&&!pages[page+1]?<div className="chapter-end"><span className="end-ornament">✧</span><p>{nextChapter?'다음 이야기가 기다리고 있어요.':`${chapter.part}의 마지막 장을 덮으며.`}</p>{nextChapter?<Link href={`/read/${book.slug}/${nextChapter.number}?start=1`}>다음 화 읽기 <ArrowRight size={16}/></Link>:<Link href={`/books/${book.slug}`}>목차로 돌아가기 <BookOpen size={16}/></Link>}</div>:null}</div></div><span className="paper-folio">{pages[page+1]?page+2:'✧'}</span></article>
          <span className="book-spine" aria-hidden="true"/>
          {leaf?<div key={`leaf:${turn}`} className={`turn-leaf leaf-${direction}`} aria-hidden="true" onAnimationEnd={()=>setLeaf(undefined)}><div className="paper-running-head">{book.title}</div><div className="paper-content"><PageBody page={leaf}/></div><span className="paper-folio">✧</span></div>:null}
        </div><button className="side-turn side-next" onClick={()=>move(1)} disabled={lastPage||!pages.length} aria-label="다음 페이지"><ChevronRight size={26} strokeWidth={1.5}/></button>
      </div>
      <div className="reader-controls"><button className="page-button" onClick={()=>move(-1)} disabled={firstPage||!pages.length}><ChevronLeft size={18}/><span>{page===0&&previousChapter?'이전 화':'이전'}</span></button><div className="reading-progress"><span className="page-position" aria-live="polite" aria-atomic="true">{pages.length?`${page+1}${spread===2&&pages[page+1]?`–${page+2}`:''}`:'…'} <small>/ {pages.length||'…'}쪽</small></span><label className="sr-only" htmlFor="reading-position">현재 화 읽기 위치</label><input id="reading-position" type="range" min={0} max={Math.max(0,Math.ceil(pages.length/spread)-1)} value={Math.floor(page/spread)} onChange={e=>{setPage(Number(e.target.value)*spread);setTurn(t=>t+1);}} disabled={!pages.length} aria-valuetext={`${percentage}% 읽음`} style={{'--progress':`${percentage}%`} as CSSProperties}/></div><button className="page-button" onClick={()=>move(1)} disabled={lastPage||!pages.length}><span>{page+spread>=pages.length&&nextChapter?'다음 화':'다음'}</span><ChevronRight size={18}/></button></div>
      <p className="reader-hint"><span className="desktop-hint">← → 키로 책장을 넘겨보세요</span><span className="mobile-hint">좌우로 밀어 책장을 넘겨보세요</span><i/> {chapter.number}화 {percentage}%</p>
      {lastPage&&pages.length?<div className="reading-complete"><Check size={17}/><span>공개된 마지막 화까지 읽었어요.</span><Link href={`/books/${book.slug}`}>전체 목차</Link></div>:null}
    </main>
    <dialog ref={dialog} className="reader-dialog" onCancel={()=>setPanel(null)} onClick={e=>{if(e.target===e.currentTarget)setPanel(null);}} aria-labelledby="reader-dialog-title"><div className="dialog-inner"><div className="dialog-heading"><div><span className="eyebrow">MAKE YOURSELF AT HOME</span><h2 id="reader-dialog-title">{panel==='chapters'?'이야기의 순서':'나에게 편한 책'}</h2></div><button className="icon-button" onClick={()=>setPanel(null)} aria-label="닫기"><X size={22}/></button></div>{panel==='settings'?<div className="settings-content"><fieldset><legend>글자 크기 <span>{settings.size}px</span></legend><div className="font-size-controls"><button onClick={()=>setSettings(s=>({...s,size:Math.max(14,s.size-1)}))} disabled={settings.size<=14} aria-label="글자 작게">가−</button><label className="sr-only" htmlFor="font-size">글자 크기</label><input id="font-size" type="range" min="14" max="26" value={settings.size} onChange={e=>setSettings(s=>({...s,size:Number(e.target.value)}))}/><button onClick={()=>setSettings(s=>({...s,size:Math.min(26,s.size+1)}))} disabled={settings.size>=26} aria-label="글자 크게">가＋</button></div></fieldset><fieldset><legend>책의 배경</legend><div className="theme-options">{(['paper','white','night'] as const).map(theme=><button key={theme} className={`theme-choice swatch-${theme} ${settings.theme===theme?'selected':''}`} aria-pressed={settings.theme===theme} onClick={()=>setSettings(s=>({...s,theme}))}>{theme==='night'?<Moon size={18}/>:<Sun size={18}/>}<span>{theme==='paper'?'종이':theme==='white'?'밝게':'어둡게'}</span>{settings.theme===theme?<Check size={15}/>:null}</button>)}</div></fieldset><fieldset><legend>글꼴</legend><div className="segmented"><button className={settings.font==='serif'?'selected':''} aria-pressed={settings.font==='serif'} onClick={()=>setSettings(s=>({...s,font:'serif'}))}>바탕체</button><button className={settings.font==='sans'?'selected':''} aria-pressed={settings.font==='sans'} onClick={()=>setSettings(s=>({...s,font:'sans'}))}>고딕체</button></div></fieldset><fieldset><legend>줄 간격</legend><div className="segmented"><button className={settings.spacing===1.65?'selected':''} aria-pressed={settings.spacing===1.65} onClick={()=>setSettings(s=>({...s,spacing:1.65}))}>보통</button><button className={settings.spacing===1.95?'selected':''} aria-pressed={settings.spacing===1.95} onClick={()=>setSettings(s=>({...s,spacing:1.95}))}>여유롭게</button></div></fieldset><button className="reset-settings" onClick={()=>setSettings(defaults)}>기본 설정으로 돌아가기</button><p className="settings-note"><Bookmark size={14}/> 읽기 설정과 책갈피는 이 기기에 저장돼요.</p></div>:<nav className="reader-toc" aria-label="회차 목차">{chapters.map(item=><Link key={item.number} href={`/read/${book.slug}/${item.number}?start=1`} className={item.number===chapter.number?'current':''} aria-current={item.number===chapter.number?'page':undefined} onClick={()=>setPanel(null)}><span>{String(item.number).padStart(2,'0')}</span><div><small>{item.part}</small>{item.title}</div>{item.number===chapter.number?<Bookmark size={16}/>:<ChevronRight size={16}/>}</Link>)}</nav>}</div></dialog>
  </div>;
}
