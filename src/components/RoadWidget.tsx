import { FC, useState } from 'react';
import { TrafficCone, Search, MapPin, AlertCircle, HelpCircle, CheckCircle } from 'lucide-react';
import { RoadCondition, Language } from '../types.ts';
import { TRANSLATIONS } from '../data.ts';

interface RoadWidgetProps {
  roadConditions: RoadCondition[];
  lang: Language;
}

export const RoadWidget: FC<RoadWidgetProps> = ({ roadConditions, lang }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const t = TRANSLATIONS[lang];

  const filteredRoads = roadConditions.filter(road => {
    const matchesSearch =
      road.name.toLowerCase().includes(search.toLowerCase()) ||
      road.nameMr.includes(search) ||
      road.reason.toLowerCase().includes(search.toLowerCase()) ||
      road.reasonMr.includes(search);

    const matchesFilter = filter === 'all' || road.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'closed':
        return {
          bg: 'bg-natural-peach border-natural-terracotta text-natural-crimson',
          label: t.trafficClosed,
          icon: <AlertCircle size={14} className="text-natural-crimson mr-1 shrink-0" />
        };
      case 'restricted':
        return {
          bg: 'bg-[#FFF3E0] border-natural-terracotta/40 text-natural-terracotta',
          label: t.trafficRestricted,
          icon: <HelpCircle size={14} className="text-natural-terracotta mr-1 shrink-0" />
        };
      default:
        return {
          bg: 'bg-natural-light-sage border-natural-border text-natural-forest',
          label: t.trafficOpen,
          icon: <CheckCircle size={14} className="text-natural-forest mr-1 shrink-0" />
        };
    }
  };

  return (
    <div id="road-widget" className="bg-white rounded-xl shadow-sm border border-natural-border p-5 md:p-6 transition hover:shadow-md text-natural-forest">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-natural-border gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 bg-[#FFE8D6] text-natural-terracotta rounded-xl">
            <TrafficCone size={22} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-natural-forest font-sans">
              {t.roadHeader}
            </h2>
            <p className="text-xs text-natural-sage mt-0.5 font-medium border-none bg-transparent">
              {t.roadSub}
            </p>
          </div>
        </div>

        {/* Status Counter Mini Badges */}
        <div className="flex space-x-2 text-[11px] font-bold text-natural-sage">
          <span className="px-2.5 py-1 rounded-lg bg-natural-peach border border-natural-terracotta text-natural-crimson font-mono shadow-sm">
            {roadConditions.filter(r => r.status === 'closed').length} {lang === 'mr' ? 'बंद' : 'Closed'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#FFF3E0] border border-natural-terracotta/40 text-natural-terracotta font-mono shadow-sm">
            {roadConditions.filter(r => r.status === 'restricted').length} {lang === 'mr' ? 'मर्यादित' : 'Restricted'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-natural-light-sage border border-natural-border text-natural-forest font-mono shadow-sm">
            {roadConditions.filter(r => r.status === 'open').length} {lang === 'mr' ? 'सुरू' : 'Open'}
          </span>
        </div>
      </div>

      {/* Filter and search header */}
      <div className="flex flex-col sm:flex-row items-center gap-3 my-4">
        <div className="relative w-full sm:flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-natural-sage" />
          <input
            type="text"
            placeholder={t.roadsSearch}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white text-natural-forest font-sans text-sm pl-10 pr-4 py-2.5 rounded-xl border border-natural-border focus:border-natural-terracotta focus:outline-none transition inline-block"
          />
        </div>
        <div className="flex bg-natural-gray-bg p-1 border border-natural-border rounded-xl w-full sm:w-auto h-11 items-center justify-around">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-all ${
              filter === 'all'
                ? 'bg-white text-natural-forest shadow-sm border border-natural-border/30'
                : 'text-natural-sage hover:text-natural-forest'
            }`}
          >
            {lang === 'mr' ? 'सर्व' : 'All'}
          </button>
          <button
            onClick={() => setFilter('closed')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-all ${
              filter === 'closed'
                ? 'bg-white text-natural-crimson shadow-sm border border-natural-border/30'
                : 'text-natural-sage hover:text-natural-crimson'
            }`}
          >
            {lang === 'mr' ? 'बंद रस्ते' : 'Blocked'}
          </button>
          <button
            onClick={() => setFilter('restricted')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-all ${
              filter === 'restricted'
                ? 'bg-white text-natural-terracotta shadow-sm border border-natural-border/30'
                : 'text-natural-sage hover:text-natural-terracotta'
            }`}
          >
            {lang === 'mr' ? 'सावधगिरी' : 'Caution'}
          </button>
        </div>
      </div>

      {/* Roads List */}
      <div className="space-y-3.5">
        {filteredRoads.length === 0 ? (
          <div className="py-10 text-center text-natural-sage text-sm italic font-sans border border-dashed border-natural-border rounded-xl bg-natural-sand/10">
            {lang === 'mr' ? 'कोणतेही रस्ते अहवाल आढळले नाहीत' : 'No road advisories match your search criteria'}
          </div>
        ) : (
          filteredRoads.map((road) => {
            const badge = getStatusBadge(road.status);
            return (
              <div
                key={road.id}
                className="border border-natural-border bg-natural-sand rounded-xl p-4 transition hover:border-natural-sage duration-200"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  
                  {/* Route details */}
                  <div className="flex items-start space-x-3">
                    <div className="mt-0.5 p-2 bg-white text-natural-forest border border-natural-border/40 rounded-lg shrink-0">
                      <MapPin size={15} className="text-natural-forest" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-natural-forest font-sans leading-snug">
                        {lang === 'mr' ? road.nameMr : road.name}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1.5">
                        <span className="text-[10px] text-natural-sage font-semibold">
                          {t.lastUpdateLabel} {road.lastUpdated}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status label */}
                  <div className={`sm:self-start border px-2.5 py-1 rounded-lg text-xs font-bold flex items-center shrink-0 ${badge.bg}`}>
                    {badge.icon}
                    <span>{badge.label}</span>
                  </div>

                </div>

                {/* Info block if warning/closed */}
                {road.status !== 'open' && (
                  <div className="mt-3.5 pl-10 border-t border-natural-border pt-3.5 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                    <div className="bg-white p-2.5 rounded-lg border border-natural-border">
                      <span className="font-extrabold text-natural-forest block">{t.reasonLabel}</span>
                      <p className="text-natural-forest/90 mt-1">
                        {lang === 'mr' ? road.reasonMr : road.reason}
                      </p>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-natural-border">
                      <span className="font-extrabold text-natural-forest block">{t.detourLabel}</span>
                      <p className="text-natural-terracotta mt-1 font-bold">
                        {lang === 'mr' ? road.alternateRouteMr : road.alternateRoute}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
