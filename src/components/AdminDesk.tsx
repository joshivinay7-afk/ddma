import { FC, useState, FormEvent } from 'react';
import { Settings, Save, AlertTriangle, CloudRain, Waves, TrafficCone, Radio, Check, RefreshCw, Plus, Trash2, Edit, X } from 'lucide-react';
import { TalukaRainfall, RiverLevel, RoadCondition, DisasterAlert, Language } from '../types.ts';
import { TRANSLATIONS } from '../data.ts';

interface AdminDeskProps {
  rainfall: TalukaRainfall[];
  setRainfall: (rainfall: TalukaRainfall[]) => void;
  riverLevels: RiverLevel[];
  setRiverLevels: (riverLevels: RiverLevel[]) => void;
  roadConditions: RoadCondition[];
  setRoadConditions: (roadConditions: RoadCondition[]) => void;
  alerts: DisasterAlert[];
  setAlerts: (alerts: DisasterAlert[]) => void;
  lang: Language;
  onSuccessToast: (msg: string) => void;
  onSendSystemPush: (title: string, body: string, severity: string) => void;
}

export const AdminDesk: FC<AdminDeskProps> = ({
  rainfall,
  setRainfall,
  riverLevels,
  setRiverLevels,
  roadConditions,
  setRoadConditions,
  alerts,
  setAlerts,
  lang,
  onSuccessToast,
  onSendSystemPush
}) => {
  const t = TRANSLATIONS[lang];
  const [activeForm, setActiveForm] = useState<'rainfall' | 'river' | 'road' | 'broadcast'>('rainfall');

  // Form states - Rainfall
  const [selectedTaluka, setSelectedTaluka] = useState(rainfall[0]?.id || '');
  const [rainValue, setRainValue] = useState<number>(0);

  // Form states - River
  const [selectedRiver, setSelectedRiver] = useState(riverLevels[0]?.id || '');
  const [riverLevelVal, setRiverLevelVal] = useState<number>(0);
  const [dischargeVal, setDischargeVal] = useState<number>(0);

  // Form states - Road
  const [selectedRoad, setSelectedRoad] = useState(roadConditions[0]?.id || '');
  const [roadStatus, setRoadStatus] = useState<'open' | 'restricted' | 'closed'>('open');
  const [roadReasonEn, setRoadReasonEn] = useState('');
  const [roadReasonMr, setRoadReasonMr] = useState('');
  const [roadDetourEn, setRoadDetourEn] = useState('');
  const [roadDetourMr, setRoadDetourMr] = useState('');

  // Form states - Custom Broadcast Bulletin
  const [bulletinType, setBulletinType] = useState<'red' | 'orange' | 'yellow' | 'info'>('red');
  const [bulletinEn, setBulletinEn] = useState('');
  const [bulletinMr, setBulletinMr] = useState('');
  const [bulletinMsgEn, setBulletinMsgEn] = useState('');
  const [bulletinMsgMr, setBulletinMsgMr] = useState('');

  // Form states - Rainfall Registry Management
  const [editTalukaEn, setEditTalukaEn] = useState(rainfall[0]?.name || '');
  const [editTalukaMr, setEditTalukaMr] = useState(rainfall[0]?.nameMr || '');
  const [newTalukaEn, setNewTalukaEn] = useState('');
  const [newTalukaMr, setNewTalukaMr] = useState('');

  // Form states - River Registry Management
  const [editRiverEn, setEditRiverEn] = useState(riverLevels[0]?.name || '');
  const [editRiverMr, setEditRiverMr] = useState(riverLevels[0]?.nameMr || '');
  const [editRiverLocEn, setEditRiverLocEn] = useState(riverLevels[0]?.location || '');
  const [editRiverLocMr, setEditRiverLocMr] = useState(riverLevels[0]?.locationMr || '');
  const [editRiverWarn, setEditRiverWarn] = useState<number>(riverLevels[0]?.warningLevel || 0);
  const [editRiverDanger, setEditRiverDanger] = useState<number>(riverLevels[0]?.dangerLevel || 0);

  const [newRiverEn, setNewRiverEn] = useState('');
  const [newRiverMr, setNewRiverMr] = useState('');
  const [newRiverLocEn, setNewRiverLocEn] = useState('');
  const [newRiverLocMr, setNewRiverLocMr] = useState('');
  const [newRiverWarn, setNewRiverWarn] = useState<number>(25);
  const [newRiverDanger, setNewRiverDanger] = useState<number>(30);

  // Form states - Road/Highway Registry Management
  const [editRoadEn, setEditRoadEn] = useState(roadConditions[0]?.name || '');
  const [editRoadMr, setEditRoadMr] = useState(roadConditions[0]?.nameMr || '');
  const [newRoadEn, setNewRoadEn] = useState('');
  const [newRoadMr, setNewRoadMr] = useState('');

  // Form states - Bulletins Editing
  const [editingAlertId, setEditingAlertId] = useState<string | null>(null);

  // Custom Dialog States for Iframe Sandbox Compatibility
  const [alertDialog, setAlertDialog] = useState<{
    isOpen: boolean;
    message: string;
  } | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const showAlert = (message: string) => {
    setAlertDialog({ isOpen: true, message });
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmDialog({ isOpen: true, title, message, onConfirm });
  };

  // Auto load values when switching items
  const handleTalukaSelect = (id: string) => {
    setSelectedTaluka(id);
    const item = rainfall.find(r => r.id === id);
    if (item) {
      setRainValue(item.rainfall24h);
      setEditTalukaEn(item.name);
      setEditTalukaMr(item.nameMr);
    }
  };

  const handleRiverSelect = (id: string) => {
    setSelectedRiver(id);
    const item = riverLevels.find(r => r.id === id);
    if (item) {
      setRiverLevelVal(item.currentLevel);
      setDischargeVal(item.dischargeRate);
      setEditRiverEn(item.name);
      setEditRiverMr(item.nameMr);
      setEditRiverLocEn(item.location);
      setEditRiverLocMr(item.locationMr);
      setEditRiverWarn(item.warningLevel);
      setEditRiverDanger(item.dangerLevel);
    }
  };

  const handleRoadSelect = (id: string) => {
    setSelectedRoad(id);
    const item = roadConditions.find(r => r.id === id);
    if (item) {
      setRoadStatus(item.status);
      setRoadReasonEn(item.reason);
      setRoadReasonMr(item.reasonMr);
      setRoadDetourEn(item.alternateRoute);
      setRoadDetourMr(item.alternateRouteMr);
      setEditRoadEn(item.name);
      setEditRoadMr(item.nameMr);
    }
  };

  // Initialize form first-loads
  useState(() => {
    if (rainfall[0]) handleTalukaSelect(rainfall[0].id);
    if (riverLevels[0]) handleRiverSelect(riverLevels[0].id);
    if (roadConditions[0]) handleRoadSelect(roadConditions[0].id);
  });

  const saveRainfall = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTaluka) return;
    const updated = rainfall.map(item => {
      if (item.id === selectedTaluka) {
        // Auto categorize alert level based on mm
        let level: 'normal' | 'heavy' | 'very_heavy' | 'extreme' = 'normal';
        if (rainValue >= 204) level = 'extreme';
        else if (rainValue >= 115) level = 'very_heavy';
        else if (rainValue >= 64) level = 'heavy';

        return { ...item, rainfall24h: rainValue, alertLevel: level };
      }
      return item;
    });

    setRainfall(updated);
    onSuccessToast(lang === 'mr' ? 'पर्जन्यमान यशस्वीरीत्या जतन केले!' : 'Rainfall metrics synchronized successfully.');
  };

  const saveRiver = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRiver) return;
    const targetRiver = riverLevels.find(r => r.id === selectedRiver);
    if (!targetRiver) return;

    const updated = riverLevels.map(item => {
      if (item.id === selectedRiver) {
        return {
          ...item,
          currentLevel: riverLevelVal,
          dischargeRate: dischargeVal
        };
      }
      return item;
    });

    setRiverLevels(updated);
    onSuccessToast(lang === 'mr' ? 'पूर पातळी माहिती अपडेट केली!' : 'River levels and discharge metrics updated.');

    // Auto-alert check if warning or danger is breached!
    if (riverLevelVal >= targetRiver.dangerLevel) {
      const alertTitleEn = `🚨 DANGER: ${targetRiver.name} river crossed Danger Limit!`;
      const alertTitleMr = `🚨 सावधान: ${targetRiver.nameMr} नदीने धोक्याची पातळी ओलांडली!`;
      const msgEn = `${targetRiver.name} at ${targetRiver.location} has breached ${targetRiver.dangerLevel}ft. Current level is ${riverLevelVal}ft. Discharge is ${dischargeVal} cusecs. Immediate evacuation started.`;
      const msgMr = `${targetRiver.locationMr} येथे ${targetRiver.nameMr} नदीने ${targetRiver.dangerLevel} फुटांची धोका पातळी ओलांडली असून, सध्याची पातळी ${riverLevelVal} फूट झाली आहे. धरणामधून ${dischargeVal} क्युसेक विसर्ग सुरू आहे. नदीकाठच्या लोकांनी त्वरित सुरक्षित जागी स्थलांतर करावे.`;

      onSendSystemPush(alertTitleEn, msgEn, 'red');

      const systemAlert: DisasterAlert = {
        id: 'auto-' + Date.now(),
        type: 'red',
        title: alertTitleEn,
        titleMr: alertTitleMr,
        message: msgEn,
        messageMr: msgMr,
        timestamp: new Date().toISOString()
      };
      setAlerts([systemAlert, ...alerts]);
    } else if (riverLevelVal >= targetRiver.warningLevel) {
      const alertTitleEn = `⚠️ WARNING: ${targetRiver.name} is rising swiftly!`;
      const alertTitleMr = `⚠️ इशारा: ${targetRiver.nameMr} नदी इशारा पातळीच्या वर!`;
      const msgEn = `${targetRiver.name} has crossed warning limit of ${targetRiver.warningLevel}ft. Current: ${riverLevelVal}ft. Riverside roads are being closed.`;
      const msgMr = `${targetRiver.nameMr} नदीने ${targetRiver.warningLevel} फुटांची इशारा पातळी ओलांडली आहे. सध्याची पातळी ${riverLevelVal} फूट असून नदीकाठच्या मार्गांवरील वाहतूक बंद केली जात आहे.`;

      onSendSystemPush(alertTitleEn, msgEn, 'orange');

      const systemAlert: DisasterAlert = {
        id: 'auto-' + Date.now(),
        type: 'orange',
        title: alertTitleEn,
        titleMr: alertTitleMr,
        message: msgEn,
        messageMr: msgMr,
        timestamp: new Date().toISOString()
      };
      setAlerts([systemAlert, ...alerts]);
    }
  };

  const saveRoad = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRoad) return;
    const updated = roadConditions.map(item => {
      if (item.id === selectedRoad) {
        return {
          ...item,
          status: roadStatus,
          reason: roadReasonEn,
          reasonMr: roadReasonMr,
          alternateRoute: roadDetourEn,
          alternateRouteMr: roadDetourMr,
          lastUpdated: lang === 'mr' ? 'आत्ताच' : 'Just now'
        };
      }
      return item;
    });

    setRoadConditions(updated);
    onSuccessToast(lang === 'mr' ? 'रस्ता स्थिती माहिती सुधारित केली!' : 'Highway traffic restrictions synchronized.');

    // Auto trigger alert if road is closed!
    if (roadStatus === 'closed') {
      const roadItem = roadConditions.find(r => r.id === selectedRoad);
      if (roadItem) {
        const roadName = lang === 'mr' ? roadItem.nameMr : roadItem.name;
        onSendSystemPush(
          lang === 'mr' ? `⛔ रस्ता बंद: ${roadName}` : `⛔ ROUTE BLOCKED: ${roadItem.name}`,
          lang === 'mr' ? `${roadReasonMr}. पर्यायी मार्ग: ${roadDetourMr}` : `${roadReasonEn}. Alternate detour: ${roadDetourEn}`,
          'orange'
        );
      }
    }
  };

  const publishBroadcast = (e: FormEvent) => {
    e.preventDefault();
    if (!bulletinEn || !bulletinMr) {
      showAlert(lang === 'mr' ? 'कृपया इंग्रजी आणि मराठी दोन्ही मध्ये शीर्षक प्रविष्ट करा!' : 'Please fill out headers in both languages!');
      return;
    }

    if (editingAlertId) {
      // Update existing alert
      const updated = alerts.map(item => {
        if (item.id === editingAlertId) {
          return {
            ...item,
            type: bulletinType,
            title: bulletinEn,
            titleMr: bulletinMr,
            message: bulletinMsgEn || 'No details specified',
            messageMr: bulletinMsgMr || 'सविस्तर तपशील उपलब्ध नाही.',
            timestamp: new Date().toISOString() // updated broadcast stamp
          };
        }
        return item;
      });
      setAlerts(updated);
      onSuccessToast(lang === 'mr' ? 'इशारा बुलेटिन यशस्वीरीत्या बदलले!' : 'Broadcast bulletin updated successfully.');
      onSendSystemPush(
        lang === 'mr' ? `📢 [सुधारित] ${bulletinMr}` : `📢 [UPDATED] ${bulletinEn}`,
        lang === 'mr' ? bulletinMsgMr : bulletinMsgEn,
        bulletinType
      );
      setEditingAlertId(null);
    } else {
      // Create new
      const newAlert: DisasterAlert = {
        id: 'custom-' + Date.now(),
        type: bulletinType,
        title: bulletinEn,
        titleMr: bulletinMr,
        message: bulletinMsgEn || 'No details specified.',
        messageMr: bulletinMsgMr || 'सविस्तर तपशील उपलब्ध नाही.',
        timestamp: new Date().toISOString()
      };

      setAlerts([newAlert, ...alerts]);
      onSuccessToast(lang === 'mr' ? 'इशारा बुलेटिन यशस्वीरीत्या प्रसारित झाले!' : 'Bulletin broadcasted and push notification sent.');
      onSendSystemPush(
        lang === 'mr' ? `📢 ${bulletinMr}` : `📢 ${bulletinEn}`,
        lang === 'mr' ? bulletinMsgMr : bulletinMsgEn,
        bulletinType
      );
    }

    // Clear form
    setBulletinEn('');
    setBulletinMr('');
    setBulletinMsgEn('');
    setBulletinMsgMr('');
  };

  // TALUKA REGISTRY HANDLERS
  const handleAddTaluka = (e: FormEvent) => {
    e.preventDefault();
    if (!newTalukaEn || !newTalukaMr) {
      showAlert(lang === 'mr' ? 'कृपया इंग्रजी आणि मराठी दोन्ही मध्ये नाव प्रविष्ट करा!' : 'Please enter Taluka names in both languages!');
      return;
    }

    const cleanId = newTalukaEn.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

    if (rainfall.some(r => r.id === cleanId)) {
      showAlert(lang === 'mr' ? 'या नावाचा तालुका आधीच अस्तित्त्वात आहे!' : 'Taluka with this identifier already exists!');
      return;
    }

    const tNew: TalukaRainfall = {
      id: cleanId,
      name: newTalukaEn.trim(),
      nameMr: newTalukaMr.trim(),
      rainfall24h: 0,
      alertLevel: 'normal'
    };

    setRainfall([...rainfall, tNew]);
    setNewTalukaEn('');
    setNewTalukaMr('');
    setSelectedTaluka(cleanId);
    onSuccessToast(lang === 'mr' ? 'नवीन तालुका यशस्वीरीत्या जोडला गेला!' : 'New Taluka successfully registered.');
  };

  const handleUpdateTalukaNames = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTaluka) return;
    if (!editTalukaEn || !editTalukaMr) {
      showAlert(lang === 'mr' ? 'नाव रिक्त ठेवू शकत नाही!' : 'Taluka names cannot be empty!');
      return;
    }

    const updated = rainfall.map(item => {
      if (item.id === selectedTaluka) {
        return {
          ...item,
          name: editTalukaEn.trim(),
          nameMr: editTalukaMr.trim()
        };
      }
      return item;
    });

    setRainfall(updated);
    onSuccessToast(lang === 'mr' ? 'तालुक्याचे नाव यशस्वीरीत्या बदलले!' : 'Taluka names updated successfully.');
  };

  const handleDeleteTaluka = () => {
    if (!selectedTaluka) return;
    const item = rainfall.find(r => r.id === selectedTaluka);
    if (!item) return;

    const message = lang === 'mr'
      ? `आपण खरोखर "${item.nameMr}" तालुका हटवू इच्छिता? याने संबंधित सर्व पर्जन्यमान डेटा इतिहास नष्ट होईल.`
      : `Are you sure you want to delete Taluka "${item.name}"? This will flush all associated rain metrics.`;

    showConfirm(
      lang === 'mr' ? 'तालुका हटवा?' : 'Delete Taluka?',
      message,
      () => {
        const filtered = rainfall.filter(r => r.id !== selectedTaluka);
        setRainfall(filtered);

        if (filtered.length > 0) {
          handleTalukaSelect(filtered[0].id);
        } else {
          setSelectedTaluka('');
          setRainValue(0);
          setEditTalukaEn('');
          setEditTalukaMr('');
        }

        onSuccessToast(lang === 'mr' ? 'तालुका यशस्वीरीत्या हटविला गेला.' : 'Taluka removed from database.');
      }
    );
  };

  // RIVER REGISTRY HANDLERS
  const handleAddRiver = (e: FormEvent) => {
    e.preventDefault();
    if (!newRiverEn || !newRiverMr || !newRiverLocEn || !newRiverLocMr) {
      showAlert(lang === 'mr' ? 'कृपया सर्व आवश्यक रकाने भरावीत!' : 'Please fill in all requested River parameters!');
      return;
    }

    const cleanId = newRiverEn.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

    if (riverLevels.some(r => r.id === cleanId)) {
      showAlert(lang === 'mr' ? 'या नावाची नदी आधीच नोंदणीकृत आहे!' : 'River with this name already exists!');
      return;
    }

    const rNew: RiverLevel = {
      id: cleanId,
      name: newRiverEn.trim(),
      nameMr: newRiverMr.trim(),
      location: newRiverLocEn.trim(),
      locationMr: newRiverLocMr.trim(),
      currentLevel: 10, // safe default level
      warningLevel: newRiverWarn,
      dangerLevel: newRiverDanger,
      dischargeRate: 0
    };

    setRiverLevels([...riverLevels, rNew]);
    setNewRiverEn('');
    setNewRiverMr('');
    setNewRiverLocEn('');
    setNewRiverLocMr('');
    setNewRiverWarn(25);
    setNewRiverDanger(30);
    setSelectedRiver(cleanId);
    onSuccessToast(lang === 'mr' ? 'नवीन नदी यशस्वीरीत्या जोडली गेली!' : 'New monitored River successfully added.');
  };

  const handleUpdateRiverConfig = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRiver) return;
    if (!editRiverEn || !editRiverMr || !editRiverLocEn || !editRiverLocMr) {
      showAlert(lang === 'mr' ? 'माहिती रिकामी ठेवता येणार नाही!' : 'Parameters cannot be empty!');
      return;
    }

    const updated = riverLevels.map(item => {
      if (item.id === selectedRiver) {
        return {
          ...item,
          name: editRiverEn.trim(),
          nameMr: editRiverMr.trim(),
          location: editRiverLocEn.trim(),
          locationMr: editRiverLocMr.trim(),
          warningLevel: editRiverWarn,
          dangerLevel: editRiverDanger
        };
      }
      return item;
    });

    setRiverLevels(updated);
    onSuccessToast(lang === 'mr' ? 'नदी नोंदणी सविस्तर माहिती यशस्वीरीत्या बदलली!' : 'River definitions updated successfully.');
  };

  const handleDeleteRiver = () => {
    if (!selectedRiver) return;
    const item = riverLevels.find(r => r.id === selectedRiver);
    if (!item) return;

    const message = lang === 'mr'
      ? `आपण खरोखर "${item.nameMr}" नदी व्यवस्थापनातून हटवू इच्छिता? याने पातळी मोजमापे नष्ट होतील.`
      : `Are you sure you want to delete River "${item.name}"? This removes its level history of monitored gauges.`;

    showConfirm(
      lang === 'mr' ? 'नदी हटवा?' : 'Delete River?',
      message,
      () => {
        const filtered = riverLevels.filter(r => r.id !== selectedRiver);
        setRiverLevels(filtered);

        if (filtered.length > 0) {
          handleRiverSelect(filtered[0].id);
        } else {
          setSelectedRiver('');
          setRiverLevelVal(0);
          setDischargeVal(0);
          setEditRiverEn('');
          setEditRiverMr('');
          setEditRiverLocEn('');
          setEditRiverLocMr('');
          setEditRiverWarn(0);
          setEditRiverDanger(0);
        }

        onSuccessToast(lang === 'mr' ? 'नदी यशस्वीरीत्या हटविली गेली.' : 'River removed from monitoring telemetry.');
      }
    );
  };

  // ROAD/HIGHWAY REGISTRY HANDLERS
  const handleAddRoad = (e: FormEvent) => {
    e.preventDefault();
    if (!newRoadEn || !newRoadMr) {
      showAlert(lang === 'mr' ? 'कृपया इंग्रजी आणि मराठी दोन्ही मध्ये नाव प्रविष्ट करा!' : 'Please enter Highway/Road names in both languages!');
      return;
    }

    const cleanId = newRoadEn.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

    if (roadConditions.some(r => r.id === cleanId)) {
      showAlert(lang === 'mr' ? 'या नावाचा महामार्ग/रस्ता आधीच नोंदणीकृत आहे!' : 'Highway/Road with this name already exists!');
      return;
    }

    const rNew: RoadCondition = {
      id: cleanId,
      name: newRoadEn.trim(),
      nameMr: newRoadMr.trim(),
      status: 'open',
      reason: '',
      reasonMr: '',
      alternateRoute: '',
      alternateRouteMr: '',
      lastUpdated: lang === 'mr' ? 'आत्ताच' : 'Just now'
    };

    setRoadConditions([...roadConditions, rNew]);
    setNewRoadEn('');
    setNewRoadMr('');
    setSelectedRoad(cleanId);
    onSuccessToast(lang === 'mr' ? 'नवीन महामार्ग/रस्ता यशस्वीरीत्या जोडला गेला!' : 'New Highway/Road successfully registered.');
  };

  const handleUpdateRoadNames = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRoad) return;
    if (!editRoadEn || !editRoadMr) {
      showAlert(lang === 'mr' ? 'नाव रिक्त ठेवू शकत नाही!' : 'Highway/Road names cannot be empty!');
      return;
    }

    const updated = roadConditions.map(item => {
      if (item.id === selectedRoad) {
        return {
          ...item,
          name: editRoadEn.trim(),
          nameMr: editRoadMr.trim()
        };
      }
      return item;
    });

    setRoadConditions(updated);
    onSuccessToast(lang === 'mr' ? 'महामार्ग/रस्त्याचे नाव यशस्वीरीत्या बदलले!' : 'Highway/Road names updated successfully.');
  };

  const handleDeleteRoad = () => {
    if (!selectedRoad) return;
    const item = roadConditions.find(r => r.id === selectedRoad);
    if (!item) return;

    const message = lang === 'mr'
      ? `आपण खरोखर "${item.nameMr}" महामार्ग/रस्ता व्यवस्थापनातून हटवू इच्छिता?`
      : `Are you sure you want to delete Highway/Road "${item.name}"? This will flash its associated reports.`;

    showConfirm(
      lang === 'mr' ? 'महामार्ग/रस्ता हटवा?' : 'Delete Highway/Road?',
      message,
      () => {
        const filtered = roadConditions.filter(r => r.id !== selectedRoad);
        setRoadConditions(filtered);

        if (filtered.length > 0) {
          handleRoadSelect(filtered[0].id);
        } else {
          setSelectedRoad('');
          setRoadStatus('open');
          setRoadReasonEn('');
          setRoadReasonMr('');
          setRoadDetourEn('');
          setRoadDetourMr('');
          setEditRoadEn('');
          setEditRoadMr('');
        }

        onSuccessToast(lang === 'mr' ? 'महामार्ग/रस्ता यशस्वीरीत्या हटविला गेला.' : 'Highway/Road removed from system.');
      }
    );
  };

  // BULLETIN LIST HANDLERS
  const handleEditAlert = (alertItem: DisasterAlert) => {
    setEditingAlertId(alertItem.id);
    setBulletinType(alertItem.type);
    setBulletinEn(alertItem.title);
    setBulletinMr(alertItem.titleMr);
    setBulletinMsgEn(alertItem.message);
    setBulletinMsgMr(alertItem.messageMr);
    onSuccessToast(lang === 'mr' ? 'बुलेटिन संपादनासाठी लोड केले आहे!' : 'Bulletin loaded into the broadcast form.');
  };

  const handleCancelEditAlert = () => {
    setEditingAlertId(null);
    setBulletinEn('');
    setBulletinMr('');
    setBulletinMsgEn('');
    setBulletinMsgMr('');
  };

  const handleDeleteAlert = (alertId: string) => {
    const msg = lang === 'mr'
      ? 'आपण खरोखर हे बुलेटिन कायमचे हटवू इच्छिता?'
      : 'Are you sure you want to delete this bulletin permanently?';
    showConfirm(
      lang === 'mr' ? 'बुलेटिन हटवा?' : 'Delete Bulletin?',
      msg,
      () => {
        const filtered = alerts.filter(a => a.id !== alertId);
        setAlerts(filtered);
        onSuccessToast(lang === 'mr' ? 'बुलेटिन यशस्वीरीत्या हटविले गेले.' : 'Bulletin deleted successfully.');
        if (editingAlertId === alertId) {
          handleCancelEditAlert();
        }
      }
    );
  };

  const handleResetData = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div id="admin-desk" className="bg-white border border-natural-border rounded-xl p-5 md:p-6 text-natural-forest shadow-sm">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-natural-border gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 bg-[#FFE8D6] text-natural-terracotta rounded-xl">
            <Settings size={22} className="animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-natural-forest font-sans flex items-center gap-1.5">
              <span>{t.adminPanelTitle}</span>
            </h2>
            <p className="text-xs text-natural-sage mt-0.5 font-medium">
              {t.adminPanelSub}
            </p>
          </div>
        </div>

        {/* Dynamic State Reset */}
        <button
          onClick={handleResetData}
          className="flex items-center space-x-1 bg-natural-sand hover:bg-[#E2DFD9] text-natural-forest border border-natural-border px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition"
        >
          <RefreshCw size={12} />
          <span>{lang === 'mr' ? 'मूळ डेटा रीसेट करा' : 'Restore Default Data'}</span>
        </button>
      </div>

      {/* Outer Quick-Tip Card */}
      <div className="bg-[#FFF3E0] border border-natural-terracotta/30 rounded-xl p-3.5 mt-4 text-xs text-natural-terracotta leading-relaxed font-sans font-semibold">
        {t.adminNote}
      </div>

      {/* Internal Navigation Tabs for Forms */}
      <div className="flex flex-wrap bg-natural-gray-bg p-1 border border-natural-border rounded-xl gap-1 mt-5">
        <button
          type="button"
          onClick={() => { setActiveForm('rainfall'); if (rainfall[0]) handleTalukaSelect(rainfall[0].id); }}
          className={`flex-1 min-w-[124px] flex items-center justify-center space-x-1.5 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeForm === 'rainfall' ? 'bg-white text-natural-forest border border-natural-border/30 shadow-sm' : 'text-natural-sage hover:text-natural-forest'
          }`}
        >
          <CloudRain size={14} />
          <span>{t.updateRainfallBtn}</span>
        </button>

        <button
          type="button"
          onClick={() => { setActiveForm('river'); if (riverLevels[0]) handleRiverSelect(riverLevels[0].id); }}
          className={`flex-1 min-w-[124px] flex items-center justify-center space-x-1.5 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeForm === 'river' ? 'bg-white text-natural-forest border border-natural-border/30 shadow-sm' : 'text-natural-sage hover:text-natural-forest'
          }`}
        >
          <Waves size={14} />
          <span>{t.updateRiverBtn}</span>
        </button>

        <button
          type="button"
          onClick={() => { setActiveForm('road'); if (roadConditions[0]) handleRoadSelect(roadConditions[0].id); }}
          className={`flex-1 min-w-[124px] flex items-center justify-center space-x-1.5 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeForm === 'road' ? 'bg-white text-natural-forest border border-natural-border/30 shadow-sm' : 'text-natural-sage hover:text-natural-forest'
          }`}
        >
          <TrafficCone size={14} />
          <span>{t.updateRoadBtn}</span>
        </button>

        <button
          type="button"
          onClick={() => { setActiveForm('broadcast'); handleCancelEditAlert(); }}
          className={`flex-1 min-w-[124px] flex items-center justify-center space-x-1.5 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeForm === 'broadcast' ? 'bg-white text-natural-forest border border-natural-border/30 shadow-sm' : 'text-natural-sage hover:text-natural-forest'
          }`}
        >
          <Radio size={14} />
          <span>{t.pushAlertBtn}</span>
        </button>
      </div>

      {/* FORMS ENGINE */}
      <div className="bg-natural-sand border border-natural-border rounded-xl p-5 mt-4">
        
        {/* Rainfall Edit & Taluka Registry Form */}
        {activeForm === 'rainfall' && (
          <div className="space-y-8">
            <form onSubmit={saveRainfall} className="space-y-4">
              <h3 className="text-sm font-bold text-natural-forest flex items-center gap-1.5 border-b border-natural-border/40 pb-2">
                <CloudRain size={16} className="text-natural-forest animate-pulse" />
                <span>{lang === 'mr' ? 'पर्जन्यमान डेटा अपडेट' : 'Update Rainfall Metrics'}</span>
              </h3>

              {rainfall.length === 0 ? (
                <p className="text-xs text-natural-sage italic py-3">{lang === 'mr' ? 'प्रथम तालुका जोडा.' : 'Please add a taluka below first'}</p>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-natural-forest block mb-1.5 font-bold">{t.selectTaluka}</label>
                      <select
                        value={selectedTaluka}
                        onChange={(e) => handleTalukaSelect(e.target.value)}
                        className="w-full bg-white border border-natural-border px-3 py-2.5 rounded-xl text-xs text-natural-forest focus:outline-none placeholder:text-natural-sage"
                      >
                        {rainfall.map(taluka => (
                          <option key={taluka.id} value={taluka.id}>
                            {lang === 'mr' ? taluka.nameMr : taluka.name} (Current: {taluka.rainfall24h}mm)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-natural-forest block mb-1.5 font-bold">{lang === 'mr' ? '२४ तासांतील नवीन नोंद (मि.मी.)' : 'New 24h Rainfall Reading (mm)'}</label>
                      <input
                        type="number"
                        value={rainValue}
                        onChange={(e) => setRainValue(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                        min="0"
                        max="1000"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex items-center space-x-1.5 bg-natural-forest hover:bg-[#202922] text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shadow"
                  >
                    <Save size={14} />
                    <span>{t.saveChanges}</span>
                  </button>
                </>
              )}
            </form>

            {/* TALUKA REGISTRY MANAGER PANEL */}
            <div className="border-t border-natural-border pt-6 mt-6">
              <h3 className="text-xs font-extrabold text-natural-forest uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Settings size={14} className="text-natural-sage" />
                <span>{lang === 'mr' ? 'तालुका नोंदणी व्यवस्थापन (Add / Edit / Delete)' : 'Taluka Registry Manager Panel'}</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white rounded-xl p-4 border border-natural-border/60">
                {/* Edit & Delete currently selected */}
                {selectedTaluka && (
                  <form onSubmit={handleUpdateTalukaNames} className="space-y-4">
                    <h4 className="text-xs font-bold text-natural-forest border-b border-natural-border/30 pb-1.5 flex items-center gap-1.5">
                      <Edit size={12} className="text-natural-sage" />
                      <span>{lang === 'mr' ? `निवडलेला तालुका संपादित करा: ${editTalukaEn}` : `Rename Selected: ${editTalukaEn}`}</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'तालुका नाव (इंग्रजीत)' : 'Taluka Name (English)'}</label>
                        <input
                          type="text"
                          value={editTalukaEn}
                          onChange={(e) => setEditTalukaEn(e.target.value)}
                          className="w-full bg-white border border-natural-border px-2.5 py-2 rounded-lg text-xs text-natural-forest focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'तालुका नाव (मराठीत)' : 'Taluka Name (Marathi)'}</label>
                        <input
                          type="text"
                          value={editTalukaMr}
                          onChange={(e) => setEditTalukaMr(e.target.value)}
                          className="w-full bg-white border border-natural-border px-2.5 py-2 rounded-lg text-xs text-natural-forest focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="flex items-center space-x-1 bg-natural-forest hover:bg-opacity-90 text-white font-bold text-[11px] px-3 py-2 rounded-lg cursor-pointer transition shadow-xs"
                      >
                        <Save size={12} />
                        <span>{lang === 'mr' ? 'नाव सुधारा' : 'Update Name'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteTaluka}
                        className="flex items-center space-x-1 bg-natural-peach hover:bg-red-200 text-natural-crimson font-bold text-[11px] px-3 py-2 rounded-lg cursor-pointer border border-natural-terracotta/25 transition"
                      >
                        <Trash2 size={12} />
                        <span>{lang === 'mr' ? 'हा तालुका हटवा' : 'Delete Taluka'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Add New Taluka form */}
                <form onSubmit={handleAddTaluka} className="space-y-4 border-t md:border-t-0 md:border-l border-natural-border/40 pt-4 md:pt-0 md:pl-6">
                  <h4 className="text-xs font-bold text-natural-forest border-b border-natural-border/30 pb-1.5 flex items-center gap-1.5">
                    <Plus size={13} className="text-natural-forest" />
                    <span>{lang === 'mr' ? 'नवीन तालुका नोंदवा' : 'Register New Taluka'}</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'नाव (उदा. Ajara)' : 'Name (English)'}</label>
                      <input
                        type="text"
                        value={newTalukaEn}
                        onChange={(e) => setNewTalukaEn(e.target.value)}
                        placeholder="e.g. Ajara"
                        className="w-full bg-white border border-natural-border px-2.5 py-2 rounded-lg text-xs text-natural-forest focus:outline-none placeholder:text-natural-sage"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'नाव (मराठीत)' : 'Name (Marathi)'}</label>
                      <input
                        type="text"
                        value={newTalukaMr}
                        onChange={(e) => setNewTalukaMr(e.target.value)}
                        placeholder="उदा. आजरा"
                        className="w-full bg-white border border-natural-border px-2.5 py-2 rounded-lg text-xs text-natural-forest focus:outline-none placeholder:text-natural-sage"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex items-center space-x-1 bg-natural-forest hover:bg-[#202922] text-white font-bold text-[11px] px-3.5 py-2 rounded-lg cursor-pointer transition shadow-xs"
                  >
                    <Plus size={12} />
                    <span>{lang === 'mr' ? 'नवा तालुका जोडा' : 'Add Taluka'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* River Level Edit & Configuration Form */}
        {activeForm === 'river' && (
          <div className="space-y-8">
            <form onSubmit={saveRiver} className="space-y-4">
              <h3 className="text-sm font-bold text-natural-forest flex items-center gap-1.5 border-b border-natural-border/40 pb-2">
                <Waves size={16} className="text-natural-forest" />
                <span>{lang === 'mr' ? 'नद्यांमधील विसर्ग व पाण्याची पातळी थेट अपडेट' : 'Update River Level & Discharge Telemetry'}</span>
              </h3>

              {riverLevels.length === 0 ? (
                <p className="text-xs text-natural-sage italic py-3">{lang === 'mr' ? 'प्रथम नवी नदी जोडा.' : 'Please add a River below first'}</p>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-natural-forest block mb-1.5 font-bold">{t.selectRiver}</label>
                      <select
                        value={selectedRiver}
                        onChange={(e) => handleRiverSelect(e.target.value)}
                        className="w-full bg-white border border-natural-border px-3 py-2.5 rounded-xl text-xs text-natural-forest focus:outline-none"
                      >
                        {riverLevels.map(river => (
                          <option key={river.id} value={river.id}>
                            {lang === 'mr' ? river.nameMr : river.name} ({lang === 'mr' ? river.locationMr : river.location})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-natural-forest block mb-1.5 font-bold">{lang === 'mr' ? 'पाण्याची पातळी (फूट)' : 'Current Level (Feet)'}</label>
                      <input
                        type="number"
                        step="0.1"
                        value={riverLevelVal}
                        onChange={(e) => setRiverLevelVal(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-natural-forest block mb-1.5 font-bold">{lang === 'mr' ? 'विसर्गाचे प्रमाण (क्युसेक)' : 'Discharge Rate (Cusecs)'}</label>
                      <input
                        type="number"
                        value={dischargeVal}
                        onChange={(e) => setDischargeVal(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none font-bold font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex items-center space-x-1.5 bg-natural-forest hover:bg-[#202922] text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shadow"
                  >
                    <Save size={14} />
                    <span>{t.saveChanges}</span>
                  </button>
                </>
              )}
            </form>

            {/* RIVER REGISTRY MANAGER PANEL */}
            <div className="border-t border-natural-border pt-6 mt-6">
              <h3 className="text-xs font-extrabold text-natural-forest uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Settings size={14} className="text-natural-sage" />
                <span>{lang === 'mr' ? 'नदी देखरेख ग्रिड व्यवस्थापन (Add / Edit / Delete)' : 'River Registry Management Panel'}</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white rounded-xl p-4 border border-natural-border/60">
                {/* Edit & Delete selected river config */}
                {selectedRiver && (
                  <form onSubmit={handleUpdateRiverConfig} className="space-y-4">
                    <h4 className="text-xs font-bold text-natural-forest border-b border-natural-border/30 pb-1.5 flex items-center gap-1.5">
                      <Edit size={12} className="text-natural-sage" />
                      <span>{lang === 'mr' ? `नदी व मर्यादा नियमन संपादित करा: ${editRiverEn}` : `Configure Monitored River: ${editRiverEn}`}</span>
                    </h4>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'नदीचे नाव (En)' : 'River Title (En)'}</label>
                        <input
                          type="text"
                          value={editRiverEn}
                          onChange={(e) => setEditRiverEn(e.target.value)}
                          className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'नदीचे नाव (मराठीत)' : 'River Title (Mr)'}</label>
                        <input
                          type="text"
                          value={editRiverMr}
                          onChange={(e) => setEditRiverMr(e.target.value)}
                          className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'मोजमाप स्थान (En)' : 'Location / Station (En)'}</label>
                        <input
                          type="text"
                          value={editRiverLocEn}
                          onChange={(e) => setEditRiverLocEn(e.target.value)}
                          className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'मोजमाप स्थान (Mr)' : 'Location / Station (Mr)'}</label>
                        <input
                          type="text"
                          value={editRiverLocMr}
                          onChange={(e) => setEditRiverLocMr(e.target.value)}
                          className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'इशारा पातळी (Feet)' : 'Warning Level (Ft)'}</label>
                        <input
                          type="number"
                          value={editRiverWarn}
                          onChange={(e) => setEditRiverWarn(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'धोका पातळी (Feet)' : 'Danger Level (Ft)'}</label>
                        <input
                          type="number"
                          value={editRiverDanger}
                          onChange={(e) => setEditRiverDanger(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="submit"
                        className="flex items-center space-x-1 bg-natural-forest hover:bg-opacity-90 text-white font-bold text-[11px] px-3 py-2 rounded-lg cursor-pointer transition shadow-xs"
                      >
                        <Save size={12} />
                        <span>{lang === 'mr' ? 'माहिती सुधारित करा' : 'Update River'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteRiver}
                        className="flex items-center space-x-1 bg-natural-peach hover:bg-red-200 text-natural-crimson font-bold text-[11px] px-3 py-2 rounded-lg cursor-pointer border border-natural-terracotta/25 transition"
                      >
                        <Trash2 size={12} />
                        <span>{lang === 'mr' ? 'नदी हटवा' : 'Delete River'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Add New River Form */}
                <form onSubmit={handleAddRiver} className="space-y-4 border-t md:border-t-0 md:border-l border-natural-border/40 pt-4 md:pt-0 md:pl-6">
                  <h4 className="text-xs font-bold text-natural-forest border-b border-natural-border/30 pb-1.5 flex items-center gap-1.5">
                    <Plus size={13} className="text-natural-forest" />
                    <span>{lang === 'mr' ? 'नवीन नदी नोंदणीकृत करा' : 'Register New River Grid'}</span>
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'नदी नाव (En)' : 'River Title (En)'}</label>
                      <input
                        type="text"
                        value={newRiverEn}
                        onChange={(e) => setNewRiverEn(e.target.value)}
                        placeholder="e.g. Krishna"
                        className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'नदी नाव (Mr)' : 'River Title (Mr)'}</label>
                      <input
                        type="text"
                        value={newRiverMr}
                        onChange={(e) => setNewRiverMr(e.target.value)}
                        placeholder="उदा. कृष्णा"
                        className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'मापन बंधारा (En)' : 'Weir Station (En)'}</label>
                      <input
                        type="text"
                        value={newRiverLocEn}
                        onChange={(e) => setNewRiverLocEn(e.target.value)}
                        placeholder="e.g. Sangli Weir"
                        className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'मापन बंधारा (Mr)' : 'Weir Station (Mr)'}</label>
                      <input
                        type="text"
                        value={newRiverLocMr}
                        onChange={(e) => setNewRiverLocMr(e.target.value)}
                        placeholder="उदा. सांगली बंधारा"
                        className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'इशारा सीमा (Ft)' : 'Warning Limit (Ft)'}</label>
                      <input
                        type="number"
                        value={newRiverWarn}
                        onChange={(e) => setNewRiverWarn(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">{lang === 'mr' ? 'धोका सीमा (Ft)' : 'Danger Limit (Ft)'}</label>
                      <input
                        type="number"
                        value={newRiverDanger}
                        onChange={(e) => setNewRiverDanger(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex items-center space-x-1 bg-natural-forest hover:bg-[#202922] text-white font-bold text-[11px] px-3.5 py-2 rounded-lg cursor-pointer transition shadow-xs"
                  >
                    <Plus size={12} />
                    <span>{lang === 'mr' ? 'नवीन नदी जोडणी' : 'Add River'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Road Condition Edit Form */}
        {activeForm === 'road' && (
          <div className="space-y-8">
            <form onSubmit={saveRoad} className="space-y-4">
              <h3 className="text-sm font-bold text-natural-forest flex items-center gap-1.5 border-b border-natural-border/40 pb-2">
                <TrafficCone size={16} className="text-natural-forest" />
                <span>{t.updateRoadBtn}</span>
              </h3>

              {roadConditions.length === 0 ? (
                <p className="text-xs text-natural-sage italic py-3">
                  {lang === 'mr' ? 'प्रथम नवीन महामार्ग/रस्ता जोडा.' : 'Please add a Highway/Road below first.'}
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-natural-forest block mb-2 font-bold">{t.selectRoad}</label>
                      <select
                        value={selectedRoad}
                        onChange={(e) => handleRoadSelect(e.target.value)}
                        className="w-full bg-white border border-natural-border px-3 py-2.5 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                      >
                        {roadConditions.map(road => (
                          <option key={road.id} value={road.id}>
                            {lang === 'mr' ? road.nameMr : road.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-natural-forest block mb-2 font-bold">{lang === 'mr' ? 'वाहतूक सद्यस्थिती' : 'Traffic Status'}</label>
                      <div className="flex space-x-2 bg-white p-1 rounded-xl border border-natural-border">
                        <button
                          type="button"
                          onClick={() => setRoadStatus('open')}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                            roadStatus === 'open' ? 'bg-natural-light-sage border border-natural-border/60 text-[#2D3A30]' : 'text-natural-sage hover:text-natural-forest'
                          }`}
                        >
                          {lang === 'mr' ? 'वाहतूक सुरळीत' : 'Open'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRoadStatus('restricted')}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                            roadStatus === 'restricted' ? 'bg-[#FFF3E0] border border-natural-terracotta/40 text-natural-terracotta' : 'text-natural-sage hover:text-natural-forest'
                          }`}
                        >
                          {lang === 'mr' ? 'मर्यादित' : 'Restricted'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRoadStatus('closed')}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                            roadStatus === 'closed' ? 'bg-natural-peach border border-natural-terracotta text-natural-crimson' : 'text-natural-sage hover:text-natural-forest'
                          }`}
                        >
                          {lang === 'mr' ? 'रस्ता बंद' : 'Closed'}
                        </button>
                      </div>
                    </div>

                    {/* Reasons if NOT open */}
                    {roadStatus !== 'open' && (
                      <>
                        <div>
                          <label className="text-xs text-natural-forest block mb-1.5 font-bold">{lang === 'mr' ? 'रस्ता बंद असण्याचे कारण (इंग्रजीत)' : 'Closure Reason (English)'}</label>
                          <input
                            type="text"
                            value={roadReasonEn}
                            onChange={(e) => setRoadReasonEn(e.target.value)}
                            placeholder="e.g. Submerged under river flood water"
                            className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-natural-forest block mb-1.5 font-bold">{lang === 'mr' ? 'रस्ता बंद असण्याचे कारण (मराठीत)' : 'Closure Reason (Marathi)'}</label>
                          <input
                            type="text"
                            value={roadReasonMr}
                            onChange={(e) => setRoadReasonMr(e.target.value)}
                            placeholder="उदा. पंचगंगा नदीच्या पुराचे पाणी आल्याने रस्ता बंद"
                            className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-natural-forest block mb-1.5 font-bold">{lang === 'mr' ? 'पर्यायी प्रवास मार्ग (इंग्रजीत)' : 'Alternate Route Detour (English)'}</label>
                          <input
                            type="text"
                            value={roadDetourEn}
                            onChange={(e) => setRoadDetourEn(e.target.value)}
                            placeholder="e.g. Via Gaganbawda local inner bypass"
                            className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-natural-forest block mb-1.5 font-bold">{lang === 'mr' ? 'पर्यायी प्रवास मार्ग (मराठीत)' : 'Alternate Route Detour (Marathi)'}</label>
                          <input
                            type="text"
                            value={roadDetourMr}
                            onChange={(e) => setRoadDetourMr(e.target.value)}
                            placeholder="उदा. गगनबावडा बायपास मार्ग"
                            className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="flex items-center space-x-1.5 bg-natural-forest hover:bg-[#202922] text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shadow"
                  >
                    <Save size={14} />
                    <span>{t.saveChanges}</span>
                  </button>
                </>
              )}
            </form>

            {/* HIGHWAY/ROAD REGISTRY MANAGER PANEL */}
            <div className="border-t border-natural-border pt-6 mt-6">
              <h3 className="text-xs font-extrabold text-natural-forest uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Settings size={14} className="text-natural-sage" />
                <span>{lang === 'mr' ? 'महामार्ग/रस्ता व्यवस्थापन पॅनेल (Add / Edit / Delete)' : 'Highway/Road Registry Management Panel'}</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white rounded-xl p-4 border border-natural-border/60">
                {/* Section A: Rename/Change Selected Highway Route and delete route */}
                {selectedRoad ? (
                  <form onSubmit={handleUpdateRoadNames} className="space-y-4">
                    <h4 className="text-xs font-bold text-natural-forest border-b border-natural-border/30 pb-1.5 flex items-center gap-1.5 font-sans">
                      <Edit size={12} className="text-natural-sage" />
                      <span>{lang === 'mr' ? `महामार्गाचे नाव बदला: ${editRoadEn}` : `Rename Highway Name: ${editRoadEn}`}</span>
                    </h4>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">
                          {lang === 'mr' ? 'महामार्ग नाव (English)' : 'Highway Route Name (English)'}
                        </label>
                        <input
                          type="text"
                          value={editRoadEn}
                          onChange={(e) => setEditRoadEn(e.target.value)}
                          className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-natural-forest font-bold block mb-1">
                          {lang === 'mr' ? 'महामार्ग नाव (मराठीत)' : 'Highway Route Name (Marathi)'}
                        </label>
                        <input
                          type="text"
                          value={editRoadMr}
                          onChange={(e) => setEditRoadMr(e.target.value)}
                          className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-natural-border/20">
                      <button
                        type="submit"
                        className="flex items-center space-x-1 bg-natural-forest hover:bg-[#202922] text-white font-bold text-[11px] px-3.5 py-2 rounded-lg cursor-pointer transition shadow-xs"
                      >
                        <Save size={12} />
                        <span>{lang === 'mr' ? 'सुधारित करा' : 'Update Name'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDeleteRoad}
                        className="flex items-center space-x-1 bg-natural-peach hover:bg-opacity-90 text-natural-crimson font-bold text-[11px] px-3.5 py-2 rounded-lg cursor-pointer transition"
                      >
                        <Trash2 size={12} />
                        <span>{lang === 'mr' ? 'रस्ता हटवा' : 'Delete Road'}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-center p-6 text-natural-sage italic text-xs">
                    {lang === 'mr' ? 'नाव बदलण्यासाठी वर रस्ता निवडा.' : 'Select a Highway above to enable details configuration.'}
                  </div>
                )}

                {/* Section B: Create new Route */}
                <form onSubmit={handleAddRoad} className="space-y-4 md:border-l md:border-natural-border/30 md:pl-6">
                  <h4 className="text-xs font-bold text-natural-forest border-b border-natural-border/30 pb-1.5 flex items-center gap-1.5 font-sans">
                    <Plus size={12} className="text-natural-sage" />
                    <span>{lang === 'mr' ? 'नवीन महामार्ग / रस्ता जोडा' : 'Add Monitored Highway/Road'}</span>
                  </h4>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">
                        {lang === 'mr' ? 'महामार्ग / मार्ग (En)' : 'Highway / Road Title (En)'}
                      </label>
                      <input
                        type="text"
                        value={newRoadEn}
                        onChange={(e) => setNewRoadEn(e.target.value)}
                        placeholder="e.g. Radhanagari-Phonda Ghat Road"
                        className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-natural-forest font-bold block mb-1">
                        {lang === 'mr' ? 'महामार्ग / मार्ग (मराठीत)' : 'Highway / Road Title (Mr)'}
                      </label>
                      <input
                        type="text"
                        value={newRoadMr}
                        onChange={(e) => setNewRoadMr(e.target.value)}
                        placeholder="उदा. राधानगरी-फोंडा घाट रस्ता"
                        className="w-full bg-white border border-natural-border px-2.5 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex items-center space-x-1 bg-natural-forest hover:bg-[#202922] text-white font-bold text-[11px] px-3.5 py-2 rounded-lg cursor-pointer transition shadow-xs"
                  >
                    <Plus size={12} />
                    <span>{lang === 'mr' ? 'नवीन रस्ता जोडा' : 'Register Road'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Broadcast Live Bulletins / Push Notifications (With Edit & Delete Support) */}
        {activeForm === 'broadcast' && (
          <div className="space-y-8">
            <form onSubmit={publishBroadcast} className="space-y-4">
              <div className="flex items-center justify-between border-b border-natural-border/40 pb-2">
                <h3 className="text-sm font-bold text-natural-forest flex items-center gap-1.5">
                  <Radio size={16} className="text-natural-forest" />
                  <span>
                    {editingAlertId 
                      ? (lang === 'mr' ? 'बुलेटिन संपादित करा' : 'Edit Selected Bulletin') 
                      : t.createNewAlertTitle}
                  </span>
                </h3>
                {editingAlertId && (
                  <button
                    type="button"
                    onClick={handleCancelEditAlert}
                    className="flex items-center space-x-1 bg-natural-sand text-natural-forest text-xs font-bold px-3 py-1.5 rounded-lg border border-natural-border"
                  >
                    <X size={12} />
                    <span>{lang === 'mr' ? 'रद्द करा' : 'Cancel Edit'}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs text-natural-forest block mb-1.5 font-bold">{t.bulletinType}</label>
                  <div className="flex gap-2">
                    {(['red', 'orange', 'yellow', 'info'] as const).map(style => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setBulletinType(style)}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg border uppercase transition cursor-pointer text-center ${
                          bulletinType === style 
                            ? style === 'red' ? 'bg-natural-crimson text-white border-natural-crimson shadow-sm font-extrabold' :
                              style === 'orange' ? 'bg-natural-terracotta text-white border-natural-terracotta shadow-sm font-extrabold' :
                              style === 'yellow' ? 'bg-[#EBB43F] text-white border-[#D69F2C] shadow-sm font-extrabold' :
                              'bg-natural-forest text-white border-natural-forest shadow-sm font-extrabold'
                            : 'bg-white border-natural-border text-natural-sage hover:bg-natural-light-sage/40 hover:text-natural-forest'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-[#2D3A30] block mb-1.5 font-bold">{t.bulletinTitleEn}</label>
                  <input
                    type="text"
                    value={bulletinEn}
                    onChange={(e) => setBulletinEn(e.target.value)}
                    placeholder="e.g. Red Alert: High swelling rivers warnings"
                    className="w-full bg-white border border-natural-border px-3 py-2.5 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-[#2D3A30] block mb-1.5 font-bold">{t.bulletinTitleMr}</label>
                  <input
                    type="text"
                    value={bulletinMr}
                    onChange={(e) => setBulletinMr(e.target.value)}
                    placeholder="उदा. रेड अलर्ट: नद्यांच्या पाण्याची गंभीर वाढ इशारा"
                    className="w-full bg-white border border-natural-border px-3 py-2.5 rounded-xl text-xs text-natural-forest focus:outline-none font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-[#2D3A30] block mb-1.5 font-bold">{t.bulletinMessageEn}</label>
                  <textarea
                    value={bulletinMsgEn}
                    onChange={(e) => setBulletinMsgEn(e.target.value)}
                    placeholder="Provide precise emergency steps..."
                    className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none h-20 resize-none font-semibold"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#2D3A30] block mb-1.5 font-bold">{t.bulletinMessageMr}</label>
                  <textarea
                    value={bulletinMsgMr}
                    onChange={(e) => setBulletinMsgMr(e.target.value)}
                    placeholder="सविस्तर सुरक्षा विषयक सूचना व माहिती सांगा..."
                    className="w-full bg-white border border-natural-border px-3 py-2 rounded-xl text-xs text-natural-forest focus:outline-none h-20 resize-none font-semibold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex items-center space-x-2 bg-natural-terracotta hover:bg-[#C97C33] text-white font-extrabold text-xs px-5 py-3 rounded-xl cursor-pointer transition shadow active:scale-95"
              >
                <Radio size={14} className="animate-pulse" />
                <span>
                  {editingAlertId 
                    ? (lang === 'mr' ? 'इशारा अपडेट करा' : 'Update Broadcast Alert') 
                    : t.publishBulletin}
                </span>
              </button>
            </form>

            {/* LIVE BULLETINS LIST (Admin edit and delete) */}
            <div className="border-t border-natural-border pt-6 mt-6">
              <h3 className="text-xs font-extrabold text-natural-forest uppercase tracking-widest mb-4 flex items-center justify-between">
                <span>{lang === 'mr' ? 'सक्रिय बुलेटिन व घोषणा व्यवस्थापन' : 'Live Broadcasts Management Registry'}</span>
                <span className="bg-natural-sand text-natural-forest text-[11px] px-2.5 py-0.5 rounded-full font-mono font-bold">
                  {alerts.length} {lang === 'mr' ? 'इशारे' : 'bulletins'}
                </span>
              </h3>

              <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
                {alerts.length === 0 ? (
                  <p className="text-xs text-natural-sage italic text-center py-8 bg-white border border-dashed border-natural-border rounded-xl">
                    {lang === 'mr' ? 'कोणतेही अधिकृत इशारे प्रसारित झालेले नाहीत.' : 'No announcements currently registered in database.'}
                  </p>
                ) : (
                  [...alerts]
                    .sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((item) => (
                      <div 
                        key={item.id} 
                        className={`bg-white border p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs transition hover:shadow-sm ${
                          editingAlertId === item.id ? 'ring-2 ring-natural-terracotta border-natural-terracotta' : 'border-natural-border/60'
                        }`}
                      >
                        <div className="flex-1 min-w-[200px]">
                          <div className="flex items-center space-x-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${
                              item.type === 'red' ? 'bg-natural-crimson animate-pulse' :
                              item.type === 'orange' ? 'bg-natural-terracotta' :
                              item.type === 'yellow' ? 'bg-[#EBB43F]' : 'bg-natural-forest'
                            }`} />
                            <span className="text-xs font-extrabold text-natural-forest tracking-tight">
                              {lang === 'mr' ? item.titleMr : item.title}
                            </span>
                            <span className="text-[9px] text-[#7C8E7F] font-mono bg-natural-sand px-1.5 py-0.2 rounded font-semibold shrink-0">
                              {item.type.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#3D4C41] mt-1.5 font-medium leading-relaxed">
                            {lang === 'mr' ? item.messageMr : item.message}
                          </p>
                          <span className="text-[9px] text-natural-sage font-sans font-medium block mt-2 text-right sm:text-left">
                            {new Date(item.timestamp).toLocaleTimeString()} • {new Date(item.timestamp).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-natural-border/40">
                          <button
                            type="button"
                            onClick={() => handleEditAlert(item)}
                            className="flex items-center space-x-1.5 bg-natural-sand hover:bg-opacity-90 text-[#2D3A30] border border-natural-border px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer"
                          >
                            <Edit size={11} />
                            <span>{lang === 'mr' ? 'संपादन' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAlert(item.id)}
                            className="flex items-center space-x-1.5 bg-natural-peach hover:bg-red-200 text-natural-crimson border border-natural-terracotta/25 px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer"
                          >
                            <Trash2 size={11} className="text-natural-crimson" />
                            <span>{lang === 'mr' ? 'हटवा' : 'Delete'}</span>
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Custom Confirmation Dialog Overlay */}
      {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-[#2D3A30]/55 backdrop-blur-xs transition-opacity"
            onClick={() => setConfirmDialog(null)}
          />
          <div className="relative bg-white border border-natural-border rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-natural-forest z-10">
            <div className="flex items-center space-x-3 text-natural-terracotta mb-4">
              <div className="p-2.5 bg-[#FFE8D6] rounded-xl text-natural-terracotta animate-pulse">
                <AlertTriangle size={20} />
              </div>
              <h4 className="text-sm font-extrabold font-sans tracking-tight uppercase mr-auto text-natural-crimson">
                {confirmDialog.title}
              </h4>
              <button onClick={() => setConfirmDialog(null)} className="text-[#7C8E7F] hover:text-[#2D3A30] transition duration-150">
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-[#3D4C41] mt-2 leading-relaxed font-semibold">
              {confirmDialog.message}
            </p>
            <div className="flex items-center justify-end space-x-2.5 mt-6 border-t border-natural-border/30 pt-4">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-3.5 py-2 bg-natural-sand hover:bg-natural-border/40 text-natural-forest rounded-lg text-xs font-bold transition cursor-pointer border border-natural-border"
              >
                {lang === 'mr' ? 'रद्द करा' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmDialog.onConfirm();
                  setConfirmDialog(null);
                }}
                className="px-3.5 py-2 bg-natural-crimson hover:bg-opacity-95 text-white rounded-lg text-xs font-extrabold transition cursor-pointer shadow-sm active:scale-95"
              >
                {lang === 'mr' ? 'नक्की हटवा' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Alert Dialog Overlay */}
      {alertDialog && alertDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-[#2D3A30]/50 backdrop-blur-xs transition-opacity"
            onClick={() => setAlertDialog(null)}
          />
          <div className="relative bg-white border border-natural-border rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-natural-forest z-10">
            <div className="flex items-center space-x-3 text-natural-forest mb-4">
              <div className="p-2.5 bg-[#E8F3EF] rounded-xl text-natural-forest border border-[#2D3A30]/20">
                <AlertTriangle size={20} />
              </div>
              <h4 className="text-sm font-extrabold font-sans tracking-tight uppercase mr-auto">
                {lang === 'mr' ? 'पडताळणी त्रुटी' : 'Notice Alert'}
              </h4>
              <button onClick={() => setAlertDialog(null)} className="text-[#7C8E7F] hover:text-[#2D3A30] transition duration-150">
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-[#3D4C41] mt-2 leading-relaxed font-semibold">
              {alertDialog.message}
            </p>
            <div className="flex items-center justify-end mt-6 border-t border-natural-border/30 pt-4">
              <button
                type="button"
                onClick={() => setAlertDialog(null)}
                className="px-5 py-2 bg-natural-forest hover:bg-[#202922] text-white rounded-lg text-xs font-extrabold transition cursor-pointer shadow-sm active:scale-95"
              >
                {lang === 'mr' ? 'ठीक आहे' : 'Okay'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
