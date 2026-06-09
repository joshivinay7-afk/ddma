export type Language = 'mr' | 'en';

export type AlertType = 'red' | 'orange' | 'yellow' | 'info';

export interface TalukaRainfall {
  id: string;
  name: string;
  nameMr: string;
  rainfall24h: number; // in mm
  alertLevel: 'normal' | 'heavy' | 'very_heavy' | 'extreme';
}

export interface RiverLevel {
  id: string;
  name: string;
  nameMr: string;
  location: string;
  locationMr: string;
  currentLevel: number; // in feet
  warningLevel: number; // in feet
  dangerLevel: number; // in feet
  dischargeRate: number; // in cusecs
}

export interface RoadCondition {
  id: string;
  name: string;
  nameMr: string;
  status: 'open' | 'restricted' | 'closed';
  reason: string;
  reasonMr: string;
  alternateRoute: string;
  alternateRouteMr: string;
  lastUpdated: string;
}

export interface EmergencyContact {
  id: string;
  title: string;
  titleMr: string;
  number: string;
  area: string;
  areaMr: string;
}

export interface DisasterAlert {
  id: string;
  type: AlertType;
  title: string;
  titleMr: string;
  message: string;
  messageMr: string;
  timestamp: string;
}

export interface DashboardState {
  rainfall: TalukaRainfall[];
  riverLevels: RiverLevel[];
  roadConditions: RoadCondition[];
  contacts: EmergencyContact[];
  alerts: DisasterAlert[];
}
