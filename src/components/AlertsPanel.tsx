import { FC, useState, useEffect } from 'react';
import { Bell, AlertTriangle, Info, BellRing, Smartphone, Check } from 'lucide-react';
import { DisasterAlert, Language } from '../types.ts';
import { TRANSLATIONS } from '../data.ts';

interface AlertsPanelProps {
  alerts: DisasterAlert[];
  lang: Language;
}

export const AlertsPanel: FC<AlertsPanelProps> = ({ alerts, lang }) => {
  const [permission, setPermission] = useState<string>('unsupported');
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const [unsupportedMsg, setUnsupportedMsg] = useState<string | null>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      setUnsupportedMsg(lang === 'mr' ? 'आपल्या ब्राउझरमध्ये पुश नोटिफिकेशन सपोर्ट नाही!' : 'This browser does not support desktop notifications.');
      return;
    }
    
    try {
      const status = await Notification.requestPermission();
      setPermission(status);
      if (status === 'granted') {
        setNotificationsEnabled(true);
        // Fire a test notification
        new Notification(t.title, {
          body: lang === 'mr' 
            ? 'धन्यवाद! कोल्हापूर आपत्ती व्यवस्थापनाचे थेट इशारे आता सुरू झाले आहेत.' 
            : 'Thank you! Live push notifications from Kolhapur Disaster Management are now active.',
          icon: '/favicon.ico'
        });
      }
    } catch (err) {
      console.error('Error requesting notification permission:', err);
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'red':
        return <div className="p-2 bg-[#FFE8D6] text-natural-crimson rounded-lg shrink-0 animate-pulse"><AlertTriangle size={18} /></div>;
      case 'orange':
        return <div className="p-2 bg-orange-100 text-natural-terracotta rounded-lg shrink-0"><AlertTriangle size={18} /></div>;
      case 'yellow':
        return <div className="p-2 bg-amber-50 text-amber-655 rounded-lg shrink-0"><AlertTriangle size={18} /></div>;
      default:
        return <div className="p-2 bg-[#E8F3EF] text-[#2D3A30] rounded-lg shrink-0"><Info size={18} /></div>;
    }
  };

  const borderTypeColor = (type: string) => {
    switch (type) {
      case 'red':
        return 'border-l-4 border-natural-crimson bg-[#FFE8D6]/35 hover:bg-[#FFE8D6]/50';
      case 'orange':
        return 'border-l-4 border-natural-terracotta bg-orange-500/[0.02] hover:bg-orange-500/[0.04]';
      case 'yellow':
        return 'border-l-4 border-amber-400 bg-amber-500/[0.02] hover:bg-amber-500/[0.04]';
      default:
        return 'border-l-4 border-natural-sage bg-[#F5F2ED]/40 hover:bg-[#F5F2ED]/60';
    }
  };

  return (
    <div id="alerts-panel" className="bg-white rounded-xl shadow-sm border border-natural-border p-5 md:p-6 transition hover:shadow-md text-natural-forest">
      
      {/* Header and Enable Desktop Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-natural-border gap-4">
        
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 bg-[#FFE8D6] text-natural-crimson rounded-xl">
            <Bell size={22} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-natural-forest font-sans">
              {t.alertsHeader}
            </h2>
            <p className="text-xs text-natural-sage mt-0.5">
              {t.alertsSub}
            </p>
          </div>
        </div>

        {/* Real-time HTML5 Push activator */}
        <div className="flex flex-col items-start sm:items-end gap-1">
          {notificationsEnabled ? (
            <div className="flex items-center space-x-1.5 bg-natural-light-sage text-natural-forest border border-natural-border px-3.5 py-1.5 rounded-xl text-xs font-bold">
              <Check size={14} className="text-natural-forest" />
              <span>{lang === 'mr' ? 'पुश इशाऱ्यांचे सदस्यत्व सक्रिय' : 'Push Alerts Subscribed'}</span>
            </div>
          ) : (
            <button
              onClick={requestNotificationPermission}
              className="flex items-center space-x-2 bg-natural-forest hover:bg-[#3D4C41] text-white shadow-sm px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition active:scale-95 border border-[#3D4C41]"
            >
              <Smartphone size={14} className="animate-pulse" />
              <span>{lang === 'mr' ? 'थेट पुश इशारा सक्षम करा' : 'Subscribe Native Push Alerts'}</span>
            </button>
          )}
          {unsupportedMsg && (
            <p className="text-[10px] text-natural-crimson font-extrabold tracking-tight mt-1 animate-pulse">
              ⚠️ {unsupportedMsg}
            </p>
          )}
        </div>

      </div>

      {/* Bulletins Feed */}
      <div className="mt-5 space-y-4 max-h-[460px] overflow-y-auto pr-2 custom-scrollbar">
        {alerts.length === 0 ? (
          <div className="py-14 text-center text-natural-sage text-sm italic font-sans border border-dashed border-natural-border rounded-xl bg-natural-sand/10">
            {lang === 'mr' ? 'सध्या कोणतेही नवीन इशारे नाहीत.' : 'No active bulletins issued by authorities.'}
          </div>
        ) : (
          [...alerts]
            .sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .map((alert) => {
              const formattedTime = new Date(alert.timestamp).toLocaleTimeString(lang === 'mr' ? 'mr-IN' : 'en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              });
              const formattedDate = new Date(alert.timestamp).toLocaleDateString(lang === 'mr' ? 'mr-IN' : 'en-US', {
                day: 'numeric',
                month: 'short'
              });

              return (
                <div
                  key={alert.id}
                  className={`border border-natural-border p-4.5 rounded-xl transition duration-200 flex flex-col sm:flex-row items-start sm:justify-between gap-4 ${borderTypeColor(alert.type)}`}
                >
                  <div className="flex items-start space-x-3.5">
                    {getAlertIcon(alert.type)}
                    <div>
                      <h3 className="text-sm font-extrabold text-natural-forest font-sans tracking-tight">
                        {lang === 'mr' ? alert.titleMr : alert.title}
                      </h3>
                      <p className="text-xs text-natural-forest/90 mt-2 leading-relaxed">
                        {lang === 'mr' ? alert.messageMr : alert.message}
                      </p>
                    </div>
                  </div>

                  {/* Date and severity badge */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 w-full sm:w-auto border-t sm:border-t-0 border-natural-border pt-2 sm:pt-0 mt-1 sm:mt-0">
                    <span className="text-[10px] text-natural-sage font-medium font-sans">
                      {t.alertPublished}: {formattedDate}, {formattedTime}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase mt-1 inline ${
                      alert.type === 'red' ? 'bg-natural-crimson text-white animate-pulse' :
                      alert.type === 'orange' ? 'bg-natural-terracotta text-white' :
                      alert.type === 'yellow' ? 'bg-amber-400 text-natural-forest' :
                      'bg-[#2D3A30] text-white'
                    }`}>
                      {alert.type}
                    </span>
                  </div>
                </div>
              );
            })
        )}
      </div>

    </div>
  );
};
