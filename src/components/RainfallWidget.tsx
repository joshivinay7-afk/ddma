import { FC, useState } from 'react';
import { CloudRain, Search, Filter, AlertTriangle } from 'lucide-react';
import { TalukaRainfall, Language } from '../types.ts';
import { TRANSLATIONS } from '../data.ts';

interface RainfallWidgetProps {
  rainfall: TalukaRainfall[];
  lang: Language;
}

export const RainfallWidget: FC<RainfallWidgetProps> = ({ rainfall, lang }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const t = TRANSLATIONS[lang];

  // Calculations
  const totalRainfall = rainfall.reduce((sum, item) => sum + item.rainfall24h, 0);
  const averageRainfall = parseFloat((totalRainfall / rainfall.length).toFixed(1));

  const extremeCount = rainfall.filter(r => r.alertLevel === 'extreme' || r.alertLevel === 'very_heavy').length;

  const filteredRainfall = rainfall.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nameMr.includes(searchTerm);
    const matchesFilter = statusFilter === 'all' || item.alertLevel === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const getAlertStyle = (level: string) => {
    switch (level) {
      case 'extreme':
        return {
          bg: 'bg-natural-peach/30 border-natural-terracotta/60 text-natural-crimson',
          label: t.extremeText,
          pill: 'bg-natural-crimson text-white animate-pulse'
        };
      case 'very_heavy':
        return {
          bg: 'bg-[#FFF3E0]/45 border-natural-terracotta/40 text-natural-forest',
          label: t.veryHeavyText,
          pill: 'bg-natural-terracotta text-white'
        };
      case 'heavy':
        return {
          bg: 'bg-natural-sand border-natural-border text-natural-forest',
          label: t.heavyText,
          pill: 'bg-natural-sage text-white'
        };
      default:
        return {
          bg: 'bg-natural-light-sage/40 border-natural-border text-natural-forest',
          label: t.normalText,
          pill: 'bg-natural-forest text-white'
        };
    }
  };

  return (
    <div id="rainfall-widget" className="bg-white rounded-xl shadow-sm border border-natural-border p-5 md:p-6 transition hover:shadow-md text-natural-forest">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-natural-border gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 bg-natural-light-sage text-natural-forest rounded-xl">
            <CloudRain size={22} className="animate-bounce" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-natural-forest font-sans">
              {t.rainfallHeader}
            </h2>
            <p className="text-xs text-natural-sage mt-0.5">
              {t.rainfallSub}
            </p>
          </div>
        </div>

        {/* Big Indicator Stats */}
        <div className="flex space-x-3">
          <div className="bg-natural-sand px-3.5 py-2 rounded-xl text-center border border-natural-border">
            <div className="text-[10px] text-natural-forest/80 font-bold uppercase tracking-wider">{t.totalRainfallAvg}</div>
            <div className="text-lg font-extrabold text-natural-forest font-mono mt-0.5">
              {averageRainfall} <span className="text-xs font-sans normal-case text-natural-sage">mm</span>
            </div>
          </div>
          {extremeCount > 0 && (
            <div className="bg-natural-peach text-natural-crimson px-3.5 py-2 border border-natural-terracotta/40 rounded-xl text-center">
              <div className="text-[10px] text-natural-crimson/80 font-bold uppercase tracking-wider">{lang === 'mr' ? 'सतर्क तालुके' : 'Alert Talukas'}</div>
              <div className="text-lg font-extrabold font-mono mt-0.5 flex items-center justify-center space-x-1">
                <AlertTriangle size={15} className="inline animate-flash text-natural-crimson" />
                <span>{extremeCount}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid Filters and Query Input */}
      <div className="flex flex-col sm:flex-row items-center gap-3 my-4">
        <div className="relative w-full sm:flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-natural-sage" />
          <input
            type="text"
            placeholder={t.searchTaluka}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white text-natural-forest font-sans text-sm pl-10 pr-4 py-2.5 rounded-xl border border-natural-border focus:border-natural-terracotta focus:outline-none transition inline-block"
          />
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter size={15} className="text-natural-sage hidden sm:inline" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto bg-white text-natural-forest font-sans text-sm px-4 py-2.5 rounded-xl border border-natural-border focus:border-natural-terracotta focus:outline-none cursor-pointer"
          >
            <option value="all">{t.allStatuses}</option>
            <option value="normal">{t.normalText}</option>
            <option value="heavy">{t.heavyText}</option>
            <option value="very_heavy">{t.veryHeavyText}</option>
            <option value="extreme">{t.extremeText}</option>
          </select>
        </div>
      </div>

      {/* Grid containing Taluka Blocks */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {filteredRainfall.length === 0 ? (
          <div className="col-span-full py-12 text-center text-natural-sage text-sm italic font-sans bg-natural-sand/10 border border-dashed border-natural-border rounded-xl">
            {lang === 'mr' ? 'कोणतेही पर्जन्यमान आढळले नाही' : 'No taluka matching filters found'}
          </div>
        ) : (
          filteredRainfall.map((item) => {
            const styles = getAlertStyle(item.alertLevel);
            return (
              <div
                key={item.id}
                className={`border rounded-xl p-4 flex flex-col justify-between transition hover:-translate-y-0.5 hover:shadow-sm duration-200 ${styles.bg}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-natural-forest font-sans">
                      {lang === 'mr' ? item.nameMr : item.name}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${styles.pill}`}>
                      {styles.label}
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-natural-forest font-mono mt-3.5">
                    {item.rainfall24h} <span className="text-sm font-sans font-medium text-natural-sage">mm</span>
                  </div>
                </div>

                {/* Progress Mini Bar */}
                <div className="w-full bg-natural-gray-bg h-1.5 rounded-full overflow-hidden mt-3">
                  <div
                    className={`h-full ${
                      item.alertLevel === 'extreme' ? 'bg-natural-crimson' :
                      item.alertLevel === 'very_heavy' ? 'bg-natural-terracotta' :
                      item.alertLevel === 'heavy' ? 'bg-natural-sage' : 'bg-natural-forest'
                    }`}
                    style={{ width: `${Math.min((item.rainfall24h / 250) * 100, 100)}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Legend Block */}
      <div className="mt-5 border-t border-natural-border pt-4 flex flex-wrap gap-4 items-center justify-between text-xs text-natural-sage">
        <span className="font-medium">{lang === 'mr' ? 'पर्जन्य वर्गवारी सूची:' : 'Rainfall Classification Index:'}</span>
        <div className="flex flex-wrap gap-3 font-semibold">
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-natural-forest mr-1.5 inline-block" /> {t.rainfall_normal}</span>
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-natural-sage mr-1.5 inline-block" /> {t.rainfall_heavy}</span>
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-natural-terracotta mr-1.5 inline-block" /> {t.rainfall_very_heavy}</span>
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-natural-crimson mr-1.5 inline-block animate-pulse" /> {t.rainfall_extreme}</span>
        </div>
      </div>

    </div>
  );
};
