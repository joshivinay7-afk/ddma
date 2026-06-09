import { FC, useState, useMemo } from 'react';
import { Map, MapPin, CloudRain, Waves, Phone, ChevronRight, Info, AlertTriangle, HelpCircle } from 'lucide-react';
import { TalukaRainfall, RiverLevel, EmergencyContact, Language } from '../types.ts';

interface DisasterMapProps {
  lang: Language;
  rainfall: TalukaRainfall[];
  riverLevels: RiverLevel[];
  contacts: EmergencyContact[];
}

interface MapSelection {
  type: 'taluka' | 'river' | 'contact' | 'region';
  id: string;
  name: string;
  nameMr: string;
  details: string;
  detailsMr: string;
  metrics?: { label: string; labelMr: string; value: string }[];
  alertStatus?: 'normal' | 'warning' | 'danger' | 'extreme';
}

export const DisasterMap: FC<DisasterMapProps> = ({ lang, rainfall, riverLevels, contacts }) => {
  const isMr = lang === 'mr';

  // Active Map Selection State
  const [selection, setSelection] = useState<MapSelection>({
    type: 'region',
    id: 'kolhapur-overall',
    name: 'Kolhapur District HQ',
    nameMr: 'कोल्हापूर जिल्हा मुख्यालय',
    details: 'Central coordination for flood monitoring and disaster mitigation. Click on any taluka, river weir, or emergency station pin on the map to show real-time localized details.',
    detailsMr: 'पूर नियंत्रण आणि आपत्ती निवारणासाठी मुख्य नियंत्रण केंद्र. स्थानिक तालुकानिहाय माहिती, नदी पातळी किंवा आपत्कालीन मदत केंद्र मिळवण्यासाठी नकाशावरील भागांवर किंवा चिन्हांवर क्लिक करा.',
    metrics: [
      { label: 'Active Monitored Talukas', labelMr: 'एकूण तालुके देखरेखीखाली', value: '12' },
      { label: 'Primary Flood Rivers', labelMr: 'प्रमुख पूरप्रवण नद्या', value: '3' },
      { label: 'EOC Status', labelMr: 'नियंत्रण कक्ष केंद्र', value: '24x7 Active' }
    ],
    alertStatus: 'warning'
  });

  // Localized Map translations
  const mapTrans = {
    en: {
      title: 'Interactive Spatial Disaster Map',
      sub: 'Visualizing flood zones, real-time rainfall alerts, and regional rescue coordinates',
      helperText: 'Click on talukas, river channels, or rescue pins for details.',
      detailHeader: 'Localized Monitoring Feed',
      floodProneBadge: 'High Flood Risk Zone',
      normalRain: 'Normal Weather',
      warnRain: 'Heavy Rain - Monitor',
      extremeRain: 'Severe Weather Red Alert',
      unselectedTaluka: 'Unselected',
      riverWarn: 'River Level Alert: Critical',
      metricsHeader: 'Telemetry Readings',
      btnHelpline: 'Tap to Contact Station',
      legendRain: 'Rainfall Alert Levels:',
      legendIndicators: 'Active Map Elements:',
      legendWeir: 'River Weir (Pulsing Checkpoint)',
      legendRescue: 'Emergency Command Station',
      legendFloodPlain: 'Flood Basin Flow Area'
    },
    mr: {
      title: 'त्रिमितीय डिजिटल आपत्ती नकाशा',
      sub: 'पूरप्रवण क्षेत्र, तालुकानिहाय पर्जन्यमान तीव्रता आणि आपत्कालीन बचाव केंद्रांचे थेट स्थान नकाशाकरण',
      helperText: 'सविस्तर माहिती मिळवण्यासाठी नकाशामधील तालुका, नदी मार्ग किंवा चिन्हांवर क्लिक करा.',
      detailHeader: 'स्थानिक सद्यस्थिती अहवाल',
      floodProneBadge: 'अति पूरप्रवण क्षेत्र',
      normalRain: 'साधारण हवामान',
      warnRain: 'मुसळधार पाऊस - दक्षता बाळगा',
      extremeRain: 'अत्यंत गंभीर पर्जन्यमान लाल इशारा',
      unselectedTaluka: 'निवडलेले नाही',
      riverWarn: 'नदी जलपातळी इशारा: गंभीर',
      metricsHeader: 'स्थानिक मोजमाप नोंद',
      btnHelpline: 'मदत कक्षाशी थेट संपर्क साधा',
      legendRain: 'पावसाची तीव्रता रंग:',
      legendIndicators: 'नकाशावरील चिन्हे सूची:',
      legendWeir: 'नदी बंधारा (थेट मोजमाप केंद्र)',
      legendRescue: 'आपत्कालीन नियंत्रण केंद्र',
      legendFloodPlain: 'अति पूरप्रवण नदी खोरे'
    }
  };

  const mt = mapTrans[lang];

  // Helper mapping taluka IDs to coordinates on our 650x500 canvas
  const talukaCoordinates: Record<string, { cx: number; cy: number; width: number; height: number; d: string }> = {
    shahuwadi: {
      cx: 170, cy: 110, width: 90, height: 75,
      d: "M 110 70 L 220 70 L 205 140 L 125 130 Z"
    },
    panhala: {
      cx: 275, cy: 135, width: 80, height: 60,
      d: "M 220 70 L 315 100 L 295 165 L 205 140 Z"
    },
    hatkanangle: {
      cx: 410, cy: 115, width: 90, height: 65,
      d: "M 315 100 L 440 85 L 435 155 L 295 165 Z"
    },
    shirol: {
      cx: 520, cy: 120, width: 85, height: 70,
      d: "M 440 85 L 565 100 L 535 170 L 435 155 Z" // Extreme flood prone confluence
    },
    gaganbawda: {
      cx: 115, cy: 215, width: 80, height: 70,
      d: "M 80 160 L 175 170 L 165 255 L 85 240 Z" // Western pass highest rainfall
    },
    karveer: {
      cx: 270, cy: 220, width: 100, height: 75,
      d: "M 205 140 L 295 165 L 340 245 L 210 240 Z"
    },
    kagal: {
      cx: 420, cy: 225, width: 80, height: 65,
      d: "M 340 245 L 450 195 L 440 260 L 335 270 Z"
    },
    radhanagari: {
      cx: 190, cy: 320, width: 95, height: 80,
      d: "M 165 255 L 245 260 L 255 350 L 135 340 Z"
    },
    bhudargad: {
      cx: 295, cy: 325, width: 90, height: 75,
      d: "M 245 260 L 335 270 L 340 355 L 255 350 Z"
    },
    gadhinglaj: {
      cx: 415, cy: 335, width: 85, height: 75,
      d: "M 335 270 L 440 260 L 415 375 L 340 355 Z"
    },
    ajara: {
      cx: 260, cy: 420, width: 90, height: 70,
      d: "M 255 350 L 340 355 L 310 455 L 210 440 Z"
    },
    chandgad: {
      cx: 145, cy: 425, width: 95, height: 75,
      d: "M 135 340 L 210 440 L 110 455 L 80 375 Z"
    }
  };

  // Check the real-time state rainfall intensity to colors
  const getTalukaColor = (talukaId: string, isActive: boolean) => {
    const data = rainfall.find(r => r.id === talukaId);
    if (!data) return 'fill-[#E8F3EF] stroke-[#7C8E7F]';

    // Highlight active selection
    const isSelected = selection.type === 'taluka' && selection.id === talukaId;

    let baseClass = '';
    if (data.rainfall24h >= 150) {
      // Extreme rainfall (Red alert)
      baseClass = isSelected ? 'fill-[#FFF0F0] stroke-natural-crimson stroke-[3.5]' : 'fill-[#FEE2E2] stroke-natural-crimson/60 hover:fill-[#FECACA]';
    } else if (data.rainfall24h >= 80) {
      // Very heavy rain (Orange alert)
      baseClass = isSelected ? 'fill-[#FFF5EC] stroke-natural-terracotta stroke-[3.5]' : 'fill-[#FFEDD5] stroke-natural-terracotta/60 hover:fill-[#FED7AA]';
    } else if (data.rainfall24h >= 50) {
      // Heavy rain (Yellow alert)
      baseClass = isSelected ? 'fill-[#FFFDF0] stroke-[#D69F2C] stroke-[3.5]' : 'fill-[#FEF9C3] stroke-[#D69F2C]/60 hover:fill-[#FEF08A]';
    } else {
      // Normal/Low rain (Greenish)
      baseClass = isSelected ? 'fill-[#EDF4F0] stroke-natural-forest stroke-[3.5]' : 'fill-[#EBF4F0] stroke-natural-forest/35 hover:fill-[#D1E5DB]';
    }

    return baseClass;
  };

  // Interactive handler on clicking a Taluka region
  const handleTalukaClick = (talukaId: string) => {
    const data = rainfall.find(r => r.id === talukaId);
    if (!data) return;

    let localDetails = '';
    let localDetailsMr = '';
    let status: 'normal' | 'warning' | 'danger' | 'extreme' = 'normal';

    if (data.rainfall24h >= 150) {
      localDetails = 'Extremely severe cloudburst rainfall recorded! Major rivers are receiving heavy runoff. Residents near low-lying river areas must relocate to high-ground safety shelters immediately.';
      localDetailsMr = 'अत्यंत तीव्र ढगफुटीसदृश पावसाची नोंद! नद्यांच्या पाणी पातळीत झपाट्याने वाढ होत आहे. सखल किंवा नदीकाठच्या रहिवाशांनी तातडीने प्रशासकीय सुरक्षित केंद्रांमध्ये स्थलांतरित व्हावे.';
      status = 'extreme';
    } else if (data.rainfall24h >= 80) {
      localDetails = 'Heavy intensive rainfall. Small local bridges, causeways, and streams crossing roads may be submerged. Avoid night-time driving and monitor local alerts.';
      localDetailsMr = 'मुसळधार पाऊस सुरू आहे. छोटे पूल आणि ओढे ओसंडून वाहत असल्याने रस्ते जलमय होण्याची दाट शक्यता. रात्रीचा प्रवास टाळा आणि स्थानिक सूचनांचे पालन करा.';
      status = 'danger';
    } else if (data.rainfall24h >= 50) {
      localDetails = 'Moderate to heavy steady rains. Local municipal channels are being inspected. Safe flow rates reported so far but cautious navigation advised.';
      localDetailsMr = 'मध्यम ते संततधार पाऊस सुरू आहे. स्थानिक ओढे व पाणी निचरा केंद्रांवर गस्त सुरू आहे. सद्य वाहतूक रस्ते सुरळीत आहेत तरीही प्रवासादरम्यान दक्षता बाळगावी.';
      status = 'warning';
    } else {
      localDetails = 'Quiet seasonal rainfall. All agricultural irrigation flow is within normal parameters. No major road blockages or flooding risks detected.';
      localDetailsMr = 'साधारण मोसमी पाऊस सुरू आहे. सर्व शेत प्रवाह व नदी नाले सुरक्षित वाहते आहेत. सद्यस्थितीत कोणताही पूर धोका किंवा रस्ते वाहतूक अडथळे आढळलेले नाहीत.';
      status = 'normal';
    }

    // High flood-prone list annotation
    const isFloodProne = ['shirol', 'hatkanangle', 'karveer', 'gaganbawda'].includes(talukaId);
    if (isFloodProne) {
      localDetails += ' (Note: This is an officially designated high-risk flood channel basin near river corridors)';
      localDetailsMr += ' (टीप: नदी प्रवाहाजवळील हा भाग अधिकृत पूरप्रवण क्षेत्र म्हणून घोषित आहे)';
    }

    setSelection({
      type: 'taluka',
      id: talukaId,
      name: `${data.name} Taluka`,
      nameMr: `${data.nameMr} तालुका`,
      details: localDetails,
      detailsMr: localDetailsMr,
      metrics: [
        { label: 'Logged Rain (24h)', labelMr: '२४ तासांतील पाऊस', value: `${data.rainfall24h} mm` },
        { label: 'Risk Categorization', labelMr: 'हवामान तीव्रता वर्गवारी', value: isMr ? (data.alertLevel === 'very_heavy' ? 'अति मुसळधार' : data.alertLevel === 'heavy' ? 'मुसळधार' : 'साधारण पाऊस') : data.alertLevel.replace('_', ' ').toUpperCase() },
        { label: 'Flood-Plain Vulnerability', labelMr: 'पूरप्रवण संवेदनशीलता', value: isFloodProne ? (isMr ? 'उच्च पातळी' : 'CRITICAL') : (isMr ? 'साधारण' : 'MODERATE') }
      ],
      alertStatus: status
    });
  };

  // Interactive handler on clicking a River Weir marker
  const handleWeirClick = (riverId: string) => {
    const data = riverLevels.find(r => r.id === riverId);
    if (!data) return;

    const diff = data.currentLevel - data.warningLevel;
    let desc = '';
    let descMr = '';
    let status: 'normal' | 'warning' | 'danger' | 'extreme' = 'normal';

    if (data.currentLevel >= data.dangerLevel) {
      desc = `CRITICAL FLOOD ALERT: Discharge rate increased dramatically to keep dam reservoirs safe. Low weir gates are fully submerged. All adjacent road transport across this weir is suspended. Emergency Rescue boats are on active standby.`;
      descMr = `गंभीर पूर इशारा: धरण साठा नियंत्रित ठेवण्यासाठी अत्यंत विसर्ग वाढविण्यात आला आहे. बंधारा पूर्णपणे पाण्याखाली गेला आहे. या बंधाऱ्यावरून होणारी वाहतूक पूर्णपणे बंद करण्यात आली असून बचाव नौका तैनात आहेत.`;
      status = 'extreme';
    } else if (data.currentLevel >= data.warningLevel) {
      desc = `WARNING STATUS: River crossed warning depth limit. High flow currents. Riverbank villages have been issued evacuation warnings and emergency cells are deployed for immediate evacuation.`;
      descMr = `इशारा पातळी ओलांडली: नदीचे पाणी इशारा पातळीच्या वर वाहत आहे. पाण्याचा प्रवाह वेगवान आहे. नदीकाठच्या गावांना प्रशासनातर्फे तात्काळ सुरक्षित ठिकाणी जाण्याचे इशारे दिले जात आहेत.`;
      status = 'danger';
    } else {
      desc = `SAFE CHANNELS: Water is flowing steadily within warning borders. Discharge rate fluctuates normally corresponding to upstream catchment rains. Safe for regular surveillance.`;
      descMr = `सुरक्षित प्रवाह: पाण्याचा प्रवाह इशारा मर्यादेच्या आत सुरक्षित वाहात आहे. डोंगराळ भागातून येणाऱ्या पाण्याचा विसर्ग नियंत्रित वेगाने सुरू असून धोक्याची परिस्थिती नाही.`;
      status = 'normal';
    }

    setSelection({
      type: 'river',
      id: riverId,
      name: `${data.name} River (${data.location})`,
      nameMr: `${data.nameMr} नदी (${data.locationMr})`,
      details: desc,
      detailsMr: descMr,
      metrics: [
        { label: 'Current Level', labelMr: 'सध्याची पाणी पातळी', value: `${data.currentLevel} Feet` },
        { label: 'Danger Trigger Level', labelMr: 'धोका पातळी मर्यादा', value: `${data.dangerLevel} Feet` },
        { label: 'Discharge Flow Rate', labelMr: 'धरण नियंत्रण विसर्ग', value: `${data.dischargeRate.toLocaleString()} Cusecs` }
      ],
      alertStatus: status
    });
  };

  // Interactive handler on clicking Helpline Post markers
  const handleContactClick = (contactId: string) => {
    const data = contacts.find(c => c.id === contactId);
    if (!data) return;

    setSelection({
      type: 'contact',
      id: contactId,
      name: data.title,
      nameMr: data.titleMr,
      details: `Active Emergency Operation Command (EOC) center dispatched here. Under joint authority control, operating search, rescue coordinates and communication linkages around ${data.area}. Dial directly for rapid action assistance.`,
      detailsMr: `थेट नियंत्रण कक्ष आणि आपत्ती निवारण मदत केंद्र येथे चोवीस तास उपलब्ध. पूर सुटका आणि संपर्क व्यवस्था नियंत्रणासाठी जिल्हाधिकारी कार्यालय व पोलीस समन्वय पथक ${data.areaMr} भागात कार्यरत. मदतीसाठी थेट कॉल करा.`,
      metrics: [
        { label: 'Direct Helpline Number', labelMr: 'थेट संपर्क दूरध्वनी', value: data.number },
        { label: 'Operational Sector', labelMr: 'कार्यरत विभाग क्षेत्र', value: isMr ? data.areaMr : data.area },
        { label: 'Availability Duty', labelMr: 'उपलब्धता कार्यकाळ', value: '24 Hours / 7 Days Active' }
      ],
      alertStatus: 'normal'
    });
  };

  return (
    <div id="disaster-interactive-map" className="bg-white rounded-xl border border-natural-border p-5 md:p-6 text-natural-forest shadow-sm">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-natural-border gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-natural-light-sage text-natural-forest rounded-xl">
            <Map size={22} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-natural-forest font-sans">
              {mt.title}
            </h2>
            <p className="text-xs text-natural-sage mt-0.5 font-medium">
              {mt.sub}
            </p>
          </div>
        </div>
        <div className="text-[11px] bg-natural-sand text-natural-forest border border-natural-border/60 px-3 py-1 text-center rounded-lg font-bold">
          {mt.helperText}
        </div>
      </div>

      {/* DUAL COLS LAYOUT (Responsive Split Map + Info Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        
        {/* MAP PANEL (SVG) - Takes 7 Cols */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-natural-gray-bg/40 border border-natural-border rounded-2xl p-3 md:p-4 relative">
          
          {/* Legend indicators */}
          <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur-sm px-3 py-2.5 rounded-xl border border-natural-border/60 shadow-sm text-[10px] space-y-1.5 pointer-events-none">
            <div className="font-bold text-natural-forest border-b border-natural-border/30 pb-1 mb-1">{mt.legendRain}</div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded className bg-[#EBF4F0] border border-natural-forest/20" />
              <span>{mt.normalRain}</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded bg-[#FEF9C3] border border-[#D69F2C]/30" />
              <span>{mt.warnRain}</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded bg-[#FEE2E2] border border-natural-crimson/30" />
              <span className="font-bold text-natural-crimson shrink-0">{mt.extremeRain}</span>
            </div>
          </div>

          <div className="absolute bottom-4 right-4 z-10 bg-white/95 backdrop-blur-sm px-3 py-2.5 rounded-xl border border-natural-border/60 shadow-sm text-[10px] space-y-1.5 pointer-events-none">
            <div className="font-bold text-natural-forest border-b border-natural-border/30 pb-1 mb-1">{mt.legendIndicators}</div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-natural-terracotta inline-block animate-ping scale-50" />
              <span>{mt.legendWeir}</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <MapPin size={11} className="text-natural-forest fill-natural-terracotta" />
              <span>{mt.legendRescue}</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-5 h-1 border-b-2 border-dashed border-red-500 inline-block" />
              <span>{mt.legendFloodPlain}</span>
            </div>
          </div>

          {/* Map Vector Stage */}
          <div className="w-full h-auto overflow-hidden flex items-center justify-center p-2">
            <svg 
              id="kolhapur-district-vector"
              viewBox="0 0 650 500" 
              className="w-full max-h-[460px] cursor-pointer drop-shadow font-sans select-none"
            >
              
              {/* WARNA RIVER LINE (North boundary) */}
              <g id="warna-river-channel">
                <path 
                  d="M 125 65 Q 220 85 275 110 T 435 155 T 560 115"
                  fill="none"
                  stroke="#2E6CA4"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="opacity-70"
                />
                <path 
                  d="M 125 65 Q 220 85 275 110 T 435 155 T 560 115"
                  fill="none"
                  stroke="#1F3D5C"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="4,6"
                  className="animate-spin"
                  style={{ animationDuration: '30s' }}
                />
              </g>

              {/* PANCHGANGA RIVER LINE (Central flow) */}
              <g id="panchganga-river-channel">
                <path 
                  d="M 165 255 Q 185 200 245 200 T 295 165 T 390 140 T 535 170"
                  fill="none"
                  stroke="#3A89C9"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className="opacity-75"
                />
                <path 
                  d="M 165 255 Q 185 200 245 200 T 295 165 T 390 140 T 535 170"
                  fill="none"
                  stroke="#1A4F7F"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="5,8"
                  className="animate-pulse"
                />
              </g>

              {/* DUDHGANGA RIVER LINE (South flow) */}
              <g id="dudhganga-river-channel">
                <path 
                  d="M 135 340 Q 255 350 335 270 T 440 260 T 535 280"
                  fill="none"
                  stroke="#479BE3"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="opacity-65"
                />
              </g>

              {/* FLOOD BASIN HAZARD BOUNDARY SHIRO - CONFLUENCE (Red dashed flood-plain area) */}
              <ellipse 
                cx="510" cy="135" rx="55" ry="40" 
                fill="none" 
                stroke="#C86A5E" 
                strokeWidth="2.5" 
                strokeDasharray="4,4"
                className="animate-pulse" 
              />
              <text x="495" y="95" fill="#C86A5E" className="text-[10px] font-black" pointerEvents="none">
                {isMr ? 'पूर सखल क्षेत्र' : 'CONFLUENCE FLOOD basin'}
              </text>

              {/* TALUKA PATHS/POLYGONS */}
              {Object.entries(talukaCoordinates).map(([id, meta]) => {
                const isSelected = selection.type === 'taluka' && selection.id === id;
                return (
                  <g key={id} onClick={() => handleTalukaClick(id)} className="transition duration-150">
                    <path 
                      id={`taluka-${id}`}
                      d={meta.d}
                      className={`transition duration-150 ${getTalukaColor(id, isSelected)}`}
                    />
                    
                    {/* Shadow or highlight overlay on selection */}
                    {isSelected && (
                      <path 
                        d={meta.d}
                        fill="none"
                        stroke="#C48C45"
                        strokeWidth="3.5"
                        className="animate-pulse"
                        pointerEvents="none"
                      />
                    )}

                    {/* Taluka Text Labels */}
                    <text 
                      x={meta.cx} 
                      y={meta.cy} 
                      textAnchor="middle" 
                      fill="#2D3A30" 
                      className={`text-[9.5px] font-extrabold pointer-events-none select-none tracking-tight ${
                        isSelected ? 'fill-natural-crimson scale-105 font-black text-xs' : ''
                      }`}
                    >
                      {isMr ? (rainfall.find(r => r.id === id)?.nameMr || id) : (rainfall.find(r => r.id === id)?.name || id)}
                    </text>
                  </g>
                );
              })}

              {/* ACTIVELY PULSING WEIR GAGE MARKERS */}
              {/* Rajaram Weir (Panchganga) */}
              <g onClick={(e) => { e.stopPropagation(); handleWeirClick('panchganga'); }} className="group">
                <circle cx="280" cy="180" r="14" fill="#C86A5E" className="animate-ping opacity-40" />
                <circle cx="280" cy="180" r="8" fill="#D48C45" stroke="#FFFFFF" strokeWidth="1.5" className="cursor-pointer hover:scale-125 transition" />
                <text x="250" y="200" fill="#2D3A30" className="text-[9px] font-mono font-bold bg-white" pointerEvents="none">Rajaram Weir</text>
              </g>

              {/* Shigaon Weir (Warna) */}
              <g onClick={(e) => { e.stopPropagation(); handleWeirClick('warna'); }} className="group">
                <circle cx="360" cy="130" r="12" fill="#D48C45" className="animate-ping opacity-30" />
                <circle cx="360" cy="130" r="7.5" fill="#D48C45" stroke="#FFFFFF" strokeWidth="1.5" className="cursor-pointer hover:scale-125 transition" />
                <text x="335" y="148" fill="#2D3A30" className="text-[9px] font-mono font-bold group" pointerEvents="none">Shigaon Weir</text>
              </g>

              {/* Sidhargadh Weir (Dudhganga) */}
              <g onClick={(e) => { e.stopPropagation(); handleWeirClick('dudhganga'); }} className="group">
                <circle cx="270" cy="310" r="11" fill="#7C8E7F" className="animate-ping opacity-25" />
                <circle cx="270" cy="310" r="7" fill="#7C8E7F" stroke="#FFFFFF" strokeWidth="1.5" className="cursor-pointer hover:scale-125 transition" />
                <text x="240" y="328" fill="#2D3A30" className="text-[9px] font-mono font-bold" pointerEvents="none">Sidhargadh Weir</text>
              </g>

              {/* EMERGENCY CONTACT/RESCUE PIN LOCATIONS */}
              {/* c1: District HQ Office */}
              <g onClick={(e) => { e.stopPropagation(); handleContactClick('c1'); }} className="cursor-pointer">
                <g className="hover:scale-110 transition duration-100">
                  <path d="M 290 205 C 285 205 282 210 290 220 C 298 210 295 205 290 205 Z" fill="#2D3A30" stroke="#FFF3E0" strokeWidth="0.8" />
                  <circle cx="290" cy="210" r="1.5" fill="#FFFFFF" />
                </g>
              </g>

              {/* c4: Panchganga Flood Control Desk (Irrigation HQ) */}
              <g onClick={(e) => { e.stopPropagation(); handleContactClick('c4'); }} className="cursor-pointer">
                <g className="hover:scale-110 transition duration-100">
                  <path d="M 330 155 C 325 155 322 160 330 170 C 338 160 335 155 330 155 Z" fill="#2D3A30" stroke="#FFF3E0" strokeWidth="0.8" />
                  <circle cx="330" cy="160" r="1.5" fill="#FFFFFF" />
                </g>
              </g>

              {/* c6: Fire Control Station */}
              <g onClick={(e) => { e.stopPropagation(); handleContactClick('c6'); }} className="cursor-pointer">
                <g className="hover:scale-110 transition duration-100">
                  <path d="M 300 235 C 295 235 292 240 300 250 C 308 240 305 235 300 235 Z" fill="#2D3A30" stroke="#FFF3E0" strokeWidth="0.8" />
                  <circle cx="300" cy="240" r="1.5" fill="#FFFFFF" />
                </g>
              </g>

            </svg>
          </div>

        </div>

        {/* SIDE DETAIL PANEL - Takes 5 Cols */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          
          <div className="bg-natural-sand border border-natural-border rounded-2xl p-5 h-full flex flex-col justify-between">
            
            <div>
              {/* Header Badge */}
              <div className="flex items-center justify-between border-b border-natural-border/60 pb-3">
                <h3 className="text-xs font-black text-natural-forest uppercase tracking-widest flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-natural-terracotta inline-block" />
                  <span>{mt.detailHeader}</span>
                </h3>
                
                {selection.alertStatus && (
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                    selection.alertStatus === 'extreme' ? 'bg-natural-peach text-natural-crimson border-natural-terracotta' :
                    selection.alertStatus === 'danger' ? 'bg-[#FFF3E0] text-natural-terracotta border-natural-terracotta/40' :
                    selection.alertStatus === 'warning' ? 'bg-[#FEF9C3] text-[#D69F2C] border-[#D69F2C]/30' :
                    'bg-[#EBF4F0] text-natural-forest border-natural-forest/20'
                  }`}>
                    {selection.alertStatus === 'extreme' ? (isMr ? 'थेट रेड अलर्ट' : 'EXTREME RED ALERT') :
                     selection.alertStatus === 'danger' ? (isMr ? 'धोकादायक स्तर' : 'CRITICAL WARNING') :
                     selection.alertStatus === 'warning' ? (isMr ? 'दक्षता इशारा' : 'STANDBY MONITOR') :
                     (isMr ? 'सुरक्षित स्तर' : 'SAFE PARAMETERS')}
                  </span>
                )}
              </div>

              {/* Selected Node Title */}
              <div className="mt-4">
                <h4 className="text-base font-black text-natural-forest flex items-center space-x-2">
                  {selection.type === 'taluka' && <CloudRain size={18} className="text-natural-forest" />}
                  {selection.type === 'river' && <Waves size={18} className="text-natural-terracotta" />}
                  {selection.type === 'contact' && <MapPin size={18} className="text-[#2D3A30]" />}
                  {selection.type === 'region' && <Info size={18} className="text-natural-sage" />}
                  <span>{isMr ? selection.nameMr : selection.name}</span>
                </h4>

                <p className="text-xs text-[#2D3A30] font-medium leading-relaxed mt-3 bg-white p-3.5 rounded-xl border border-natural-border/30 shadow-inner">
                  {isMr ? selection.detailsMr : selection.details}
                </p>
              </div>

              {/* Dynamic Localized Metrics */}
              {selection.metrics && selection.metrics.length > 0 && (
                <div className="mt-5 space-y-2.5">
                  <h5 className="text-[10px] font-black text-natural-sage uppercase tracking-wider">{mt.metricsHeader}</h5>
                  <div className="grid grid-cols-1 gap-2">
                    {selection.metrics.map((metric, i) => (
                      <div key={i} className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-natural-border/50 text-xs font-semibold">
                        <span className="text-[#3D4C41]">{isMr ? metric.labelMr : metric.label}</span>
                        <span className="font-bold text-natural-forest bg-[#EBF4F0] px-2 py-0.5 rounded border border-[#7C8E7F]/20 text-[11px] font-mono">
                          {metric.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Helpline quick dial link for support channels */}
            {selection.type === 'contact' && (
              <div className="mt-5 pt-4 border-t border-natural-border/40">
                <a
                  href={`tel:${selection.metrics?.[0]?.value || ''}`}
                  className="w-full flex items-center justify-center space-x-2 bg-natural-forest hover:bg-[#1E2922] text-white px-4 py-3 rounded-xl text-xs font-bold shadow-md transition-all active:scale-[0.98]"
                >
                  <Phone size={14} className="animate-pulse" />
                  <span>{mt.btnHelpline} ({selection.metrics?.[0]?.value})</span>
                  <ChevronRight size={13} />
                </a>
              </div>
            )}

            {/* Quick alert advice when safety is warnings */}
            {selection.alertStatus && selection.alertStatus !== 'normal' && (
              <div className="mt-5 p-3.5 bg-natural-peach border border-natural-terracotta text-natural-crimson rounded-xl text-[11px] leading-relaxed flex items-start space-x-2">
                <AlertTriangle size={15} className="shrink-0 animate-bounce mt-0.5" />
                <div>
                  <span className="font-black block uppercase mb-0.5">
                    {isMr ? 'महत्त्वाची प्रशासकीय सूचना' : 'COMMAND AUTHORITY DIRECTIVE'}
                  </span>
                  <span>
                    {isMr 
                      ? 'या क्षेत्रातील नद्यांचे पाणी ओसरेपर्यंत आणि पुलांवरील पाणी पातळी पूर्ण संपेपर्यंत रस्ता प्रवास टाळावा. आपत्ती नियंत्रण संपर्क चोवीस तास सक्रीय आहे.'
                      : 'Keep disaster supply kits prepared. Avoid waterlogging crossings. Follow instruction broadcasts on our live bulletins feed here.'}
                  </span>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
