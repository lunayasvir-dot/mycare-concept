import { Link } from 'react-router';
import { useStore } from '@/core/store';
import { articles } from '@/data/articles';
import { SceneArt } from '@/ui/art';

/** Picture cards: a sideways row on the home screen, a full list on the article page. */
export function ArticleCards({ list }: { list?: boolean }) {
  const lang = useStore((s) => s.lang);
  return (
    <ul className={list ? 'space-y-4' : '-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-2'}>
      {articles.map((a) => (
        <li key={a.id} className={list ? '' : 'w-60 shrink-0 snap-start'}>
          <Link to={`/app/artikel/${a.id}`} className="block h-full overflow-hidden rounded-xl bg-white shadow-card hairline hover:bg-paper focus-visible:-outline-offset-3">
            <span className="relative block"><SceneArt name={a.art} className={`block w-full ${list ? 'h-40' : 'h-28'}`} /><span className="absolute top-2.5 left-2.5 rounded-md bg-white px-2 py-0.5 text-xs font-medium">{a.tag[lang]}</span></span>
            <span className="block p-3"><span className="block leading-snug font-bold">{a.title[lang]}</span><span className="mt-1 block text-sm text-soft">{a.minutes[lang]}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
