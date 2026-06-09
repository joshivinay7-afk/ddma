import { FC, useState, useEffect } from 'react';
import { ShieldCheck, Radio, AlertTriangle, X, Play, BellRing, ChevronUp, Lock, Unlock, Key, LogIn } from 'lucide-react';
import { Header } from './components/Header.tsx';
import { RainfallWidget } from './components/RainfallWidget.tsx';
import { RiverWidget } from './components/RiverWidget.tsx';
import { RoadWidget } from './components/RoadWidget.tsx';
import { EmergencyContacts } from './components/EmergencyContacts.tsx';
import { AlertsPanel } from './components/AlertsPanel.tsx';
import { AdminDesk } from './components/AdminDesk.tsx';

// Interactive additions
import { DisasterMap } from './components/DisasterMap.tsx';
import { HistoricalWidget } from './components/HistoricalWidget.tsx';

import { TalukaRainfall, RiverLevel, RoadCondition, DisasterAlert, Language } from './types.ts';
import {
  DEFAULT_RAINFALL,
  DEFAULT_RIVER_LEVELS,
  DEFAULT_ROADS,
  DEFAULT_CONTACTS,
  DEFAULT_ALERTS,
  TRANSLATIONS
} from './data.ts';

interface UserSession {
  email: string;
  role: 'Administrator' | 'Public User';
}

