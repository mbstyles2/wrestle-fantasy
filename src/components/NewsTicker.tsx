import { NewsArticle } from '../types';

interface NewsTickerProps {
  news: NewsArticle[];
}

export function NewsTicker({ news }: NewsTickerProps) {
  return (
    <footer className="h-12 border-t border-white/10 bg-black/60 backdrop-blur-md flex items-center z-20 shrink-0 w-full overflow-hidden">
      <div className="px-5 bg-red-600 h-full flex items-center text-[11px] font-black uppercase italic tracking-tighter shrink-0 shadow-[4px_0_15px_rgba(220,38,38,0.5)] z-10">
        Breaking News
      </div>
      <div className="flex-1 overflow-hidden whitespace-nowrap relative flex items-center h-full px-4">
        <div className="animate-ticker space-x-12 flex items-center">
          {news.map((item) => (
            <span key={item.id} className="text-[11px] font-medium tracking-tight text-white/80 inline-flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${item.category === 'breaking' ? 'bg-red-500 animate-pulse' : 'bg-orange-500'}`}></span>
              {item.text}
            </span>
          ))}
          {/* Duplicate list for smooth seamless ticker loop */}
          {news.map((item) => (
            <span key={`${item.id}_loop`} className="text-[11px] font-medium tracking-tight text-white/80 inline-flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${item.category === 'breaking' ? 'bg-red-500 animate-pulse' : 'bg-orange-500'}`}></span>
              {item.text}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
