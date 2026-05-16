import React, { useEffect, useState, useMemo } from 'react';
import { 
  Globe, 
  TrendingUp, 
  Cpu, 
  RefreshCw, 
  ExternalLink, 
  Clock, 
  ChevronRight,
  AlertCircle,
  BarChart3,
  ShieldAlert,
  Zap,
  FileDown,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { generateNewsReport } from './services/geminiService';
import { NewsReport, NewsStory } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Theme = 'dark' | 'light';

const CATEGORIES = [
  { id: 'all', label: 'All News', icon: Globe },
  { id: 'Global Conflicts', label: 'Conflicts', icon: ShieldAlert },
  { id: 'Market Pulse', label: 'Markets', icon: TrendingUp },
  { id: 'Tech & Innovation', label: 'Tech & AI', icon: Cpu },
] as const;

export default function App() {
  const [report, setReport] = useState<NewsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [theme, setTheme] = useState<Theme>('dark');
  const contentRef = React.useRef<HTMLDivElement>(null);

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateNewsReport();
      setReport(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch the latest news. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!contentRef.current) return;
    
    setExporting(true);
    const element = contentRef.current;
    
    try {
      const canvas = await toCanvas(element, {
        backgroundColor: theme === 'dark' ? '#0A0A0A' : '#FFFFFF',
        cacheBust: true,
        pixelRatio: 2,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const imgWidth = 210; 
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Global_News_Pulse_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('PDF Export Error:', err);
      alert('Failed to export PDF.');
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const filteredStories = useMemo(() => {
    if (!report) return [];
    if (activeCategory === 'all') return report.stories;
    return report.stories.filter(s => s.category === activeCategory);
  }, [report, activeCategory]);

  if (loading && !report) {
    return (
      <div className={cn(
        "min-h-screen flex flex-col items-center justify-center p-6 transition-colors duration-500",
        theme === 'dark' ? "bg-[#0A0A0A] text-white" : "bg-zinc-50 text-sky-900"
      )}>
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="mb-8"
        >
          <div className={cn(
            "w-20 h-20 rounded-3xl flex items-center justify-center shadow-2xl relative overflow-hidden",
            theme === 'dark' ? "bg-emerald-500/20 border border-emerald-500/30" : "bg-indigo-500 border border-indigo-200"
          )}>
             <RefreshCw size={40} className={cn(theme === 'dark' ? "text-emerald-500" : "text-white")} />
             <div className="absolute inset-0 bg-white/10 animate-pulse" />
          </div>
        </motion.div>
        <h2 className={cn(
          "text-3xl font-black tracking-tight mb-3 text-center",
          theme === 'dark' ? "text-white" : "text-zinc-900"
        )}>Syncing Intelligence</h2>
        <p className="text-zinc-500 text-sm animate-pulse font-mono uppercase tracking-widest text-center">Aggregating global news streams...</p>
      </div>
    );
  }

  return (
    <div className={cn(
      "min-h-screen font-sans transition-colors duration-500",
      theme === 'dark' ? "bg-[#0A0A0A] text-zinc-100 selection:bg-emerald-500/30" : "bg-white text-zinc-900 selection:bg-indigo-100"
    )}>
      {/* Header */}
      <header className={cn(
        "sticky top-0 z-50 backdrop-blur-md border-b px-6 py-4 transition-all duration-500",
        theme === 'dark' ? "bg-[#0A0A0A]/80 border-white/5" : "bg-white/90 border-zinc-200 shadow-sm"
      )}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-700",
              theme === 'dark' ? "bg-emerald-500 shadow-emerald-500/20 rotate-0" : "bg-indigo-600 shadow-indigo-600/30 rotate-[360deg]"
            )}>
              <Zap size={28} className={cn(theme === 'dark' ? "text-black" : "text-white")} fill="currentColor" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none mb-1">Pulse</h1>
              <p className={cn(
                "text-[10px] uppercase font-black tracking-[0.3em]",
                theme === 'dark' ? "text-zinc-500" : "text-indigo-600"
              )}>Global News AI</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme}
              className={cn(
                "p-3 rounded-2xl border transition-all active:scale-95 group",
                theme === 'dark' 
                  ? "bg-white/5 border-white/10 text-yellow-400 hover:bg-white/10" 
                  : "bg-zinc-100 border-zinc-200 text-indigo-600 hover:bg-zinc-200"
              )}
            >
              {theme === 'dark' ? <Sun size={20} className="group-hover:rotate-45 transition-transform" /> : <Moon size={20} className="group-hover:-rotate-12 transition-transform" />}
            </button>

            {report && (
              <div className={cn(
                "hidden sm:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-2xl border transition-colors",
                theme === 'dark' ? "bg-white/5 border-white/5 text-zinc-500" : "bg-zinc-50 border-zinc-200 text-zinc-400"
              )}>
                <Clock size={12} />
                <span>UPDATED: {report.lastUpdated}</span>
              </div>
            )}
            
            <button 
              onClick={handleExportPDF}
              disabled={exporting}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-black transition-all active:scale-95 disabled:opacity-50",
                theme === 'dark' 
                  ? "bg-zinc-800 hover:bg-zinc-700 text-white border border-white/10" 
                  : "bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 shadow-sm"
              )}
            >
              <FileDown size={18} className={cn(exporting && "animate-pulse")} />
              <span className="hidden sm:inline">{exporting ? "SAVING..." : "EXPORT"}</span>
            </button>

            <button 
              onClick={fetchNews}
              disabled={loading}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-2xl text-sm font-black transition-all active:scale-95 disabled:opacity-50 shadow-lg",
                theme === 'dark' 
                  ? "bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20" 
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20"
              )}
            >
              <RefreshCw size={18} className={cn(loading && "animate-spin")} />
              <span className="hidden sm:inline">{loading ? "SYNCING..." : "REFRESH"}</span>
            </button>
          </div>
        </div>
      </header>

      <main ref={contentRef} className="max-w-7xl mx-auto p-6 md:p-10 space-y-12">
        {error && (
          <div className={cn(
            "p-5 rounded-[2rem] flex items-center gap-4 border shadow-2xl",
            theme === 'dark' ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-red-50 border-red-100 text-red-600"
          )}>
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
              theme === 'dark' ? "bg-red-500/20" : "bg-red-100"
            )}>
              <AlertCircle size={24} />
            </div>
            <p className="text-sm font-bold uppercase tracking-tight">{error}</p>
          </div>
        )}

        {/* Market Sentiment Section */}
        {report && report.marketSentiment.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className={cn(
              "lg:col-span-2 border rounded-[3rem] p-10 transition-all shadow-xl",
              theme === 'dark' ? "bg-zinc-900/50 border-white/5" : "bg-white border-zinc-200"
            )}>
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg",
                    theme === 'dark' ? "bg-emerald-500/10 text-emerald-500" : "bg-indigo-50 text-indigo-600"
                  )}>
                    <BarChart3 size={24} />
                  </div>
                  <h2 className="text-2xl font-black tracking-tighter">Sentiment</h2>
                </div>
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full",
                  theme === 'dark' ? "bg-white/5 text-zinc-500" : "bg-zinc-100 text-zinc-500"
                )}>Market Pulse Index</span>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.marketSentiment} layout="vertical" margin={{ left: 20, right: 40 }}>
                    <XAxis type="number" domain={[-1, 1]} hide />
                    <YAxis 
                      dataKey="label" 
                      type="category" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: theme === 'dark' ? '#71717a' : '#27272a', fontSize: 13, fontWeight: 900 }}
                      width={120}
                    />
                    <Tooltip 
                      cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }}
                      contentStyle={{ 
                        backgroundColor: theme === 'dark' ? '#111111' : '#ffffff', 
                        border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}`,
                        borderRadius: '24px',
                        fontSize: '12px',
                        fontWeight: '900',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                      }}
                    />
                    <Bar dataKey="value" radius={[0, 12, 12, 0]} barSize={32}>
                      {report.marketSentiment.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.value > 0 ? '#10b981' : '#f43f5e'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className={cn(
              "border rounded-[3rem] p-10 flex flex-col justify-center transition-all shadow-xl relative overflow-hidden",
              theme === 'dark' ? "bg-zinc-900 border-white/5" : "bg-indigo-600 border-indigo-700 text-white"
            )}>
              {theme === 'light' && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              )}
              <h3 className={cn(
                "text-xs font-black uppercase tracking-[0.3em] mb-6",
                theme === 'dark' ? "text-emerald-500" : "text-white/70"
              )}>Daily Brief</h3>
              <p className={cn(
                "text-lg leading-snug font-bold tracking-tight mb-10",
                theme === 'dark' ? "text-zinc-400" : "text-white"
              )}>
                "The shift in {report.marketSentiment[0]?.label || 'global'} markets signals a regime of heightened volatility. Aggregated intelligence suggests critical junctions in {report.stories[0]?.category.toLowerCase() || 'key'} areas."
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className={cn(
                  "rounded-3xl p-5 text-center border transition-all hover:scale-105",
                  theme === 'dark' ? "bg-white/5 border-white/5" : "bg-white/10 border-white/20 backdrop-blur-sm"
                )}>
                  <div className="text-3xl font-black mb-1">{report.stories.filter(s => s.category === 'Market Pulse').length}</div>
                  <div className={cn(
                    "text-[8px] font-black uppercase tracking-widest",
                    theme === 'dark' ? "text-zinc-600" : "text-white/60"
                  )}>Markets</div>
                </div>
                <div className={cn(
                  "rounded-3xl p-5 text-center border transition-all hover:scale-105",
                  theme === 'dark' ? "bg-white/5 border-white/5" : "bg-white/10 border-white/20 backdrop-blur-sm"
                )}>
                  <div className="text-3xl font-black mb-1">{report.stories.filter(s => s.category === 'Global Conflicts').length}</div>
                  <div className={cn(
                    "text-[8px] font-black uppercase tracking-widest",
                    theme === 'dark' ? "text-zinc-600" : "text-white/60"
                  )}>Conflicts</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-4 items-center">
          <span className={cn(
            "text-[10px] font-black uppercase tracking-widest mr-2",
            theme === 'dark' ? "text-zinc-600" : "text-zinc-400"
          )}>Filter Insights:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center gap-3 px-8 py-4 rounded-3xl text-sm font-black transition-all border shadow-lg hover:-translate-y-1 active:scale-95",
                activeCategory === cat.id 
                  ? (theme === 'dark' ? "bg-emerald-500 border-emerald-500 text-black shadow-emerald-500/20" : "bg-indigo-600 border-indigo-600 text-white shadow-indigo-600/20")
                  : (theme === 'dark' ? "bg-zinc-900 border-white/10 text-zinc-500 hover:bg-zinc-800 shadow-none" : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 shadow-none")
              )}
            >
              <cat.icon size={20} />
              {cat.label}
            </button>
          ))}
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          <AnimatePresence mode="popLayout">
            {filteredStories.map((story, idx) => (
              <motion.article
                key={story.id}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.6, type: "spring", bounce: 0.3, delay: idx * 0.05 }}
                className={cn(
                  "group flex flex-col border rounded-[3rem] overflow-hidden transition-all duration-700 hover:-translate-y-4 shadow-2xl relative",
                  theme === 'dark' 
                    ? "bg-zinc-900/60 border-white/5 hover:border-emerald-500/50 hover:shadow-emerald-500/5" 
                    : (
                      idx % 3 === 0 ? "bg-rose-50 border-rose-100 hover:bg-rose-100/50" :
                      idx % 3 === 1 ? "bg-amber-50 border-amber-100 hover:bg-amber-100/50" :
                      "bg-sky-50 border-sky-100 hover:bg-sky-100/50"
                    )
                )}
              >
                {/* News Resource Reference Image */}
                {story.imageUrl && (
                  <div className="aspect-[16/10] overflow-hidden relative">
                    <img 
                      src={story.imageUrl} 
                      alt={story.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-125"
                    />
                    <div className={cn(
                      "absolute inset-0 bg-gradient-to-t opacity-70",
                      theme === 'dark' ? "from-zinc-950 to-transparent" : "from-black/40 to-transparent"
                    )} />
                    <div className="absolute top-6 left-6">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-2xl shadow-2xl backdrop-blur-xl border border-white/20",
                        story.category === 'Global Conflicts' && "bg-red-600 text-white",
                        story.category === 'Market Pulse' && "bg-emerald-500 text-black",
                        story.category === 'Tech & Innovation' && "bg-indigo-600 text-white",
                      )}>
                        {story.category}
                      </span>
                    </div>
                  </div>
                )}
                
                <div className="p-10 flex-1 flex flex-col space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className={cn(
                         "w-3 h-3 rounded-full animate-ping",
                         story.category === 'Global Conflicts' ? "bg-red-500" : 
                         story.category === 'Market Pulse' ? "bg-emerald-500" : "bg-indigo-600"
                       )} />
                       <span className={cn(
                         "text-[10px] font-black uppercase tracking-[0.2em]",
                         theme === 'dark' ? "text-zinc-500" : "text-zinc-400"
                       )}>{story.source}</span>
                    </div>
                    <span className="text-[10px] font-black font-mono text-zinc-500 opacity-60 tracking-wider transition-all group-hover:opacity-100">{story.timestamp}</span>
                  </div>

                  <a 
                    href={story.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={cn(
                      "block transition-all",
                      theme === 'dark' ? "hover:text-emerald-400" : "hover:text-indigo-600"
                    )}
                  >
                    <h3 className="text-2xl font-black leading-[1.1] tracking-tighter">
                      {story.title}
                    </h3>
                  </a>

                  <p className={cn(
                    "text-sm font-medium leading-relaxed line-clamp-4 transition-colors",
                    theme === 'dark' ? "text-zinc-400 group-hover:text-zinc-300" : "text-zinc-600 group-hover:text-zinc-900"
                  )}>
                    {story.summary}
                  </p>

                  <ul className="space-y-3 pt-2">
                    {story.bullets.map((bullet, i) => (
                      <li key={i} className="flex items-start gap-3 text-xs font-bold leading-tight group/item">
                        <ChevronRight size={16} className={cn(
                          "mt-0 shrink-0 transition-transform group-hover/item:translate-x-1",
                          theme === 'dark' ? "text-emerald-500" : "text-indigo-500"
                        )} />
                        <span className={theme === 'dark' ? "text-zinc-500" : "text-zinc-600"}>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={cn(
                    "pt-8 flex items-center justify-between border-t transition-colors mt-auto",
                    theme === 'dark' ? "border-white/5" : "border-zinc-200"
                  )}>
                    <div className="flex items-center gap-2">
                       <Globe size={14} className="text-zinc-500" />
                       <span className="text-[10px] font-black uppercase text-zinc-500 tracking-tighter">{story.source}</span>
                    </div>
                    <a 
                      href={story.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className={cn(
                        "flex items-center gap-2 text-xs font-black p-3 rounded-2xl transition-all shadow-sm active:scale-95",
                        theme === 'dark' 
                          ? "bg-white/5 text-emerald-500 hover:bg-white/10" 
                          : "bg-white text-indigo-600 hover:bg-zinc-50 border border-zinc-100"
                      )}
                    >
                      SOURCE <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
                
                {/* Visual Flair */}
                <div className={cn(
                   "absolute bottom-0 left-0 w-full h-1 transition-all duration-700 scale-x-0 group-hover:scale-x-100",
                   story.category === 'Global Conflicts' ? "bg-red-500" : 
                   story.category === 'Market Pulse' ? "bg-emerald-500" : "bg-indigo-600"
                )} />
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {filteredStories.length === 0 && !loading && (
          <div className={cn(
            "text-center py-20 rounded-[3rem] border-4 border-dashed transition-all",
            theme === 'dark' ? "bg-zinc-900/20 border-white/5" : "bg-zinc-50 border-zinc-100"
          )}>
            <motion.div
               animate={{ y: [0, -10, 0] }}
               transition={{ duration: 3, repeat: Infinity }}
            >
              <Globe size={64} className="mx-auto text-zinc-500 mb-6 opacity-40" />
            </motion.div>
            <h3 className="text-2xl font-black text-zinc-500 tracking-tighter">No intelligence feeds available</h3>
            <p className="text-sm font-bold text-zinc-400 mt-2">Adjust your category filters or initiate a manual sync.</p>
            <button 
              onClick={fetchNews}
              className="mt-8 px-10 py-5 bg-indigo-600 text-white rounded-3xl font-black text-sm shadow-2xl hover:bg-indigo-500 transition-all"
            >
              FORCE SYNC
            </button>
          </div>
        )}
      </main>

      <footer className={cn(
        "max-w-7xl mx-auto p-12 border-t mt-20 transition-colors duration-500",
        theme === 'dark' ? "border-white/5" : "border-zinc-200"
      )}>
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-lg bg-zinc-500/20 flex items-center justify-center">
               <Zap size={16} className="text-zinc-500" />
             </div>
             <p className="text-xs font-black tracking-widest text-zinc-500 uppercase">© 2026 Pulse Intelligence Engine</p>
          </div>
          <div className="flex flex-wrap justify-center gap-8 text-[10px] font-black uppercase tracking-widest">
            <a href="#" className="text-zinc-500 hover:text-indigo-600 transition-colors">Neural Net Status</a>
            <a href="#" className="text-zinc-500 hover:text-indigo-600 transition-colors">Data Privacy</a>
            <a href="#" className="text-zinc-500 hover:text-indigo-600 transition-colors">API Docs</a>
            <a href="#" className="text-zinc-500 hover:text-indigo-600 transition-colors">Contact Terminal</a>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-white/5 text-center">
            <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-tighter">Powered by Antigravity & Google Gemini Pro Vision Streams</p>
        </div>
      </footer>
    </div>
  );
}
