'use client';
import { useState, useRef, useEffect } from 'react';

interface ChatMessage {
  type: 'user' | 'bot';
  text: string;
  products?: Array<{ id: string; title: string; site: string; price: number; rating: number; url: string }>;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMessage[]>([
    { type: 'bot', text: '👋 Hi! Search any product — iPhone, laptop, headphones...' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs]);

  const send = async () => {
    const q = input.trim();
    if (!q || busy) return;
    setMsgs(m => [...m, { type: 'user', text: q }]);
    setInput('');
    setBusy(true);

    try {
      // Search products
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const { groups = [] } = await res.json();

      if (groups.length > 0) {
        const top3 = groups.slice(0, 3);
        setMsgs(m => [...m, {
          type: 'bot',
          text: `Found ${groups.length} options:`,
          products: top3.map((g: any) => ({
            id: g.groupId,
            title: g.title,
            site: g.products[0]?.source || 'Multi',
            price: g.products[0]?.price || 0,
            rating: g.averageRating,
            url: g.products[0]?.productUrl || '#',
          })),
        }]);

        // Get Gemini insight
        const insight = await fetch(`/api/chat?q=${encodeURIComponent(q)}`);
        const { text } = await insight.json();
        setMsgs(m => [...m, { type: 'bot', text }]);
      } else {
        setMsgs(m => [...m, { type: 'bot', text: 'No results. Try: iPhone, Samsung, Laptop, Shoes.' }]);
      }
    } catch {
      setMsgs(m => [...m, { type: 'bot', text: 'Error. Try again.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className={`fixed bottom-5 right-5 z-[9999] ${!open && 'hidden'}`}>
        <div className="w-80 bg-card border rounded-2xl shadow-xl flex flex-col max-h-[500px]">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-3 rounded-t-2xl flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 bg-accent rounded-full animate-pulse"></span>
              <span className="font-semibold text-sm">Nova MART AI</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-base hover:opacity-80">✕</button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {msgs.map((m, i) => (
              <div key={i} className={m.type === 'user' ? 'text-right' : ''}>
                {m.text && (
                  <div className={`text-xs px-3 py-1.5 rounded-lg inline-block max-w-xs ${
                    m.type === 'user'
                      ? 'bg-primary/15 text-foreground'
                      : 'bg-accent/10 text-foreground'
                  }`}>
                    {m.text}
                  </div>
                )}
                {m.products && (
                  <div className="space-y-1 mt-2">
                    {m.products.map(p => (
                      <a
                        key={p.id}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-xs p-2 bg-muted rounded hover:bg-primary/10 transition"
                      >
                        <div className="font-semibold line-clamp-1">{p.title}</div>
                        <div className="flex gap-1 mt-1 text-muted-foreground">
                          <span className="bg-primary/20 px-1.5 py-0.5 rounded text-xs font-bold">{p.site}</span>
                          <span className="text-accent font-bold">₹{Math.round(p.price).toLocaleString()}</span>
                          <span>⭐{p.rating.toFixed(1)}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="text-xs text-muted-foreground animate-pulse">Searching...</div>}
            <div ref={end} />
          </div>

          {/* Input */}
          <div className="p-2 border-t flex gap-1">
            <input
              type="text"
              className="flex-1 text-xs px-2 py-1.5 border rounded-lg bg-card"
              placeholder="Search..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && send()}
              disabled={busy}
            />
            <button
              onClick={send}
              disabled={busy}
              className="px-2 py-1.5 bg-primary text-primary-foreground text-xs rounded-lg hover:opacity-90 disabled:opacity-50"
            >
              {busy ? '⋯' : '→'}
            </button>
          </div>
        </div>
      </div>

      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className={`fixed bottom-5 right-5 z-[9998] w-12 h-12 bg-primary text-primary-foreground rounded-full shadow-lg hover:scale-110 transition ${open && 'hidden'}`}
      >
        💬
      </button>
    </>
  );
}


