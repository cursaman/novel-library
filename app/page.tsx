import { books } from '@/lib/library';
import Library from '@/components/library';
export default function Home() { return <Library books={books} />; }
