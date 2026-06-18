import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wind, Leaf, Flame, Sun, Droplets, Cherry } from 'lucide-react';
import { supabase, ScentProfile } from '../lib/supabase';

function FloralIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="2" />
      <ellipse cx="12" cy="6" rx="2" ry="3" />
      <ellipse cx="12" cy="18" rx="2" ry="3" />
      <ellipse cx="6" cy="12" rx="3" ry="2" />
      <ellipse cx="18" cy="12" rx="3" ry="2" />
      <ellipse cx="7.76" cy="7.76" rx="2" ry="3" transform="rotate(-45 7.76 7.76)" />
      <ellipse cx="16.24" cy="16.24" rx="2" ry="3" transform="rotate(-45 16.24 16.24)" />
      <ellipse cx="16.24" cy="7.76" rx="2" ry="3" transform="rotate(45 16.24 7.76)" />
      <ellipse cx="7.76" cy="16.24" rx="2" ry="3" transform="rotate(45 7.76 16.24)" />
    </svg>
  );
}

const SCENT_ICONS: Record<string, React.ElementType> = {
  Floral: FloralIcon, Woody: Leaf, Oriental: Flame,
  Fresh: Wind, Citrus: Sun, Aquatic: Droplets, Chypre: Cherry,
};

export default function ScentProfilesPage() {
  const [scents, setScents] = useState<ScentProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('scent_profiles').select('*').order('name').then(({ data }) => {
      setScents(data ?? []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-nature-bg text-nature-dark pt-24">
      <div className="py-16 px-4 text-center border-b border-nature-border">
        <p className="text-nature-olive text-[11px] tracking-[0.3em] uppercase mb-2">Knowledge &amp; Discovery</p>
        <h1 className="font-serif text-4xl text-nature-dark mb-4">Scent Profiles</h1>
        <p className="text-nature-muted max-w-xl mx-auto leading-relaxed text-sm">
          Every fragrance belongs to a family. Understanding these families helps you discover perfumes that resonate with your personal style.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16 pb-24">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-nature-card rounded-xl h-56 animate-pulse" />
            ))}
          </div>
        ) : scents.length === 0 ? (
          <p className="text-center text-nature-muted py-20">No scent profiles available yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {scents.map(scent => {
              const Icon = SCENT_ICONS[scent.name] ?? Leaf;
              return (
                <Link key={scent.id} to={`/scents/${scent.id}`}
                  className="group bg-nature-card border border-nature-border hover:border-nature-olive/50 rounded-xl p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-nature-sage/30 rounded-xl flex items-center justify-center group-hover:bg-nature-sage/50 transition-colors">
                      <Icon className="w-6 h-6 text-nature-olive" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-nature-subtle group-hover:text-nature-olive transition-colors group-hover:translate-x-0.5 duration-300" />
                  </div>
                  <h3 className="font-serif text-xl text-nature-dark mb-2">{scent.name}</h3>
                  <p className="text-nature-muted text-sm leading-relaxed line-clamp-3">{scent.description}</p>
                  {scent.top_notes.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1">
                      {scent.top_notes.slice(0, 3).map(note => (
                        <span key={note} className="text-[10px] bg-nature-sage/20 text-nature-olive px-2 py-0.5 rounded-full">{note}</span>
                      ))}
                      {scent.top_notes.length > 3 && (
                        <span className="text-[10px] text-nature-muted">+{scent.top_notes.length - 3} more</span>
                      )}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
