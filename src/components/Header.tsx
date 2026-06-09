import { FC, useEffect, useState } from 'react';
import { ShieldAlert, Globe, Radio, PhoneCall, LogOut, User, Map, BarChart4, LayoutDashboard } from 'lucide-react';
import { Language } from '../types.ts';
import { TRANSLATIONS } from '../data.ts';

interface HeaderProps {
  lang: Language;
  setLang: (lang: Language) => void;
  activeTab: 'dashboard' | 'map' | 'historical' | 'admin' | 'login';
  setActiveTab: (tab: 'dashboard' | 'map' | 'historical' | 'admin' | 'login') => void;
  onEmergencyScroll: () => void;
  user: { email: string; role: 'Administrator' | 'Public User' } | null;
  onLogout: () => void;
}

export const Header: FC<HeaderProps> = ({
  lang,
  setLang,
  activeTab,
  setActiveTab,
  onEmergencyScroll,
  user,
  onLogout
}) => {
  const [time, setTime] = useState<string>('');
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleString(lang === 'mr' ? 'mr-IN' : 'en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [lang]);

  return (
    <header className="bg-natural-forest text-white border-b-4 border-natural-terracotta shadow-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between py-4 gap-4">
          
          {/* Logo and Department Title */}
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white rounded-full shadow-lg text-natural-forest animate-pulse">
              <ShieldAlert size={26} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold tracking-wider bg-[#3D4C41] text-[#E8F3EF] px-2 py-0.5 rounded border border-[#7C8E7F]/30 uppercase">
                  {lang === 'mr' ? 'थेट नियंत्रण' : 'LIVE MONITORING'}
                </span>
                <span className="flex items-center text-[11px] text-natural-terracotta font-extrabold">
                  <Radio size={12} className="mr-1 animate-pulse" />
                  24x7 EOC
                </span>
              </div>
              <h1 className="text-lg md:text-2xl font-extrabold font-sans tracking-tight text-white mt-1">
                {t.title}
              </h1>
              <p className="text-[11px] text-[#A2B5A5] font-sans font-medium uppercase tracking-wider">
                {t.subtitle}
              </p>
            </div>
          </div>

          {/* Quick Stats & Controls */}
          <div className="flex flex-wrap items-center gap-2.5 xl:justify-end">
            
            {/* Clock */}
            <div className="bg-[#3D4C41] border border-[#7C8E7F]/40 px-3.5 py-1.5 rounded-lg text-white font-mono text-xs hidden lg:block">
              <span className="text-[#A2B5A5] mr-1.5">{t.lastUpdateLabel}</span>
              {time}
            </div>

            {/* Emergency Quick Jump */}
            <button
              onClick={onEmergencyScroll}
              className="flex items-center space-x-1.5 bg-natural-terracotta hover:bg-[#C97C33] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <PhoneCall size={14} />
              <span>{lang === 'mr' ? 'मदत क्रमांक' : 'Helpline'}</span>
            </button>

            {/* Language Selector */}
            <button
              onClick={() => setLang(lang === 'mr' ? 'en' : 'mr')}
              className="flex items-center space-x-1.5 bg-[#3D4C41] hover:bg-[#4E5E52] text-white border border-[#7C8E7F]/20 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
            >
              <Globe size={14} className="text-natural-terracotta" />
              <span>{lang === 'mr' ? 'English' : 'मराठी'}</span>
            </button>

            {/* Active User Credentials Profile bar - Only show to Administrator */}
            {user && user.role === 'Administrator' && (
              <div className="flex items-center space-x-2 bg-[#2D3A30] border border-[#7C8E7F]/30 rounded-lg px-2.5 py-1 text-xs">
                <div className="flex flex-col text-left mr-1.5 font-sans">
                  <span className="text-[10px] text-white/90 font-bold truncate max-w-[120px]">{user.email}</span>
                  <span className="text-[9px] font-black uppercase text-natural-terracotta">
                    {lang === 'mr' ? 'प्रशासक' : 'Administrator'}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-1 bg-white/10 hover:bg-natural-crimson/20 hover:text-natural-peach rounded text-white/80 transition cursor-pointer"
                  title={lang === 'mr' ? 'लॉग आउट' : 'Sign Out'}
                >
                  <LogOut size={13} />
                </button>
              </div>
            )}

            {/* Navigation System with separate tab-based page for Login or Admin Desk */}
            <div className="flex flex-wrap bg-[#1E2922] border border-[#3D4C41] rounded-lg p-0.5 mt-1 sm:mt-0">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-[#3D4C41] text-white border-b border-natural-terracotta/40 shadow-inner'
                    : 'text-[#A2B5A5] hover:text-white'
                }`}
              >
                <LayoutDashboard size={12} />
                <span>{t.menuDashboard}</span>
              </button>
              <button
                onClick={() => setActiveTab('map')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'map'
                    ? 'bg-[#3D4C41] text-white border-b border-natural-terracotta/40 shadow-inner'
                    : 'text-[#A2B5A5] hover:text-white'
                }`}
              >
                <Map size={12} />
                <span>{lang === 'mr' ? 'आपत्ती नकाशा' : 'Interactive Map'}</span>
              </button>
              <button
                onClick={() => setActiveTab('historical')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'historical'
                    ? 'bg-[#3D4C41] text-white border-b border-natural-terracotta/40 shadow-inner'
                    : 'text-[#A2B5A5] hover:text-white'
                }`}
              >
                <BarChart4 size={12} />
                <span>{lang === 'mr' ? 'ऐतिहासिक आलेख' : 'Historical Data'}</span>
              </button>
              
              {user && user.role === 'Administrator' ? (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    activeTab === 'admin'
                      ? 'bg-[#3D4C41] text-natural-terracotta border-b border-natural-terracotta/40 shadow-inner'
                      : 'text-[#A2B5A5] hover:text-white'
                  }`}
                >
                  <User size={12} />
                  <span>{t.menuAdminControl}</span>
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab('login')}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    activeTab === 'login'
                      ? 'bg-[#3D4C41] text-white border-b border-natural-terracotta/40 shadow-inner'
                      : 'text-[#A2B5A5] hover:text-white'
                  }`}
                >
                  <User size={12} />
                  <span>{lang === 'mr' ? 'प्रशासक लॉगिन' : 'Admin Login'}</span>
                </button>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