export default function App() {
  // Configured default language stands as 'mr' (Marathi) as requested for accessibility
  const [lang, setLang] = useState<Language>('mr');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map' | 'historical' | 'admin'>('dashboard');

  // Authentication State (Role-Based Access)
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  // Dynamic States loaded and synchronized with Local Storage
  const [rainfall, setRainfallState] = useState<TalukaRainfall[]>([]);
  const [riverLevels, setRiverLevelsState] = useState<RiverLevel[]>([]);
  const [roadConditions, setRoadConditionsState] = useState<RoadCondition[]>([]);
  const [alerts, setAlertState] = useState<DisasterAlert[]>([]);

  // Toast Alerts States
  const [toast, setToast] = useState<{ title: string; message: string; severity: string } | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const t = TRANSLATIONS[lang];

  // Load from local storage
  useEffect(() => {
    try {
      const storedRain = localStorage.getItem('kolhapur_rain');
      const storedRivers = localStorage.getItem('kolhapur_rivers');
      const storedRoads = localStorage.getItem('kolhapur_roads');
      const storedAlerts = localStorage.getItem('kolhapur_alerts');
      const storedLang = localStorage.getItem('kolhapur_lang');
      const storedUser = localStorage.getItem('kolhapur_user');

      if (storedLang) setLang(storedLang as Language);

      // Default the user to 'Public User' Guest mode on first launch to ensure zero friction
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        const defaultPublicUser: UserSession = { email: 'public@kolhapur.org', role: 'Public User' };
        setUser(defaultPublicUser);
        localStorage.setItem('kolhapur_user', JSON.stringify(defaultPublicUser));
      }

      setRainfallState(storedRain ? JSON.parse(storedRain) : DEFAULT_RAINFALL);
      setRiverLevelsState(storedRivers ? JSON.parse(storedRivers) : DEFAULT_RIVER_LEVELS);
      setRoadConditionsState(storedRoads ? JSON.parse(storedRoads) : DEFAULT_ROADS);
      setAlertState(storedAlerts ? JSON.parse(storedAlerts) : DEFAULT_ALERTS);
    } catch (err) {
      console.warn('LocalStorage load failed, resetting with fallback presets.', err);
      // Fallback
      setRainfallState(DEFAULT_RAINFALL);
      setRiverLevelsState(DEFAULT_RIVER_LEVELS);
      setRoadConditionsState(DEFAULT_ROADS);
      setAlertState(DEFAULT_ALERTS);
      setUser({ email: 'public@kolhapur.org', role: 'Public User' });
    }
  }, []);

  // Set Local Storage helpers
  const setRainfall = (data: TalukaRainfall[]) => {
    setRainfallState(data);
    localStorage.setItem('kolhapur_rain', JSON.stringify(data));
  };

  const setRiverLevels = (data: RiverLevel[]) => {
    setRiverLevelsState(data);
    localStorage.setItem('kolhapur_rivers', JSON.stringify(data));
  };

  const setRoadConditions = (data: RoadCondition[]) => {
    setRoadConditionsState(data);
    localStorage.setItem('kolhapur_roads', JSON.stringify(data));
  };

  const setAlerts = (data: DisasterAlert[]) => {
    setAlertState(data);
    localStorage.setItem('kolhapur_alerts', JSON.stringify(data));
  };

  const setAppLanguage = (val: Language) => {
    setLang(val);
    localStorage.setItem('kolhapur_lang', val);
  };

  // Login handler
  const executeLogin = (emailInput: string, passwordInput: string) => {
    const emailLower = emailInput.trim().toLowerCase();
    const password = passwordInput.trim();

    if (emailLower === 'admin@kolhapur.gov.in' && password === 'admin') {
      const adminSession: UserSession = { email: 'admin@kolhapur.gov.in', role: 'Administrator' };
      setUser(adminSession);
      localStorage.setItem('kolhapur_user', JSON.stringify(adminSession));
      handleManualToast(lang === 'mr' ? 'प्रशासकीय सत्र यशस्वीरीत्या सुरू झाले!' : 'Administrator authenticated session unlocked!');
      setIsLoginModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
      setAuthError('');
    } else if (emailLower === 'public@kolhapur.org' && password === 'public') {
      const publicSession: UserSession = { email: 'public@kolhapur.org', role: 'Public User' };
      setUser(publicSession);
      localStorage.setItem('kolhapur_user', JSON.stringify(publicSession));
      handleManualToast(lang === 'mr' ? 'सार्वजनिक वाचक सत्र सुरू झाले.' : 'Logged in successfully as Public read-only.');
      setIsLoginModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
      setAuthError('');
    } else {
      setAuthError(lang === 'mr' ? 'अवैध युझरनेम किंवा पासवर्ड. (admin@kolhapur.gov.in / admin वापरा)' : 'Invalid credentials. Please refer to visual helpers.');
    }
  };

  // Sign out handler
  const executeLogout = () => {
    const defaultUser: UserSession = { email: 'public@kolhapur.org', role: 'Public User' };
    setUser(defaultUser);
    localStorage.setItem('kolhapur_user', JSON.stringify(defaultUser));
    setActiveTab('dashboard');
    handleManualToast(lang === 'mr' ? 'लॉग आउट केले. वाचक मोड लागू केला आहे.' : 'Signed out. Public Guest read-only mode restored.');
  };

  // Scroll to helicopters/contacts block helper
  const handleScrollToContacts = () => {
    const el = document.getElementById('emergency-contacts');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Scroll visibility checker
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Web Audio Synth Warning Alert sound 
  const playAlertSiren = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const playPulse = (start: number, freq1: number, freq2: number, length: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq1, start);
        osc.frequency.linearRampToValueAtTime(freq2, start + length);
        
        gain.gain.setValueAtTime(0.2, start);
        gain.gain.exponentialRampToValueAtTime(0.01, start + length - 0.05);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + length);
      };

      // Sound design of a double pulsing warn-siren click-chime
      playPulse(ctx.currentTime, 520, 640, 0.2);
      playPulse(ctx.currentTime + 0.25, 520, 640, 0.2);
    } catch (err) {
      console.warn('Synth playback blocked by standard autoplay rules', err);
    }
  };

  // System Push notification dispatcher
  const triggerSystemPush = (title: string, body: string, severity: string) => {
    playAlertSiren();

    // Trigger standard browser Notification tray if enabled
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body: body,
          icon: '/favicon.ico',
          tag: 'disaster-alert',
          requireInteraction: true
        });
      } catch (err) {
        console.warn('System Tray notification failed:', err);
      }
    }

    // Dynamic in-app toast slide down
    setToast({ title, message: body, severity });
    // Dismiss after 9 seconds
    setTimeout(() => {
      setToast(prev => prev && prev.title === title ? null : prev);
    }, 9000);
  };

  const handleManualToast = (msg: string) => {
    setToast({
      title: lang === 'mr' ? 'यशस्वी संवाद' : 'System Handshake',
      message: msg,
      severity: 'info'
    });
    setTimeout(() => setToast(null), 4000);
  };

  const blockedRoadCount = roadConditions.filter(r => r.status === 'closed').length;

  return (
    <div className="min-h-screen bg-natural-bg text-natural-forest flex flex-col font-sans selection:bg-natural-terracotta selection:text-white transition duration-200">
      
      {/* Top Warning Alert ticker if there are closed roads */}
      {blockedRoadCount > 0 && (
        <div className="bg-natural-peach text-natural-crimson py-3 px-6 text-center text-xs font-extrabold font-sans tracking-wide border-b border-natural-terracotta flex items-center justify-center space-x-2 animate-pulse">
          <span className="bg-natural-terracotta text-white text-[10px] uppercase px-2 py-0.5 rounded font-black shrink-0">
            {lang === 'mr' ? 'अत्यंत महत्त्वाचे' : 'URGENT'}
          </span>
          <span>
            {lang === 'mr' 
              ? `कोल्हापूर जिल्ह्यातील ${blockedRoadCount} मुख्य वाहतूक रस्ते जलमय झाल्याने बंद आहेत! कृपया पर्यायी मार्गांचा वापर करा.` 
              : `${blockedRoadCount} key roads are closed due to water submersion! Plan routes carefully.`}
          </span>
        </div>
      )}

      {/* Main Header component */}
      <Header
        lang={lang}
        setLang={setAppLanguage}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onEmergencyScroll={handleScrollToContacts}
        user={user}
        onLogout={executeLogout}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
      />

      {/* BODY WRAP */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Dynamic Slide-Down "Push Notification" Overlay banner */}
        {toast && (
          <div className="fixed top-24 left-4 right-4 md:left-auto md:right-8 md:max-w-md bg-natural-forest text-white border border-natural-terracotta shadow-2xl rounded-2xl p-5 z-40 animate-bounce cursor-pointer hover:scale-[1.01] transition-all">
            <div className="flex items-start space-x-3">
              <div className={`p-2.5 rounded-xl shrink-0 ${
                toast.severity === 'red' ? 'bg-natural-crimson/25 text-white border border-natural-crimson' :
                toast.severity === 'orange' ? 'bg-natural-terracotta/20 text-natural-terracotta border border-natural-terracotta' : 
                'bg-natural-sage/20 text-natural-light-sage border border-natural-sage'
               }`}>
                <BellRing size={20} className="animate-flash" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold tracking-wider text-natural-terracotta uppercase bg-natural-forest/40 px-2 py-0.5 rounded border border-natural-sage">
                    {t.toastAlertTitle}
                  </span>
                  <button onClick={() => setToast(null)} className="text-white/75 hover:text-white">
                    <X size={16} />
                  </button>
                </div>
                <h4 className="text-sm font-extrabold text-white mt-2 leading-tight">
                  {toast.title}
                </h4>
                <p className="text-xs text-natural-peach mt-2 leading-relaxed">
                  {toast.message}
                </p>
                <div className="flex items-center space-x-1.5 mt-3 text-[10px] text-natural-peach/60 font-sans">
                  <span>{lang === 'mr' ? 'प्रसारित वेळ: आत्ताच' : 'Issued: Just now'}</span>
                  <span>•</span>
                  <span>{lang === 'mr' ? 'थेट इशारा प्रणाली' : 'Push Notification Service'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRIMARY CONTROLLER BLOCK BASED ON ACTIVE NAVIGATION TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* Real-time Bulletins / Pulse Alerts (Full Width) */}
            <AlertsPanel alerts={alerts} lang={lang} />

            {/* Bento Layout Grid for River Gauge Telemetry and Taluka-Wise Rainfall */}
            <div className="grid grid-cols-1 space-y-6">
              
              {/* River Gages Section */}
              <RiverWidget riverLevels={riverLevels} lang={lang} />

              {/* Rainfall Grid section */}
              <RainfallWidget rainfall={rainfall} lang={lang} />

            </div>

            {/* Road Traffic Warnings & Submersion List */}
            <RoadWidget roadConditions={roadConditions} lang={lang} />

            {/* Emergency Contacts directory */}
            <EmergencyContacts contacts={DEFAULT_CONTACTS} lang={lang} />

          </div>
        )}

        {activeTab === 'map' && (
          <div className="space-y-6">
            <DisasterMap 
              lang={lang} 
              rainfall={rainfall} 
              riverLevels={riverLevels} 
              contacts={DEFAULT_CONTACTS} 
            />
          </div>
        )}

        {activeTab === 'historical' && (
          <div className="space-y-6">
            <HistoricalWidget lang={lang} />
          </div>
        )}

        {activeTab === 'admin' && (
          <div>
            {user?.role === 'Administrator' ? (
              <div className="max-w-4xl mx-auto">
                <div className="mb-4 bg-green-50 text-green-800 border border-green-200 px-4 py-3 rounded-lg text-xs flex items-center justify-between font-bold">
                  <span>✓ Authenticated Mode: Secure read-write authorization granted. Changes instantly populate localized state metrics.</span>
                  <button 
                    onClick={executeLogout}
                    className="underline text-green-950 hover:text-green-800 cursor-pointer"
                  >
                    {lang === 'mr' ? 'प्रशासक बाहेर पडा' : 'Lock Desk'}
                  </button>
                </div>
                
                {/* Admin Control Desk Workspace */}
                <AdminDesk
                  rainfall={rainfall}
                  setRainfall={setRainfall}
                  riverLevels={riverLevels}
                  setRiverLevels={setRiverLevels}
                  roadConditions={roadConditions}
                  setRoadConditions={setRoadConditions}
                  alerts={alerts}
                  setAlerts={setAlerts}
                  lang={lang}
                  onSuccessToast={handleManualToast}
                  onSendSystemPush={triggerSystemPush}
                />
              </div>
            ) : (
              // LOCK SCREEN FOR SECURE ACCESS CONTROL
              <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-natural-border shadow-xl p-6 text-natural-forest">
                <div className="text-center">
                  <div className="inline-flex p-3 bg-natural-peach text-natural-crimson rounded-full mb-3.5 border border-natural-terracotta">
                    <Lock size={28} className="animate-pulse" />
                  </div>
                  <h3 className="text-lg font-black tracking-tight text-natural-forest uppercase font-sans">
                    {lang === 'mr' ? 'प्रशासकीय ओळख पडताळणी' : 'Identity Verification Required'}
                  </h3>
                  <p className="text-xs text-natural-sage font-medium mt-1">
                    {lang === 'mr' 
                      ? 'आपत्ती डेटा अद्ययावत करण्यासाठी आणि आपत्कालीन इशारे जारी करण्यासाठी प्रशासक खात्यात लॉग इन करा.' 
                      : 'Access to the Data Control Desk is restricted to registered emergency coordinators with secure validation.'}
                  </p>
                </div>

                {/* Secure autofill test credentials helper */}
                <div className="my-5 bg-natural-sand rounded-xl p-3 border border-natural-border/50 text-[11px]">
                  <span className="font-bold text-natural-forest block mb-1 text-center">
                    🔑 {lang === 'mr' ? 'चाचणी लॉगिन क्रेडेंशियल्स' : 'Developer Sandbox Credentials'}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <button 
                      onClick={() => {
                        setAuthEmail('admin@kolhapur.gov.in');
                        setAuthPassword('admin');
                      }}
                      className="w-full bg-white border border-natural-border hover:border-natural-terracotta hover:bg-natural-sand px-2.5 py-1 rounded text-left font-mono text-[10px] text-natural-forest flex items-center justify-between transition cursor-pointer"
                    >
                      <span>Role: Administrator</span>
                      <span className="font-black bg-[#FFE8D6] text-natural-terracotta px-1.5 rounded">Autofill Admin</span>
                    </button>
                    <button 
                      onClick={() => {
                        setAuthEmail('public@kolhapur.org');
                        setAuthPassword('public');
                      }}
                      className="w-full bg-white border border-natural-border hover:border-natural-sage hover:bg-natural-sand px-2.5 py-1 rounded text-left font-mono text-[10px] text-natural-sage flex items-center justify-between transition cursor-pointer"
                    >
                      <span>Role: Public User</span>
                      <span className="font-bold bg-[#E8F3EF] text-natural-forest px-1.5 rounded">Autofill Public</span>
                    </button>
                  </div>
                </div>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    executeLogin(authEmail, authPassword);
                  }}
                  className="space-y-4"
                >
                  {authError && (
                    <div className="p-2.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-bold leading-relaxed text-center">
                      ⚠ {authError}
                    </div>
                  )}

                  <div>
                    <label className="text-[11px] font-bold text-natural-forest block mb-1 uppercase tracking-wider">
                      {lang === 'mr' ? 'ईमेल पत्ता' : 'Email Address'}
                    </label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="e.g. admin@kolhapur.gov.in"
                      className="w-full bg-white text-natural-forest border border-natural-border px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-natural-terracotta"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-natural-forest block mb-1 uppercase tracking-wider">
                      {lang === 'mr' ? 'पासवर्ड' : 'Secure Pin / Password'}
                    </label>
                    <input
                      type="password"
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Enter security key"
                      className="w-full bg-white text-natural-forest border border-[#C5BCB3] px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-natural-terracotta"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-natural-forest hover:bg-[#1E2922] text-white px-4 py-2.5 rounded-lg text-xs font-black shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-95"
                  >
                    <LogIn size={14} />
                    <span>{lang === 'mr' ? 'प्रवेश करा' : 'Verify & Unlock Desk'}</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Foot banner */}
      <footer className="bg-natural-gray-bg text-natural-forest/80 border-t border-natural-border py-8 text-center text-xs mt-8 rounded-t-xl">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center justify-center md:justify-start space-x-2">
            <ShieldCheck size={16} className="text-natural-terracotta" />
            <span className="font-semibold text-natural-forest">{t.title}</span>
            <span className="text-natural-sage">•</span>
            <span className="text-natural-crimson font-medium">{t.marathiBrief}</span>
          </div>
          <p className="text-natural-sage text-xs">
            {t.allRightsReserved}
          </p>
        </div>
      </footer>

      {/* GLOBAL SIGN-IN MODAL (Triggered from Sign In button) */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-natural-border shadow-2xl max-w-sm w-full p-6 text-natural-forest relative">
            <button 
              onClick={() => {
                setIsLoginModalOpen(false);
                setAuthError('');
              }} 
              className="absolute top-4 right-4 text-natural-sage hover:text-natural-forest cursor-pointer"
            >
              <X size={18} />
            </button>
            
            <div className="text-center mb-4">
              <div className="inline-flex p-3 bg-[#E8F3EF] text-natural-forest rounded-full mb-2">
                <Key size={24} />
              </div>
              <h3 className="text-base font-black uppercase text-natural-forest font-sans">
                {lang === 'mr' ? 'माहिती प्रणाली लॉगिन' : 'DDMA Session Login'}
              </h3>
              <p className="text-[11px] text-natural-sage">
                {lang === 'mr' ? 'आपली भूमिका आणि सत्र क्रेडेंशियल्स निवडा' : 'Select credentials to adjust telemetry access roles.'}
              </p>
            </div>

            {/* Visual Help block */}
            <div className="mb-4 bg-natural-sand p-3 rounded-xl border border-natural-border/50 text-[10px] space-y-1.5">
              <div className="font-extrabold text-[#3D4C41] text-center border-b border-natural-border/30 pb-0.5 mb-1">
                {lang === 'mr' ? 'चाचणी क्रेडेंशियल्स' : 'Autofill Presets Available'}
              </div>
              <button 
                onClick={() => {
                  setAuthEmail('admin@kolhapur.gov.in');
                  setAuthPassword('admin');
                }}
                className="w-full bg-white border border-natural-border hover:border-natural-terracotta hover:bg-natural-sand text-left px-2 py-1 rounded font-mono flex items-center justify-between cursor-pointer"
              >
                <span>admin@kolhapur.gov.in</span>
                <span className="font-black bg-[#FFE8D6] text-natural-terracotta px-1 rounded">Admin</span>
              </button>
              <button 
                onClick={() => {
                  setAuthEmail('public@kolhapur.org');
                  setAuthPassword('public');
                }}
                className="w-full bg-white border border-natural-border hover:border-natural-sage hover:bg-natural-sand text-left px-2 py-1 rounded font-mono flex items-center justify-between cursor-pointer"
              >
                <span>public@kolhapur.org</span>
                <span className="font-bold bg-[#E8F3EF] text-natural-forest px-1 rounded">Public</span>
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                executeLogin(authEmail, authPassword);
              }}
              className="space-y-3.5"
            >
              {authError && (
                <div className="p-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs text-center font-bold">
                  {authError}
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-natural-forest block mb-0.5 uppercase">
                  {lang === 'mr' ? 'ईमेल आयडी' : 'Email Address'}
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="admin@kolhapur.gov.in"
                  className="w-full bg-white text-natural-forest border border-natural-border px-3 py-1.5 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-natural-forest block mb-0.5 uppercase">
                  {lang === 'mr' ? 'पासवर्ड' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-white text-natural-forest border border-natural-border px-3 py-1.5 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-natural-forest hover:bg-[#1E2922] text-white py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shadow active:scale-95 flex items-center justify-center space-x-1"
              >
                <LogIn size={13} />
                <span>{lang === 'mr' ? 'लॉगिन करा' : 'Sign In'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Scroll Top button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 p-3 bg-natural-forest border border-natural-border text-white hover:text-natural-peach rounded-full shadow-2xl hover:scale-105 active:scale-95 transition cursor-pointer z-30"
          title={lang === 'mr' ? 'वर जा' : 'Scroll to top'}
        >
          <ChevronUp size={20} />
        </button>
      )}

    </div>
  );
}
