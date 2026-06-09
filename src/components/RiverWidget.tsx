import { FC } from 'react';
import { Waves, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';
import { RiverLevel, Language } from '../types.ts';
import { TRANSLATIONS } from '../data.ts';

interface RiverWidgetProps {
  riverLevels: RiverLevel[];
  lang: Language;
}

export const RiverWidget: FC<RiverWidgetProps> = ({ riverLevels, lang }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div id="river-widget" className="bg-white rounded-xl shadow-sm border border-natural-border p-5 md:p-6 transition hover:shadow-md text-natural-forest">
      
      {/* Title Header */}
      <div className="flex items-center space-x-3.5 pb-4 border-b border-natural-border">
        <div className="p-2.5 bg-natural-light-sage text-natural-forest rounded-xl">
          <Waves size={22} className="animate-pulse" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-natural-forest font-sans">
            {t.riverLevelHeader}
          </h2>
          <p className="text-xs text-natural-sage mt-0.5 font-medium">
            {t.riverLevelSub}
          </p>
        </div>
      </div>

      {/* Main Grid for River telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-5">
        {riverLevels.map((river) => {
          const isWarning = river.currentLevel >= river.warningLevel;
          const isDanger = river.currentLevel >= river.dangerLevel;

          // % calculation for visual (Warning is around 85%, Danger is 95%, Max visual capacity is danger level + 5 feet)
          const maxCapacityFeet = river.dangerLevel + 5;
          const fillPercentage = Math.min((river.currentLevel / maxCapacityFeet) * 100, 100);

          let statusClass = 'bg-natural-light-sage text-[#2D3A30] border-natural-border/60';
          let statusText = t.riverStatusNormal;
          let waveColor = 'from-[#7C8E7F] to-[#2D3A30]';
          let borderHighlight = 'border-natural-border';

          if (isDanger) {
            statusClass = 'bg-[#FFE8D6] text-natural-crimson border-natural-crimson/30 animate-pulse font-extrabold';
            statusText = t.riverStatusDanger;
            waveColor = 'from-[#C86A5E] to-[#A44A3F]';
            borderHighlight = 'border-natural-crimson ring-2 ring-natural-crimson/15';
          } else if (isWarning) {
            statusClass = 'bg-[#FFF3E0] text-natural-terracotta border-natural-terracotta/40 font-bold';
            statusText = t.riverStatusWarning;
            waveColor = 'from-[#EAA55A] to-[#D48C45]';
            borderHighlight = 'border-natural-terracotta ring-1 ring-natural-terracotta/10';
          }

          return (
            <div
              key={river.id}
              className={`border rounded-xl p-5 flex flex-col justify-between transition duration-300 ${borderHighlight} bg-natural-sand`}
            >
              <div>
                {/* River Title and Station */}
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="text-base font-bold text-natural-forest font-sans flex items-center space-x-1.5">
                      <span>{lang === 'mr' ? river.nameMr : river.name}</span>
                      <span className="text-[10px] font-bold text-natural-sage bg-[#F0EFEC] px-2 py-0.5 rounded-full">
                        {lang === 'mr' ? 'धरण विसर्ग' : 'Discharge'}
                      </span>
                    </h3>
                    <p className="text-xs text-natural-sage mt-1 font-medium">
                      {lang === 'mr' ? river.locationMr : river.location}
                    </p>
                  </div>

                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border uppercase ${statusClass}`}>
                    {statusText}
                  </span>
                </div>

                {/* Main Visual Fluid Gauge */}
                <div className="relative h-44 bg-natural-gray-bg rounded-2xl overflow-hidden mt-5 border border-natural-border">
                  {/* Fluid water column */}
                  <div
                    className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${waveColor} transition-all duration-1000 ease-out`}
                    style={{ height: `${fillPercentage}%` }}
                  >
                    {/* Animated water waves effect */}
                    <div className="water-wave absolute top-0 left-0 right-0 h-3 opacity-25 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1200 120%22 preserveAspectRatio=%22none%22><path d=%22M985.66,92.83C906.67,72,823.78,31,743.84,14.19c-82.26-17.34-168.06-16.33-250.45.39-57.84,11.73-114,31.07-172,41.86A600.21,600.21,0,0,1,0,27.35V120H1200V95.8C1132.19,118.92,1055.71,111.31,985.66,92.83Z%22/></svg>')] bg-repeat-x bg-cover translate-y-[-93%]" />
                  </div>

                  {/* Warning line markers in the gauge */}
                  <div
                    className="absolute left-0 right-0 border-t border-dashed border-natural-terracotta z-10"
                    style={{ bottom: `${(river.warningLevel / maxCapacityFeet) * 100}%` }}
                  >
                    <span className="absolute right-2 top-0 -translate-y-1/2 bg-natural-terracotta text-white font-mono text-[9px] font-bold px-1 rounded shadow">
                      WARN: {river.warningLevel}F
                    </span>
                  </div>

                  <div
                    className="absolute left-0 right-0 border-t border-dashed border-natural-crimson z-10"
                    style={{ bottom: `${(river.dangerLevel / maxCapacityFeet) * 100}%` }}
                  >
                    <span className="absolute left-2 top-0 -translate-y-1/2 bg-natural-crimson text-white font-mono text-[9px] font-bold px-1 rounded shadow">
                      DANGER: {river.dangerLevel}F
                    </span>
                  </div>

                  {/* Centered level readout inside the visual meter */}
                  <div className="absolute inset-x-0 bottom-4 text-center z-20 flex flex-col items-center justify-end pointer-events-none">
                    <span className="text-3xl font-black font-mono text-natural-forest drop-shadow-[0_2px_4px_rgba(255,255,255,0.85)]">
                      {river.currentLevel.toFixed(1)} <span className="text-sm font-sans font-extrabold">{lang === 'mr' ? 'फूट' : 'ft'}</span>
                    </span>
                    <span className="text-[10px] tracking-wide font-sans font-bold text-natural-forest bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-natural-border/40">
                      {lang === 'mr' ? 'सध्याची पातळी' : 'CURRENT STATUS'}
                    </span>
                  </div>
                </div>

                {/* Level limits stats sheet */}
                <div className="grid grid-cols-2 gap-2 mt-5 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-natural-border">
                    <span className="text-natural-sage block font-semibold">{t.warningText}</span>
                    <span className="font-extrabold text-natural-terracotta font-mono text-sm mt-0.5 block">
                      {river.warningLevel} {lang === 'mr' ? 'फूट' : 'feet'}
                    </span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-natural-border">
                    <span className="text-natural-sage block font-semibold">{t.dangerText}</span>
                    <span className="font-extrabold text-natural-crimson font-mono text-sm mt-0.5 block">
                      {river.dangerLevel} {lang === 'mr' ? 'फूट' : 'feet'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Weir discharge metric footer */}
              <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-natural-border text-xs">
                <span className="text-natural-sage font-semibold flex items-center">
                  <TrendingUp size={13} className="text-natural-sage mr-1.5" />
                  {t.dischargeColumn}
                </span>
                <span className="font-extrabold font-mono text-natural-forest">
                  {river.dischargeRate.toLocaleString()} <span className="font-sans font-semibold text-natural-sage">{lang === 'mr' ? 'क्युसेक (cusecs)' : 'cusecs'}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-natural-peach border border-natural-terracotta/40 rounded-xl p-4 mt-5 flex items-start space-x-2.5 text-xs text-natural-crimson">
        <AlertTriangle size={16} className="text-natural-crimson shrink-0 mt-0.5 animate-pulse" />
        <p className="font-semibold leading-relaxed">
          {lang === 'mr' 
            ? 'पंचगंगा नदीची राजाराम बंधाऱ्यावरील इशारा पातळी ३९ फूट आणि धोका पातळी ४३ फूट आहे. धोका पातळी ओलांडल्यास तत्काळ सुरक्षित स्थळी स्थलांतर करा.' 
            : 'Warning level at Rajaram Weir (Panchganga) is 39.0ft and Danger level is 43.0ft. General public is advised not to venture close to rivers during peak high rates.'}
        </p>
      </div>

    </div>
  );
};
