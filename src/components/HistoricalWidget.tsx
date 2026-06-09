import { FC, useState, useMemo } from 'react';
import { Calendar, CloudRain, Waves, TrafficCone, FileText, Sliders, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { HISTORICAL_RAINFALL, HISTORICAL_RIVER_LEVELS, HISTORICAL_ROADS } from '../historicalData.ts';
import { Language } from '../types.ts';

interface HistoricalWidgetProps {
  lang: Language;
}

export const HistoricalWidget: FC<HistoricalWidgetProps> = ({ lang }) => {
  const isMr = lang === 'mr';

  // Date range selectors (Default to June 3 to June 10 for peak flood coverage)
  const [startDate, setStartDate] = useState<string>('2026-06-03');
  const [endDate, setEndDate] = useState<string>('2026-06-10');
  const [selectedTaluka, setSelectedTaluka] = useState<string>('gaganbawda');

  // Active chart sub-tab
  const [chartTab, setChartTab] = useState<'rainfall' | 'rivers' | 'roads'>('rainfall');

  // Translations
  const hTrans = {
    en: {
      header: 'Historical Analytics Control',
      sub: 'Filter regional safety metrics, river swell patterns, and blockages over custom time series',
      dateRange: 'Select Date Range',
      startLabel: 'Start Date',
      endLabel: 'End Date',
      presetLabel: 'Quick Time Presets',
      preset7: 'Last 7 Days (June 3 - June 9)',
      presetAll: 'All Records (June 1 - June 15)',
      presetPeak: 'Flood Swell Week (June 4 - June 10)',
      tabRainfall: 'Rainfall Swell',
      tabRivers: 'River Water Gauges',
      tabRoads: 'Traffic Anomalies',
      rainSelectTaluka: 'Configure Taluka For Chart',
      rainYAxis: 'Rainfall (mm)',
      riverYAxis: 'Water Level (ft)',
      roadsYAxis: 'Count of Routes',
      panchganga: 'Panchganga (Rajaram)',
      warna: 'Warna (Shigaon)',
      dudhganga: 'Dudhganga (Sidhargadh)',
      warnThreshold: 'Warning Limit',
      dangerThreshold: 'Danger Limit',
      chartTooltipDate: 'Date',
      chartNoData: 'No records found in this range. Adjust start or end dates.',
      talukaLabel: 'Selected Taluka'
    },
    mr: {
      header: 'ऐतिहासिक विश्लेषण आणि अहवाल केंद्र',
      sub: 'विशिष्ट कालावधी दरम्यानचे पर्जन्यमान, नद्यांची पाणी पातळी आणि रस्ते परिस्थितीचे आलेख व प्रवाह विश्लेषण',
      dateRange: 'कालावधी निवडा',
      startLabel: 'सुरुवात तारीख',
      endLabel: 'अंतिम तारीख',
      presetLabel: 'त्वरित कालावधी निवडी',
      preset7: 'मागील ७ दिवस (३ जून ते ९ जून)',
      presetAll: 'सर्व नोंदी (१ जून ते १५ जून)',
      presetPeak: 'पूर वाढीचा आठवडा (४ जून ते १० जून)',
      tabRainfall: 'पर्जन्यमान आलेख',
      tabRivers: 'नद्यांची पाणी पातळी',
      tabRoads: 'रस्ते वाहतूक परिस्थिती',
      rainSelectTaluka: 'आलेखासाठी तालुका निवडा',
      rainYAxis: 'पाऊस (मि.मी.)',
      riverYAxis: 'पाण्याची पातळी (फूट)',
      roadsYAxis: 'रस्त्यांची संख्या',
      panchganga: 'पंचगंगा (राजाराम)',
      warna: 'वारणा (शिगाव)',
      dudhganga: 'दूधगंगा (सिद्धगड)',
      warnThreshold: 'इशारा पातळी',
      dangerThreshold: 'धोका पातळी',
      chartTooltipDate: 'तारीख',
      chartNoData: 'या कालावधीत कोणतीही नोंद आढळली नाही. कृपया तारखेमध्ये बदल करा.',
      talukaLabel: 'निवडलेला तालुका'
    }
  };

  const ht = hTrans[lang];

  // Taluka definitions
  const talukas = [
    { id: 'gaganbawda', name: 'Gaganbawda', nameMr: 'गगनबावडा' },
    { id: 'radhanagari', name: 'Radhanagari', nameMr: 'राधानगरी' },
    { id: 'shahuwadi', name: 'Shahuwadi', nameMr: 'शाहूवाडी' },
    { id: 'chandgad', name: 'Chandgad', nameMr: 'चंदगड' },
    { id: 'ajara', name: 'Ajara', nameMr: 'आजरा' },
    { id: 'panhala', name: 'Panhala', nameMr: 'पन्हाळा' },
    { id: 'bhudargad', name: 'Bhudargad', nameMr: 'भुदरगड' },
    { id: 'karveer', name: 'Karveer', nameMr: 'करवीर' },
    { id: 'kagal', name: 'Kagal', nameMr: 'कागल' },
    { id: 'gadhinglaj', name: 'Gadhinglaj', nameMr: 'गडहिंग्लज' },
    { id: 'hatkanangle', name: 'Hatkanangle', nameMr: 'हातकणंगले' },
    { id: 'shirol', name: 'Shirol', nameMr: 'शिरोळ' }
  ];

  const applyPreset = (preset: '7days' | 'all' | 'peak') => {
    if (preset === '7days') {
      setStartDate('2026-06-03');
      setEndDate('2026-06-09');
    } else if (preset === 'all') {
      setStartDate('2026-06-01');
      setEndDate('2026-06-15');
    } else if (preset === 'peak') {
      setStartDate('2026-06-04');
      setEndDate('2026-06-10');
    }
  };

  // Filter datasets based on exact selected dates
  const filteredRainfall = useMemo(() => {
    return HISTORICAL_RAINFALL.filter(r => r.date >= startDate && r.date <= endDate);
  }, [startDate, endDate]);

  const filteredRivers = useMemo(() => {
    return HISTORICAL_RIVER_LEVELS.filter(r => r.date >= startDate && r.date <= endDate);
  }, [startDate, endDate]);

  const filteredRoads = useMemo(() => {
    return HISTORICAL_ROADS.filter(r => r.date >= startDate && r.date <= endDate);
  }, [startDate, endDate]);

  // Map database dates to localized reading texts
  const formatXAxisDate = (dateStr: string) => {
    const [_, month, day] = dateStr.split('-');
    if (isMr) {
      return `${parseInt(day)} जून`;
    }
    return `${parseInt(day)} Jun`;
  };

  // Warning thresholds for overlay line
  const riverThresholds = {
    panchganga: { warn: 39, danger: 43 },
    warna: { warn: 31, danger: 34 },
    dudhganga: { warn: 26, danger: 29 }
  };

  return (
    <div id="historical-analytics" className="bg-white rounded-xl shadow-sm border border-natural-border p-5 md:p-6 text-natural-forest">
      
      {/* Visual Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-natural-border gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 bg-natural-light-sage text-natural-forest rounded-xl">
            <TrendingUp size={22} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-natural-forest font-sans">
              {ht.header}
            </h2>
            <p className="text-xs text-natural-sage mt-0.5 font-medium">
              {ht.sub}
            </p>
          </div>
        </div>

        {/* Dynamic Preset Pills */}
        <div className="flex flex-wrap items-center gap-1.5 md:self-center">
          <span className="text-[10px] text-natural-sage uppercase font-bold mr-1 hidden lg:inline-block">
            {ht.presetLabel}:
          </span>
          <button
            onClick={() => applyPreset('7days')}
            className={`px-2.5 py-1.5 text-[10px] sm:text-xs font-bold rounded-lg border cursor-pointer transition ${
              startDate === '2026-06-03' && endDate === '2026-06-09'
                ? 'bg-natural-forest text-white border-natural-forest'
                : 'bg-white border-natural-border text-natural-sage hover:border-natural-sage hover:text-natural-forest'
            }`}
          >
            {isMr ? 'मागील ७ दिवस' : '7 Days'}
          </button>
          <button
            onClick={() => applyPreset('peak')}
            className={`px-2.5 py-1.5 text-[10px] sm:text-xs font-bold rounded-lg border cursor-pointer transition ${
              startDate === '2026-06-04' && endDate === '2026-06-10'
                ? 'bg-natural-forest text-white border-natural-forest'
                : 'bg-white border-natural-border text-natural-sage hover:border-natural-sage hover:text-natural-forest'
            }`}
          >
            {isMr ? 'पूर शिखरावर असताना' : 'Flood Peak'}
          </button>
          <button
            onClick={() => applyPreset('all')}
            className={`px-2.5 py-1.5 text-[10px] sm:text-xs font-bold rounded-lg border cursor-pointer transition ${
              startDate === '2026-06-01' && endDate === '2026-06-15'
                ? 'bg-natural-forest text-white border-natural-forest'
                : 'bg-white border-natural-border text-natural-sage hover:border-natural-sage hover:text-natural-forest'
            }`}
          >
            {isMr ? 'सर्व नोंदी' : 'All June'}
          </button>
        </div>
      </div>

      {/* Date Range Control Sliders / Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 my-5 bg-natural-sand p-4 rounded-xl border border-natural-border/60">
        <div>
          <label className="text-xs font-bold text-natural-forest flex items-center space-x-1.5 mb-1.5">
            <Calendar size={13} className="text-natural-terracotta" />
            <span>{ht.startLabel}</span>
          </label>
          <input
            type="date"
            min="2026-06-01"
            max="2026-06-15"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-white text-natural-forest border border-natural-border px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-natural-terracotta"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-natural-forest flex items-center space-x-1.5 mb-1.5">
            <Calendar size={13} className="text-natural-terracotta" />
            <span>{ht.endLabel}</span>
          </label>
          <input
            type="date"
            min="2026-06-01"
            max="2026-06-15"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full bg-white text-natural-forest border border-natural-border px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-natural-terracotta"
          />
        </div>

        {chartTab === 'rainfall' ? (
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-natural-forest flex items-center space-x-1.5 mb-1.5">
              <CloudRain size={13} className="text-natural-forest" />
              <span>{ht.rainSelectTaluka}</span>
            </label>
            <select
              value={selectedTaluka}
              onChange={(e) => setSelectedTaluka(e.target.value)}
              className="w-full bg-white text-natural-forest border border-natural-border px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-natural-forest"
            >
              {talukas.map(taluka => (
                <option key={taluka.id} value={taluka.id}>
                  {isMr ? taluka.nameMr : taluka.name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="sm:col-span-2 flex items-center justify-start pl-2">
            <div className="p-3 bg-white border border-natural-border rounded-xl text-xs flex items-center space-x-2 text-natural-sage font-medium w-full">
              <Sliders size={15} className="text-natural-terracotta" />
              <span>
                {isMr 
                  ? `दर्शविलेली व्याप्ती: ${formatXAxisDate(startDate)} ते ${formatXAxisDate(endDate)}` 
                  : `Visual scope: ${formatXAxisDate(startDate)} to ${formatXAxisDate(endDate)}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Primary Charts Mode Tabs */}
      <div className="flex bg-natural-gray-bg p-1 border border-natural-border rounded-xl gap-1 mb-5">
        <button
          onClick={() => setChartTab('rainfall')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            chartTab === 'rainfall' 
              ? 'bg-white text-natural-forest border border-natural-border/30 shadow-sm' 
              : 'text-natural-sage hover:text-natural-forest'
          }`}
        >
          <CloudRain size={14} />
          <span>{ht.tabRainfall}</span>
        </button>

        <button
          onClick={() => setChartTab('rivers')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            chartTab === 'rivers' 
              ? 'bg-white text-natural-forest border border-natural-border/30 shadow-sm' 
              : 'text-natural-sage hover:text-natural-forest'
          }`}
        >
          <Waves size={14} />
          <span>{ht.tabRivers}</span>
        </button>

        <button
          onClick={() => setChartTab('roads')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            chartTab === 'roads' 
              ? 'bg-white text-natural-forest border border-natural-border/30 shadow-sm' 
              : 'text-natural-sage hover:text-natural-forest'
          }`}
        >
          <TrafficCone size={14} />
          <span>{ht.tabRoads}</span>
        </button>
      </div>

      {/* CHARTS CONTAINER AREA */}
      <div className="relative bg-natural-gray-bg border border-natural-border rounded-xl p-4 min-h-[340px] flex flex-col justify-center">
        
        {/* Rainfall Trends Active chart */}
        {chartTab === 'rainfall' && (
          filteredRainfall.length === 0 ? (
            <div className="text-center italic text-natural-sage py-16">{ht.chartNoData}</div>
          ) : (
            <div className="w-full">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-extrabold bg-[#FFE8D6] text-natural-terracotta px-2.5 py-1 rounded inline-block">
                  {ht.talukaLabel}: {isMr ? (talukas.find(t => t.id === selectedTaluka)?.nameMr || selectedTaluka) : (talukas.find(t => t.id === selectedTaluka)?.name || selectedTaluka)}
                </span>
                <span className="text-[10px] text-natural-sage font-bold font-mono">
                  {isMr ? 'युनिट: मि.मी. (Rain Millimeters)' : 'Unit: mm (Millimeters)'}
                </span>
              </div>
              <div className="h-64 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={filteredRainfall} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRain" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2D3A30" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#2D3A30" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2DFD9" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={formatXAxisDate} 
                      tick={{ fill: '#7C8E7F', fontSize: 11, fontWeight: 'bold' }} 
                    />
                    <YAxis tick={{ fill: '#7C8E7F', fontSize: 11, fontWeight: 'bold' }} />
                    <Tooltip 
                      labelFormatter={(label) => `${ht.chartTooltipDate}: ${formatXAxisDate(label as string)}`}
                      contentStyle={{ backgroundColor: '#2D3A30', color: '#FFF3E0', borderRadius: '10px', fontSize: '12px' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey={selectedTaluka} 
                      name={isMr ? '२४ तासांतील पर्जन्यमान' : '24h Rainfall'} 
                      stroke="#2D3A30" 
                      strokeWidth={3} 
                      fillOpacity={1} 
                      fill="url(#colorRain)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )
        )}

        {/* River Water Level Multi-Line trend chart */}
        {chartTab === 'rivers' && (
          filteredRivers.length === 0 ? (
            <div className="text-center italic text-natural-sage py-16">{ht.chartNoData}</div>
          ) : (
            <div>
              <div className="flex flex-wrap gap-2.5 items-center justify-between mb-4">
                <div className="flex flex-wrap gap-3 text-[10px] sm:text-xs">
                  <span className="flex items-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-natural-forest mr-1.5 inline-block" />
                    {ht.panchganga} (Warn: 39F, Danger: 43F)
                  </span>
                  <span className="flex items-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-natural-terracotta mr-1.5 inline-block" />
                    {ht.warna} (Warn: 31F, Danger: 34F)
                  </span>
                  <span className="flex items-center font-bold">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E2B755] mr-1.5 inline-block" />
                    {ht.dudhganga} (Warn: 26F, Danger: 29F)
                  </span>
                </div>
                <span className="text-[10px] text-natural-sage font-bold font-mono">
                  {isMr ? 'युनिट: फूट (Feet)' : 'Unit: Feet (Gauge Depth)'}
                </span>
              </div>
              <div className="h-64 sm:h-72 w-full font-sans">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={filteredRivers} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2DFD9" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={formatXAxisDate} 
                      tick={{ fill: '#7C8E7F', fontSize: 11, fontWeight: 'bold' }} 
                    />
                    <YAxis tick={{ fill: '#7C8E7F', fontSize: 11, fontWeight: 'bold' }} domain={[10, 48]} />
                    <Tooltip 
                      labelFormatter={(label) => `${ht.chartTooltipDate}: ${formatXAxisDate(label as string)}`}
                      contentStyle={{ backgroundColor: '#2D3A30', color: '#FFF3E0', borderRadius: '10px', fontSize: '12px' }}
                    />
                    <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                    <Line 
                      type="monotone" 
                      dataKey="panchganga" 
                      name={ht.panchganga} 
                      stroke="#2D3A30" 
                      strokeWidth={3} 
                      activeDot={{ r: 8 }} 
                      dot={{ r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="warna" 
                      name={ht.warna} 
                      stroke="#D48C45" 
                      strokeWidth={2.5} 
                      dot={{ r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="dudhganga" 
                      name={ht.dudhganga} 
                      stroke="#E2B755" 
                      strokeWidth={2} 
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )
        )}

        {/* Road condition stacked bar chart */}
        {chartTab === 'roads' && (
          filteredRoads.length === 0 ? (
            <div className="text-center italic text-natural-sage py-16">{ht.chartNoData}</div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-natural-sage">
                  {isMr ? 'रस्ते वाहतूक अहवाल विभाग आलेख' : 'Route Blockages Over Selected Timeline'}
                </span>
                <span className="text-[10px] text-natural-sage font-bold font-mono">
                  {isMr ? 'एकूण महामार्ग / घाट मार्ग' : 'Four Monitored Inter-State Highways'}
                </span>
              </div>
              <div className="h-64 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredRoads} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2DFD9" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={formatXAxisDate} 
                      tick={{ fill: '#7C8E7F', fontSize: 11, fontWeight: 'bold' }} 
                    />
                    <YAxis tick={{ fill: '#7C8E7F', fontSize: 11, fontWeight: 'bold' }} allowDecimals={false} domain={[0, 4]} />
                    <Tooltip 
                      labelFormatter={(label) => `${ht.chartTooltipDate}: ${formatXAxisDate(label as string)}`}
                      contentStyle={{ backgroundColor: '#2D3A30', color: '#FFF3E0', borderRadius: '10px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                    <Bar dataKey="open" name={isMr ? 'सुरू (Open)' : 'Open'} stackId="a" fill="#7C8E7F" />
                    <Bar dataKey="restricted" name={isMr ? 'मर्यादित (Restricted)' : 'Restricted'} stackId="a" fill="#D48C45" />
                    <Bar dataKey="closed" name={isMr ? 'बंद मार्ग (Submerged)' : 'Submerged'} stackId="a" fill="#C86A5E" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )
        )}

      </div>

    </div>
  );
};
