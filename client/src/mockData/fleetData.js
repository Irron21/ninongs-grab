// Central Mock Data Store for Ninong's Calamba Grab Taxi Operations Dashboard
// Based on Mapúa MCL Thesis Specifications (AY 2025-2026)
// Fleet: 15 Toyota Vios Units (NT-001 to NT-015) in Calamba & CALABARZON

export const FUEL_PRICE_PER_LITER = 82.50; // PHP per liter (benchmark from thesis manager interview ~₱85)
export const DAILY_BOUNDARY_PHP = 800; // Fixed daily boundary remittance

// Coordinates of key terminals & landmarks in Laguna / CALABARZON
export const LOCATIONS = {
  smCalamba: { name: 'SM Calamba Terminal', coords: [14.2104, 121.1552] },
  southwoods: { name: 'Southwoods Mall Terminal (Biñan)', coords: [14.3218, 121.0503] },
  mainOffice: { name: 'Ninong’s Main Office (Calamba)', coords: [14.2052, 121.1610] },
  pansol: { name: 'Pansol Hot Springs Corridor', coords: [14.1834, 121.1962] },
  bukal: { name: 'Bukal Junction', coords: [14.1755, 121.2185] },
  losBanos: { name: 'Los Baños (UPLB Junction)', coords: [14.1672, 121.2421] },
  turbina: { name: 'Turbina Transit Interchange', coords: [14.1953, 121.1402] },
  mayapa: { name: 'Mayapa SLEX Feeder Checkpoint', coords: [14.2268, 121.1274] },
  cabuyao: { name: 'Cabuyao Town Proper', coords: [14.2750, 121.1250] },
  santaRosa: { name: 'Santa Rosa Complex', coords: [14.3050, 121.1020] }
};

// 15 Fleet Units (NT-001 through NT-015)
export const INITIAL_FLEET = [
  {
    id: 'NT-001',
    plateNumber: 'NAI 1042',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2024,
    driverCode: 'DRV-01',
    driverName: 'Reynaldo Cruz',
    phone: '0917-555-0101',
    status: 'Active',
    coords: [14.2120, 121.1540], // Near SM Calamba
    locationName: 'SM Calamba Terminal Queue',
    speed: 0,
    heading: 45,
    fuelLevel: 78,
    dailyDistanceKm: 142.4,
    operatingHours: 8.5,
    idleDurationMin: 64,
    odometerKm: 28450,
    distanceSincePmsKm: 8450,
    pmsIntervalKm: 10000,
    ccsScore: 86,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 88,
      engineLoadPct: 22,
      shortTermTrimPct: 2.1,
      longTermTrimPct: 3.4,
      batteryVoltage: 13.9,
      rpm: 750,
      throttlePct: 14,
      mafGps: 2.8,
      fuelFlowLph: 0.85,
      dtcs: []
    },
    todayTripsCount: 11,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 0.98,
    ooiScore: 88.5
  },
  {
    id: 'NT-002',
    plateNumber: 'NAI 1043',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2024,
    driverCode: 'DRV-02',
    driverName: 'Juan Dela Cruz',
    phone: '0917-555-0102',
    status: 'Active',
    coords: [14.2850, 121.0850], // Traveling along highway towards Southwoods
    locationName: 'SLEX Northbound - Cabuyao',
    speed: 68,
    heading: 330,
    fuelLevel: 62,
    dailyDistanceKm: 188.6,
    operatingHours: 9.2,
    idleDurationMin: 42,
    odometerKm: 31200,
    distanceSincePmsKm: 9800,
    pmsIntervalKm: 10000,
    ccsScore: 78,
    ccsBadge: 'Needs Attention',
    telemetry: {
      coolantTempC: 94,
      engineLoadPct: 38,
      shortTermTrimPct: 6.8,
      longTermTrimPct: 8.2,
      batteryVoltage: 13.8,
      rpm: 2150,
      throttlePct: 36,
      mafGps: 8.4,
      fuelFlowLph: 2.30,
      dtcs: []
    },
    todayTripsCount: 14,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.05,
    ooiScore: 81.2
  },
  {
    id: 'NT-003',
    plateNumber: 'NAI 1044',
    model: 'Toyota Vios 1.5G Dual VVT-i',
    year: 2024,
    driverCode: 'DRV-03',
    driverName: 'Maria Santos',
    phone: '0917-555-0103',
    status: 'Active',
    coords: [14.3218, 121.0503], // Southwoods Mall
    locationName: 'Southwoods Mall Terminal',
    speed: 0,
    heading: 90,
    fuelLevel: 85,
    dailyDistanceKm: 125.1,
    operatingHours: 7.8,
    idleDurationMin: 55,
    odometerKm: 22100,
    distanceSincePmsKm: 3200,
    pmsIntervalKm: 10000,
    ccsScore: 92,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 86,
      engineLoadPct: 20,
      shortTermTrimPct: 1.2,
      longTermTrimPct: 1.8,
      batteryVoltage: 14.1,
      rpm: 720,
      throttlePct: 12,
      mafGps: 2.6,
      fuelFlowLph: 0.78,
      dtcs: []
    },
    todayTripsCount: 9,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 0.94,
    ooiScore: 91.0
  },
  {
    id: 'NT-004',
    plateNumber: 'NAI 1045',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2024,
    driverCode: 'DRV-04',
    driverName: 'Pedro Penduko',
    phone: '0917-555-0104',
    status: 'Active',
    coords: [14.1834, 121.1962], // Pansol
    locationName: 'Pansol Resort Strip (Stop-and-go)',
    speed: 12,
    heading: 110,
    fuelLevel: 44,
    dailyDistanceKm: 98.4,
    operatingHours: 7.5,
    idleDurationMin: 85,
    odometerKm: 27800,
    distanceSincePmsKm: 7800,
    pmsIntervalKm: 10000,
    ccsScore: 71,
    ccsBadge: 'Needs Attention',
    telemetry: {
      coolantTempC: 98,
      engineLoadPct: 45,
      shortTermTrimPct: 9.4,
      longTermTrimPct: 11.2,
      batteryVoltage: 13.6,
      rpm: 1450,
      throttlePct: 28,
      mafGps: 5.8,
      fuelFlowLph: 1.75,
      dtcs: ['P0171'] // System too lean (intake/filter dirt)
    },
    todayTripsCount: 7,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.22,
    ooiScore: 72.8
  },
  {
    id: 'NT-005',
    plateNumber: 'NAI 1046',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2024,
    driverCode: 'DRV-05',
    driverName: 'Andres Bonifacio',
    phone: '0917-555-0105',
    status: 'Idle',
    coords: [14.1953, 121.1402], // Turbina
    locationName: 'Turbina Calamba Bus Interchange',
    speed: 0,
    heading: 180,
    fuelLevel: 55,
    dailyDistanceKm: 110.2,
    operatingHours: 6.5,
    idleDurationMin: 110,
    odometerKm: 25400,
    distanceSincePmsKm: 5400,
    pmsIntervalKm: 10000,
    ccsScore: 84,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 87,
      engineLoadPct: 24,
      shortTermTrimPct: 2.8,
      longTermTrimPct: 3.1,
      batteryVoltage: 13.9,
      rpm: 740,
      throttlePct: 14,
      mafGps: 2.7,
      fuelFlowLph: 0.82,
      dtcs: []
    },
    todayTripsCount: 8,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.02,
    ooiScore: 83.4
  },
  {
    id: 'NT-006',
    plateNumber: 'NAI 1047',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2024,
    driverCode: 'DRV-06',
    driverName: 'Jose Rizal',
    phone: '0917-555-0106',
    status: 'Active',
    coords: [14.1672, 121.2421], // Los Baños
    locationName: 'Los Baños UPLB Crossing',
    speed: 24,
    heading: 140,
    fuelLevel: 70,
    dailyDistanceKm: 135.0,
    operatingHours: 8.0,
    idleDurationMin: 48,
    odometerKm: 19800,
    distanceSincePmsKm: 2100,
    pmsIntervalKm: 10000,
    ccsScore: 89,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 89,
      engineLoadPct: 26,
      shortTermTrimPct: 3.0,
      longTermTrimPct: 2.5,
      batteryVoltage: 14.0,
      rpm: 1200,
      throttlePct: 20,
      mafGps: 4.2,
      fuelFlowLph: 1.15,
      dtcs: []
    },
    todayTripsCount: 10,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 0.99,
    ooiScore: 87.2
  },
  {
    id: 'NT-007',
    plateNumber: 'NAI 1048',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2024,
    driverCode: 'DRV-07',
    driverName: 'Emilio Aguinaldo',
    phone: '0917-555-0107',
    status: 'Under Maintenance',
    coords: [14.2052, 121.1610], // Main Office
    locationName: 'Ninong’s Calamba Workshop (Bay 1)',
    speed: 0,
    heading: 0,
    fuelLevel: 35,
    dailyDistanceKm: 0,
    operatingHours: 0,
    idleDurationMin: 0,
    odometerKm: 34950,
    distanceSincePmsKm: 10450, // Past due!
    pmsIntervalKm: 10000,
    ccsScore: 54,
    ccsBadge: 'Critical',
    telemetry: {
      coolantTempC: 108, // Over normal 80-105 band
      engineLoadPct: 34,
      shortTermTrimPct: 14.5,
      longTermTrimPct: 16.2,
      batteryVoltage: 12.8,
      rpm: 0,
      throttlePct: 0,
      mafGps: 0,
      fuelFlowLph: 0,
      dtcs: ['P0128', 'P0171'] // Coolant thermostat & lean mix
    },
    todayTripsCount: 0,
    todayRemittance: 0,
    remittanceStatus: 'Maintenance Waiver',
    fciToday: 1.35,
    ooiScore: 58.0
  },
  {
    id: 'NT-008',
    plateNumber: 'NAI 1049',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2024,
    driverCode: 'DRV-08',
    driverName: 'Apolinario Mabini',
    phone: '0917-555-0108',
    status: 'Active',
    coords: [14.2268, 121.1274], // Mayapa
    locationName: 'Mayapa SLEX Feeder Road',
    speed: 35,
    heading: 260,
    fuelLevel: 68,
    dailyDistanceKm: 162.3,
    operatingHours: 8.8,
    idleDurationMin: 52,
    odometerKm: 29400,
    distanceSincePmsKm: 4400,
    pmsIntervalKm: 10000,
    ccsScore: 88,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 88,
      engineLoadPct: 30,
      shortTermTrimPct: 2.2,
      longTermTrimPct: 3.5,
      batteryVoltage: 13.9,
      rpm: 1550,
      throttlePct: 24,
      mafGps: 5.1,
      fuelFlowLph: 1.35,
      dtcs: []
    },
    todayTripsCount: 12,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.01,
    ooiScore: 86.8
  },
  {
    id: 'NT-009',
    plateNumber: 'NAI 1050',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2025,
    driverCode: 'DRV-09',
    driverName: 'Antonio Luna',
    phone: '0917-555-0109',
    status: 'Active',
    coords: [14.2750, 121.1250], // Cabuyao
    locationName: 'Cabuyao National Highway',
    speed: 42,
    heading: 320,
    fuelLevel: 75,
    dailyDistanceKm: 148.9,
    operatingHours: 8.2,
    idleDurationMin: 46,
    odometerKm: 18400,
    distanceSincePmsKm: 3400,
    pmsIntervalKm: 10000,
    ccsScore: 85,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 90,
      engineLoadPct: 32,
      shortTermTrimPct: 3.8,
      longTermTrimPct: 4.2,
      batteryVoltage: 13.9,
      rpm: 1680,
      throttlePct: 27,
      mafGps: 5.6,
      fuelFlowLph: 1.48,
      dtcs: []
    },
    todayTripsCount: 11,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.03,
    ooiScore: 84.9
  },
  {
    id: 'NT-010',
    plateNumber: 'NAI 1051',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2025,
    driverCode: 'DRV-10',
    driverName: 'Melchora Aquino',
    phone: '0917-555-0110',
    status: 'Idle',
    coords: [14.2104, 121.1552],
    locationName: 'SM Calamba Taxi Stand',
    speed: 0,
    heading: 10,
    fuelLevel: 58,
    dailyDistanceKm: 92.5,
    operatingHours: 6.2,
    idleDurationMin: 98,
    odometerKm: 16900,
    distanceSincePmsKm: 6900,
    pmsIntervalKm: 10000,
    ccsScore: 82,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 86,
      engineLoadPct: 21,
      shortTermTrimPct: 1.9,
      longTermTrimPct: 2.4,
      batteryVoltage: 13.8,
      rpm: 720,
      throttlePct: 13,
      mafGps: 2.6,
      fuelFlowLph: 0.80,
      dtcs: []
    },
    todayTripsCount: 7,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.06,
    ooiScore: 80.5
  },
  {
    id: 'NT-011',
    plateNumber: 'NAI 1052',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2025,
    driverCode: 'DRV-11',
    driverName: 'Gabriela Silang',
    phone: '0917-555-0111',
    status: 'Active',
    coords: [14.3050, 121.1020], // Santa Rosa
    locationName: 'Santa Rosa Commercial Complex',
    speed: 38,
    heading: 350,
    fuelLevel: 80,
    dailyDistanceKm: 172.4,
    operatingHours: 9.0,
    idleDurationMin: 40,
    odometerKm: 15300,
    distanceSincePmsKm: 5300,
    pmsIntervalKm: 10000,
    ccsScore: 90,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 87,
      engineLoadPct: 28,
      shortTermTrimPct: 2.0,
      longTermTrimPct: 2.8,
      batteryVoltage: 14.0,
      rpm: 1500,
      throttlePct: 22,
      mafGps: 4.9,
      fuelFlowLph: 1.28,
      dtcs: []
    },
    todayTripsCount: 13,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 0.96,
    ooiScore: 89.4
  },
  {
    id: 'NT-012',
    plateNumber: 'NAI 1053',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2025,
    driverCode: 'DRV-12',
    driverName: 'Marcelo Del Pilar',
    phone: '0917-555-0112',
    status: 'Active',
    coords: [14.1755, 121.2185], // Bukal
    locationName: 'Bukal Hotspot Approach',
    speed: 18,
    heading: 125,
    fuelLevel: 49,
    dailyDistanceKm: 114.7,
    operatingHours: 7.2,
    idleDurationMin: 68,
    odometerKm: 26100,
    distanceSincePmsKm: 8900,
    pmsIntervalKm: 10000,
    ccsScore: 76,
    ccsBadge: 'Needs Attention',
    telemetry: {
      coolantTempC: 96,
      engineLoadPct: 40,
      shortTermTrimPct: 7.2,
      longTermTrimPct: 8.9,
      batteryVoltage: 13.7,
      rpm: 1350,
      throttlePct: 26,
      mafGps: 5.2,
      fuelFlowLph: 1.55,
      dtcs: []
    },
    todayTripsCount: 8,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.15,
    ooiScore: 77.1
  },
  {
    id: 'NT-013',
    plateNumber: 'NAI 1054',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2025,
    driverCode: 'DRV-13',
    driverName: 'Graciano Lopez Jaena',
    phone: '0917-555-0113',
    status: 'Idle',
    coords: [14.3218, 121.0503],
    locationName: 'Southwoods Mall Queue',
    speed: 0,
    heading: 95,
    fuelLevel: 65,
    dailyDistanceKm: 85.0,
    operatingHours: 5.8,
    idleDurationMin: 102,
    odometerKm: 21400,
    distanceSincePmsKm: 4200,
    pmsIntervalKm: 10000,
    ccsScore: 84,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 86,
      engineLoadPct: 22,
      shortTermTrimPct: 2.1,
      longTermTrimPct: 2.7,
      batteryVoltage: 13.9,
      rpm: 730,
      throttlePct: 13,
      mafGps: 2.7,
      fuelFlowLph: 0.81,
      dtcs: []
    },
    todayTripsCount: 6,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.04,
    ooiScore: 81.8
  },
  {
    id: 'NT-014',
    plateNumber: 'NAI 1055',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2025,
    driverCode: 'DRV-14',
    driverName: 'Diego Silang',
    phone: '0917-555-0114',
    status: 'Under Maintenance',
    coords: [14.2052, 121.1610],
    locationName: 'Ninong’s Calamba Workshop (Bay 2)',
    speed: 0,
    heading: 0,
    fuelLevel: 40,
    dailyDistanceKm: 0,
    operatingHours: 0,
    idleDurationMin: 0,
    odometerKm: 41200,
    distanceSincePmsKm: 11200, // Past due!
    pmsIntervalKm: 10000,
    ccsScore: 56,
    ccsBadge: 'Critical',
    telemetry: {
      coolantTempC: 102,
      engineLoadPct: 35,
      shortTermTrimPct: 12.0,
      longTermTrimPct: 15.5,
      batteryVoltage: 13.0,
      rpm: 0,
      throttlePct: 0,
      mafGps: 0,
      fuelFlowLph: 0,
      dtcs: ['P0420'] // Catalyst system efficiency
    },
    todayTripsCount: 0,
    todayRemittance: 0,
    remittanceStatus: 'Maintenance Waiver',
    fciToday: 1.28,
    ooiScore: 59.5
  },
  {
    id: 'NT-015',
    plateNumber: 'NAI 1056',
    model: 'Toyota Vios 1.3E Dual VVT-i',
    year: 2025,
    driverCode: 'DRV-15',
    driverName: 'Francisco Dagohoy',
    phone: '0917-555-0115',
    status: 'Active',
    coords: [14.2180, 121.1480],
    locationName: 'Calamba Real Crossing',
    speed: 28,
    heading: 60,
    fuelLevel: 60,
    dailyDistanceKm: 138.2,
    operatingHours: 8.1,
    idleDurationMin: 50,
    odometerKm: 23800,
    distanceSincePmsKm: 5800,
    pmsIntervalKm: 10000,
    ccsScore: 83,
    ccsBadge: 'Good',
    telemetry: {
      coolantTempC: 88,
      engineLoadPct: 29,
      shortTermTrimPct: 3.2,
      longTermTrimPct: 3.8,
      batteryVoltage: 13.9,
      rpm: 1420,
      throttlePct: 23,
      mafGps: 4.8,
      fuelFlowLph: 1.26,
      dtcs: []
    },
    todayTripsCount: 10,
    todayRemittance: 800,
    remittanceStatus: 'Paid',
    fciToday: 1.02,
    ooiScore: 84.1
  }
];

// Reconstructed Travel Paths for Leaflet Polylines
export const UNIT_TRAVEL_PATHS = {
  'NT-001': [
    [14.2104, 121.1552], // SM Calamba
    [14.2052, 121.1610],
    [14.1953, 121.1402], // Turbina
    [14.2268, 121.1274], // Mayapa
    [14.2750, 121.1250], // Cabuyao
    [14.3050, 121.1020], // Santa Rosa
    [14.3218, 121.0503], // Southwoods
    [14.2104, 121.1552]  // Return to Calamba
  ],
  'NT-002': [
    [14.2104, 121.1552],
    [14.2268, 121.1274],
    [14.2750, 121.1250],
    [14.2850, 121.0850]
  ],
  'NT-003': [
    [14.3050, 121.1020],
    [14.3150, 121.0750],
    [14.3218, 121.0503]
  ],
  'NT-004': [
    [14.2104, 121.1552], // SM Calamba
    [14.1980, 121.1750],
    [14.1834, 121.1962], // Pansol
    [14.1755, 121.2185], // Bukal
    [14.1672, 121.2421]  // Los Baños
  ],
  'NT-005': [
    [14.2052, 121.1610],
    [14.1953, 121.1402]
  ],
  'NT-006': [
    [14.1834, 121.1962],
    [14.1755, 121.2185],
    [14.1672, 121.2421]
  ],
  'NT-008': [
    [14.2104, 121.1552],
    [14.2268, 121.1274]
  ]
};

// Helper to parse "HH:MM" into minutes from midnight
export function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const parts = timeStr.split(':').map(Number);
  return (parts[0] || 0) * 60 + (parts[1] || 0);
}

// Operational Shift Time Windows for Dynamic Bottleneck & Congestion Modeling (Presets)
export const TIME_OF_DAY_PRESETS = [
  {
    id: 'morning-rush',
    label: 'Morning Peak',
    startTime: '06:00',
    endTime: '09:30',
    description: 'SLEX northbound commuter rush, factory shifts & Calamba crossing school queues'
  },
  {
    id: 'midday',
    label: 'Midday Commercial',
    startTime: '11:00',
    endTime: '14:00',
    description: 'Commercial logistics, delivery van unloading & mall terminal passenger turnover'
  },
  {
    id: 'evening-rush',
    label: 'Evening Rush',
    startTime: '16:30',
    endTime: '20:30',
    description: 'Heavy return congestion towards Laguna residential subdivisions, Turbina & Pansol'
  },
  {
    id: 'all-day',
    label: 'Full Day (24h)',
    startTime: '00:00',
    endTime: '23:59',
    description: 'All 24 hours of operational trajectory logs across the Calamba operating region'
  }
];

export const TIME_OF_DAY_WINDOWS = TIME_OF_DAY_PRESETS; // Alias for backward compatibility

// Master Catalog of Dynamically Detected Bottlenecks (Generated from Fleet STPS / GPS Telemetry & Traffic Ingestion)
export const DYNAMIC_BOTTLENECK_CATALOG = [
  {
    id: 'bn-calamba-crossing',
    name: 'Calamba Crossing / Real St.',
    label: 'Calamba Crossing Transit Junction',
    corridorZone: 'Manila South Rd & Chipeco Ave',
    coords: [14.2120, 121.1575],
    radiusMeters: 450,
    activeIntervals: [['06:00', '09:30'], ['16:30', '20:30']],
    intensity: 'critical',
    avgRouteVariancePct: 38,
    avgSpeedKmh: 7.2,
    avgDwellSec: 145,
    avgStationaryMinPerKm: 3.8,
    idleFuelBurnLph: 1.42,
    affectedUnits: ['NT-001', 'NT-004', 'NT-008'],
    clusterDensityPings: 64,
    sourceType: 'fleet-stps',
    detectionSource: 'Fleet STPS Kinematic Clustering',
    description: 'Critical public transit merge and passenger staging creating dense stop-and-go queue delays.'
  },
  {
    id: 'bn-turbina-interchange',
    name: 'Turbina Transit Interchange',
    label: 'Turbina Bus Interchange & SLEX Merge',
    corridorZone: 'Pan-Philippine Hwy / SLEX Calamba Tollway',
    coords: [14.1953, 121.1402],
    radiusMeters: 550,
    activeIntervals: [['06:00', '10:00'], ['16:00', '21:30'], ['22:00', '04:00']],
    intensity: 'critical',
    avgRouteVariancePct: 34,
    avgSpeedKmh: 9.4,
    avgDwellSec: 160,
    avgStationaryMinPerKm: 3.4,
    idleFuelBurnLph: 1.30,
    affectedUnits: ['NT-005', 'NT-008', 'NT-011'],
    clusterDensityPings: 82,
    sourceType: 'fleet-stps',
    detectionSource: 'Fleet STPS Kinematic Clustering',
    description: 'Provincial bus queues and SLEX Calamba Tollway merge; longest fleet idle duration per shift.'
  },
  {
    id: 'bn-mayapa-slex-feeder',
    name: 'Mayapa SLEX Feeder Checkpoint',
    label: 'Mayapa Feeder to SLEX Canlubang',
    corridorZone: 'Mayapa-Canlubang Cadre Rd',
    coords: [14.2268, 121.1274],
    radiusMeters: 480,
    activeIntervals: [['06:00', '14:30'], ['16:30', '20:30']],
    intensity: 'high',
    avgRouteVariancePct: 29,
    avgSpeedKmh: 11.2,
    avgDwellSec: 95,
    avgStationaryMinPerKm: 2.3,
    idleFuelBurnLph: 1.08,
    affectedUnits: ['NT-001', 'NT-002', 'NT-014'],
    clusterDensityPings: 52,
    sourceType: 'traffic-api',
    detectionSource: 'Traffic Ingestion API (TomTom Feed)',
    description: 'Heavy industrial freight trucks and commuter traffic accessing SLEX Canlubang/Mayapa entry ramp.'
  },
  {
    id: 'bn-pansol-strip',
    name: 'Pansol Hot Springs Corridor',
    label: 'Pansol National Highway Resort Strip',
    corridorZone: 'Calamba-Santa Cruz-Famy Hwy',
    coords: [14.1834, 121.1962],
    radiusMeters: 500,
    activeIntervals: [['09:00', '22:00']],
    intensity: 'critical',
    avgRouteVariancePct: 41,
    avgSpeedKmh: 8.5,
    avgDwellSec: 180,
    avgStationaryMinPerKm: 3.6,
    idleFuelBurnLph: 1.35,
    affectedUnits: ['NT-004', 'NT-006', 'NT-012'],
    clusterDensityPings: 76,
    sourceType: 'fleet-stps',
    detectionSource: 'Fleet STPS Kinematic Clustering',
    description: 'Narrow two-lane highway pinch point saturated with resort turn-ins and weekend leisure queues.'
  },
  {
    id: 'bn-bucal-bypass',
    name: 'Bucal Bypass Intersection',
    label: 'Bucal Coastal Junction',
    corridorZone: 'Bucal National Rd & Bypass Link',
    coords: [14.1755, 121.2185],
    radiusMeters: 420,
    activeIntervals: [['06:30', '09:30'], ['16:30', '20:30']],
    intensity: 'moderate',
    avgRouteVariancePct: 22,
    avgSpeedKmh: 14.2,
    avgDwellSec: 75,
    avgStationaryMinPerKm: 1.9,
    idleFuelBurnLph: 0.95,
    affectedUnits: ['NT-004', 'NT-006'],
    clusterDensityPings: 41,
    sourceType: 'traffic-api',
    detectionSource: 'Traffic Ingestion API (OpenTraffic Feed)',
    description: 'Coastal curve intersection merging traffic between Calamba bypass and Los Baños.'
  },
  {
    id: 'bn-los-banos-uplb',
    name: 'Los Baños UPLB Junction',
    label: 'Los Baños Crossing (College / Anos)',
    corridorZone: 'National Hwy & Lopez Ave',
    coords: [14.1672, 121.2421],
    radiusMeters: 460,
    activeIntervals: [['11:30', '13:30'], ['16:30', '21:00']],
    intensity: 'high',
    avgRouteVariancePct: 26,
    avgSpeedKmh: 12.0,
    avgDwellSec: 88,
    avgStationaryMinPerKm: 2.2,
    idleFuelBurnLph: 1.05,
    affectedUnits: ['NT-004', 'NT-006'],
    clusterDensityPings: 47,
    sourceType: 'traffic-api',
    detectionSource: 'Traffic Ingestion API (HERE Mobility Feed)',
    description: 'Heavy pedestrian and university jeepney friction leading to queue delays during class dismissal hours.'
  },
  {
    id: 'bn-canlubang-industrial',
    name: 'Canlubang Industrial Gate',
    label: 'Canlubang Industrial Link Rd',
    corridorZone: 'Silangan Exit & Industrial Expressway',
    coords: [14.2480, 121.1080],
    radiusMeters: 420,
    activeIntervals: [['06:00', '10:00'], ['11:00', '14:00']],
    intensity: 'moderate',
    avgRouteVariancePct: 23,
    avgSpeedKmh: 14.5,
    avgDwellSec: 68,
    avgStationaryMinPerKm: 1.8,
    idleFuelBurnLph: 0.92,
    affectedUnits: ['NT-002', 'NT-010'],
    clusterDensityPings: 38,
    sourceType: 'fleet-stps',
    detectionSource: 'Fleet STPS Kinematic Clustering',
    description: 'Heavy container delivery trailer staging and industrial park shift worker transit congestion.'
  },
  {
    id: 'bn-halang-crossing',
    name: 'Halang Commercial Junction',
    label: 'Halang National Highway Corridor',
    corridorZone: 'National Hwy & Halang Brgy Rd',
    coords: [14.2005, 121.1710],
    radiusMeters: 380,
    activeIntervals: [['11:00', '14:30'], ['17:00', '20:30']],
    intensity: 'moderate',
    avgRouteVariancePct: 19,
    avgSpeedKmh: 15.1,
    avgDwellSec: 62,
    avgStationaryMinPerKm: 1.6,
    idleFuelBurnLph: 0.88,
    affectedUnits: ['NT-001', 'NT-008'],
    clusterDensityPings: 32,
    sourceType: 'traffic-api',
    detectionSource: 'Traffic Ingestion API (TomTom Feed)',
    description: 'Commercial mall and restaurant strip egress with delivery van curb interference.'
  },
  {
    id: 'bn-cabuyao-town-center',
    name: 'Cabuyao Town Arch Intersection',
    label: 'Cabuyao Poblacion Crossing',
    corridorZone: 'Manila South Rd & J.P. Rizal St',
    coords: [14.2750, 121.1250],
    radiusMeters: 400,
    activeIntervals: [['06:00', '14:00'], ['16:00', '20:00']],
    intensity: 'high',
    avgRouteVariancePct: 27,
    avgSpeedKmh: 11.8,
    avgDwellSec: 110,
    avgStationaryMinPerKm: 2.4,
    idleFuelBurnLph: 1.02,
    affectedUnits: ['NT-002', 'NT-013'],
    clusterDensityPings: 44,
    sourceType: 'fleet-stps',
    detectionSource: 'Fleet STPS Kinematic Clustering',
    description: 'Tricycle terminal queue friction and narrow legacy street grid slowing highway transit.'
  },
  {
    id: 'bn-southwoods-toll',
    name: 'Southwoods Tollway Exit Plaza',
    label: 'Southwoods SLEX Exit & Roundabout',
    corridorZone: 'SLEX Southwoods Interchange & Biñan Link',
    coords: [14.3218, 121.0503],
    radiusMeters: 440,
    activeIntervals: [['16:30', '21:00'], ['09:00', '21:00']],
    intensity: 'moderate',
    avgRouteVariancePct: 18,
    avgSpeedKmh: 14.8,
    avgDwellSec: 55,
    avgStationaryMinPerKm: 1.5,
    idleFuelBurnLph: 0.85,
    affectedUnits: ['NT-001', 'NT-003'],
    clusterDensityPings: 36,
    sourceType: 'traffic-api',
    detectionSource: 'Traffic Ingestion API (OpenTraffic Feed)',
    description: 'RFID lane deceleration and Southwoods Mall access roundabout volume peaks.'
  }
];

// Helper: Dynamically detect and filter bottlenecks based on customizable time, speed drop, dwell time, severity, and sources
export function getDynamicallyDetectedBottlenecks({
  startTime = '06:00',
  endTime = '21:00',
  speedThresholdKmh = 20,
  minDwellSec = 30,
  severityFilter = 'all',
  includeFleet = true,
  includeApi = true
} = {}) {
  const queryStartMin = parseTimeToMinutes(startTime);
  const queryEndMin = parseTimeToMinutes(endTime);

  return DYNAMIC_BOTTLENECK_CATALOG.filter(bn => {
    // Source filter
    if (bn.sourceType === 'fleet-stps' && !includeFleet) return false;
    if (bn.sourceType === 'traffic-api' && !includeApi) return false;

    // Time window overlap check
    const overlapsTime = !startTime || !endTime || bn.activeIntervals.some(([iStart, iEnd]) => {
      const iStartMin = parseTimeToMinutes(iStart);
      const iEndMin = parseTimeToMinutes(iEnd);
      return queryStartMin <= iEndMin && queryEndMin >= iStartMin;
    });
    if (!overlapsTime) return false;

    // Kinematic speed filter
    if (bn.avgSpeedKmh > speedThresholdKmh) return false;

    // Stationary dwell time filter
    if (bn.avgDwellSec < minDwellSec) return false;

    // Severity filter
    if (severityFilter !== 'all' && bn.intensity !== severityFilter) return false;

    return true;
  });
}

// Backward-compatible export
export const CONGESTION_HOTSPOTS = getDynamicallyDetectedBottlenecks({ startTime: '06:00', endTime: '22:00' });

// Comprehensive Real-World Location Directory (Google Maps / OpenStreetMap Snapped Landmarks in Laguna & CALABARZON)
export const GOOGLE_MAPS_LOCATIONS = [
  {
    id: 'sm-calamba',
    name: 'SM City Calamba',
    address: 'National Hwy, Brgy. Real, Calamba City, Laguna',
    coords: [14.2104, 121.1552],
    category: 'Commercial Mall & Central Terminal',
    popularOrigin: true
  },
  {
    id: 'calamba-crossing',
    name: 'Calamba Central Crossing Terminal',
    address: 'Chipeco Ave & Manila South Rd, Calamba City, Laguna',
    coords: [14.2120, 121.1575],
    category: 'Public Transit Terminal',
    popularOrigin: true
  },
  {
    id: 'turbina-terminal',
    name: 'Turbina Transit Interchange',
    address: 'Pan-Philippine Hwy, Turbina, Calamba City, Laguna',
    coords: [14.1953, 121.1402],
    category: 'Regional Bus Interchange',
    popularOrigin: true
  },
  {
    id: 'ninongs-depot',
    name: 'Ninong’s Main Office & Fleet Depot',
    address: 'National Hwy, Brgy. Parian, Calamba City, Laguna',
    coords: [14.2052, 121.1610],
    category: 'Fleet Operations HQ',
    popularOrigin: true
  },
  {
    id: 'southwoods-mall',
    name: 'Southwoods Mall (Biñan)',
    address: 'Southwoods Blvd, Biñan, Laguna',
    coords: [14.3218, 121.0503],
    category: 'Lifestyle Mall & Terminal',
    popularDestination: true
  },
  {
    id: 'uplb-gate',
    name: 'UPLB Campus Gate (Los Baños)',
    address: 'Lopez Ave, Los Baños, Laguna',
    coords: [14.1672, 121.2421],
    category: 'University Campus',
    popularDestination: true
  },
  {
    id: 'pansol-resorts',
    name: 'Pansol Hot Springs Resort Strip',
    address: 'Calamba-Santa Cruz Rd, Pansol, Calamba City',
    coords: [14.1834, 121.1962],
    category: 'Tourism & Resorts',
    popularDestination: true
  },
  {
    id: 'bucal-junction',
    name: 'Bucal Junction & Bypass Connector',
    address: 'Bucal Coastal Highway, Calamba City, Laguna',
    coords: [14.1755, 121.2185],
    category: 'Arterial Junction',
    popularDestination: false
  },
  {
    id: 'canlubang-industrial',
    name: 'Canlubang Industrial Estate',
    address: 'Silangan Exit Link, Canlubang, Calamba City',
    coords: [14.2480, 121.1080],
    category: 'Industrial Park',
    popularDestination: true
  },
  {
    id: 'cabuyao-poblacion',
    name: 'Cabuyao City Center (Poblacion)',
    address: 'Manila South Rd, Cabuyao City, Laguna',
    coords: [14.2750, 121.1250],
    category: 'City Center & Market',
    popularDestination: true
  },
  {
    id: 'santa-rosa-complex',
    name: 'Santa Rosa Commercial Complex',
    address: 'Balibago, Santa Rosa City, Laguna',
    coords: [14.3050, 121.1020],
    category: 'Commercial Hub & Terminal',
    popularDestination: true
  },
  {
    id: 'nuvali-solenad',
    name: 'Nuvali Solenad Mall',
    address: 'Santa Rosa - Tagaytay Rd, Santa Rosa, Laguna',
    coords: [14.2450, 121.0620],
    category: 'Commercial Mall',
    popularDestination: true
  },
  {
    id: 'mayapa-checkpoint',
    name: 'Mayapa SLEX Feeder Checkpoint',
    address: 'Mayapa-Canlubang Cadre Rd, Calamba City',
    coords: [14.2268, 121.1274],
    category: 'Expressway Interchange',
    popularDestination: false
  },
  {
    id: 'halang-junction',
    name: 'Halang Junction',
    address: 'National Hwy & Halang Rd, Calamba City',
    coords: [14.2005, 121.1710],
    category: 'Intersection',
    popularDestination: false
  },
  {
    id: 'starmall-alabang',
    name: 'Starmall Alabang Regional Terminal',
    address: 'Alabang-Zapote Rd, Muntinlupa, Metro Manila',
    coords: [14.4170, 121.0450],
    category: 'Metropolitan Terminal',
    popularDestination: true
  }
];

// Exact Haversine Distance helper (km)
export function getDistanceKm(coord1, coord2) {
  if (!coord1 || !coord2) return 0;
  const R = 6371;
  const dLat = (coord2[0] - coord1[0]) * Math.PI / 180;
  const dLon = (coord2[1] - coord1[1]) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(coord1[0] * Math.PI / 180) * Math.cos(coord2[0] * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Find bottlenecks that directly intersect the route's road path
export function findIntersectingBottlenecks(polylineCoords, bottleneckCatalog = DYNAMIC_BOTTLENECK_CATALOG) {
  if (!polylineCoords || polylineCoords.length === 0) return [];
  
  return bottleneckCatalog.filter(bn => {
    const bufferKm = (bn.radiusMeters || 450) / 1000;
    // Check if any point on the route polyline comes within the bottleneck's buffer radius
    return polylineCoords.some(pt => getDistanceKm(pt, bn.coords) <= bufferKm);
  });
}

// High-Fidelity Road Network Graph Nodes for Offline / Zero-Latency Fallback
// Guarantees all trajectories snap to real highways and streets without cutting across water/terrain
const ROAD_NETWORK_NODES = {
  turbina: [14.1953, 121.1402],
  smCalamba: [14.2104, 121.1552],
  crossing: [14.2120, 121.1575],
  parian: [14.2052, 121.1610],
  halang: [14.2005, 121.1710],
  pansolResorts: [14.1834, 121.1962],
  bucalJunction: [14.1755, 121.2185],
  losBanosGate: [14.1672, 121.2421],
  mayapaSlex: [14.2268, 121.1274],
  canlubangSilangan: [14.2480, 121.1080],
  cabuyaoHighway: [14.2750, 121.1250],
  cabuyaoSlex: [14.2810, 121.0920],
  santaRosaHighway: [14.3050, 121.1020],
  santaRosaSlex: [14.3040, 121.0720],
  binanHighway: [14.3180, 121.0750],
  southwoodsSlex: [14.3218, 121.0503]
};

// Generates high-fidelity, road-following routes between any arbitrary Origin and Destination
export function generateRoadSnappedRoutes(originCoords, destCoords, originName = 'Origin', destName = 'Destination') {
  const straightDistKm = getDistanceKm(originCoords, destCoords);
  const isSouthwoodsCorridor = destCoords[0] > 14.28 || originCoords[0] > 14.28;
  const isLosBanosCorridor = destCoords[1] > 121.18 || originCoords[1] > 121.18;

  // Route 1: Expressway / Fastest corridor
  let polyline1 = [];
  let via1 = '';
  let toll1 = 0;
  
  if (isSouthwoodsCorridor) {
    polyline1 = [
      originCoords,
      ROAD_NETWORK_NODES.smCalamba,
      ROAD_NETWORK_NODES.mayapaSlex,
      ROAD_NETWORK_NODES.canlubangSilangan,
      ROAD_NETWORK_NODES.cabuyaoSlex,
      ROAD_NETWORK_NODES.santaRosaSlex,
      ROAD_NETWORK_NODES.southwoodsSlex,
      destCoords
    ];
    via1 = 'Via SLEX (Expressway - RFID)';
    toll1 = 60.00;
  } else if (isLosBanosCorridor) {
    polyline1 = [
      originCoords,
      ROAD_NETWORK_NODES.smCalamba,
      ROAD_NETWORK_NODES.halang,
      ROAD_NETWORK_NODES.pansolResorts,
      ROAD_NETWORK_NODES.bucalJunction,
      ROAD_NETWORK_NODES.losBanosGate,
      destCoords
    ];
    via1 = 'Via Pansol National Highway';
    toll1 = 0.00;
  } else {
    polyline1 = [
      originCoords,
      ROAD_NETWORK_NODES.turbina,
      ROAD_NETWORK_NODES.mayapaSlex,
      ROAD_NETWORK_NODES.cabuyaoSlex,
      destCoords
    ];
    via1 = 'Via SLEX / Arterial Link';
    toll1 = 45.00;
  }

  // Route 2: National Highway Alternative
  let polyline2 = [];
  let via2 = '';
  if (isSouthwoodsCorridor) {
    polyline2 = [
      originCoords,
      ROAD_NETWORK_NODES.crossing,
      ROAD_NETWORK_NODES.parian,
      [14.2450, 121.1350],
      ROAD_NETWORK_NODES.cabuyaoHighway,
      ROAD_NETWORK_NODES.santaRosaHighway,
      ROAD_NETWORK_NODES.binanHighway,
      destCoords
    ];
    via2 = 'Via Manila South Road (National Highway)';
  } else if (isLosBanosCorridor) {
    polyline2 = [
      originCoords,
      ROAD_NETWORK_NODES.smCalamba,
      [14.1920, 121.1820],
      ROAD_NETWORK_NODES.bucalJunction,
      ROAD_NETWORK_NODES.losBanosGate,
      destCoords
    ];
    via2 = 'Via Bucal Bypass & Coastal Connector';
  } else {
    polyline2 = [
      originCoords,
      ROAD_NETWORK_NODES.crossing,
      ROAD_NETWORK_NODES.cabuyaoHighway,
      destCoords
    ];
    via2 = 'Via National Highway Direct';
  }

  // Route 3: Arterial / Bypass Alternative
  const polyline3 = [
    originCoords,
    ROAD_NETWORK_NODES.turbina,
    ROAD_NETWORK_NODES.mayapaSlex,
    ROAD_NETWORK_NODES.canlubangSilangan,
    destCoords
  ];
  const via3 = 'Via Turbina Bypass & Commercial Link';

  const rawRoutes = [
    { id: 'custom-rte-1', via: via1, polyline: polyline1, toll: toll1, speedKmh: 55 },
    { id: 'custom-rte-2', via: via2, polyline: polyline2, toll: 0, speedKmh: 30 },
    { id: 'custom-rte-3', via: via3, polyline: polyline3, toll: Math.round(toll1 * 0.7), speedKmh: 42 }
  ];

  return rawRoutes.map((r, idx) => {
    // Calculate total polyline distance
    let dist = 0;
    for (let i = 0; i < r.polyline.length - 1; i++) {
      dist += getDistanceKm(r.polyline[i], r.polyline[i + 1]);
    }
    const distanceKm = +(Math.max(dist, straightDistKm * 1.15)).toFixed(1);
    
    // Find intersecting dynamic bottlenecks along this exact path
    const traversedBns = findIntersectingBottlenecks(r.polyline);
    const combinedDelayVariance = traversedBns.reduce((sum, b) => sum + b.avgRouteVariancePct, 0);
    const totalDwellMin = +(traversedBns.reduce((sum, b) => sum + (b.avgDwellSec / 60), 0)).toFixed(1);

    // Free-flow time + bottleneck delay
    const baseTravelTimeMin = Math.round((distanceKm / r.speedKmh) * 60);
    const avgTravelTimeMin = Math.round(baseTravelTimeMin * (1 + (combinedDelayVariance / 100) * 0.65));
    const stationaryTimeMin = Math.max(3.5, totalDwellMin || (idx === 1 ? 22 : 6));

    // Fuel calculation according to thesis model:
    // Baseline consumption ~ 7.4 L / 100 km on Vios 1.3 Dual VVT-i
    const expectedFuelLiters = +(distanceKm * 0.072).toFixed(2);
    const measuredFuelLiters = +(expectedFuelLiters * (1 + (combinedDelayVariance / 100) * 0.72)).toFixed(2);
    const fuelCostPhp = +(measuredFuelLiters * FUEL_PRICE_PER_LITER).toFixed(2);
    const routeFci = +(measuredFuelLiters / expectedFuelLiters).toFixed(2);

    let efficiencyRating = 'Highly Efficient';
    if (routeFci > 1.22) efficiencyRating = 'Congestion Inefficient';
    else if (routeFci > 1.05) efficiencyRating = 'Optimal Alternative';

    const notes = traversedBns.length > 0 
      ? `Traverses ${traversedBns.length} active bottleneck(s): ${traversedBns.map(b => b.name).join(', ')}. Est. idle delay: +${stationaryTimeMin} min.`
      : `Free-flow corridor with sustained ${r.speedKmh} km/h crawl speed. Minimal idle fuel penalty.`;

    return {
      id: `${r.id}-${Date.now()}`,
      corridor: `${originName} to ${destName}`,
      via: r.via,
      distanceKm: distanceKm,
      avgTravelTimeMin: avgTravelTimeMin,
      stationaryTimeMin: stationaryTimeMin,
      measuredFuelLiters: measuredFuelLiters,
      expectedFuelLiters: expectedFuelLiters,
      fuelCostPhp: fuelCostPhp,
      routeFci: routeFci,
      efficiencyRating: efficiencyRating,
      tollCostPhp: r.toll,
      intersectingBottlenecks: traversedBns.map(b => b.id),
      polyline: r.polyline,
      notes: notes
    };
  });
}

// Client-Side Turn-by-Turn Driving Route Engine (Attempts OSRM free routing, falls back cleanly to road graph)
export async function calculateFreeTurnByTurnRoutes(originCoords, destCoords, originName = 'Origin', destName = 'Destination') {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${originCoords[1]},${originCoords[0]};${destCoords[1]},${destCoords[0]}?overview=full&geometries=geojson&alternatives=true&steps=false`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.routes && data.routes.length > 0) {
        return data.routes.map((r, idx) => {
          // OSRM GeoJSON format: [lon, lat] -> convert to Leaflet [lat, lon]
          const polyline = r.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
          const distanceKm = +(r.distance / 1000).toFixed(1);
          
          const traversedBns = findIntersectingBottlenecks(polyline);
          const combinedDelayVariance = traversedBns.reduce((sum, b) => sum + b.avgRouteVariancePct, 0);
          const totalDwellMin = +(traversedBns.reduce((sum, b) => sum + (b.avgDwellSec / 60), 0)).toFixed(1);

          const baseDurationMin = Math.round(r.duration / 60);
          const avgTravelTimeMin = Math.round(baseDurationMin * (1 + (combinedDelayVariance / 100) * 0.65));
          const stationaryTimeMin = Math.max(3.0, totalDwellMin || (idx === 0 ? 4.5 : 18.0));

          const expectedFuelLiters = +(distanceKm * 0.072).toFixed(2);
          const measuredFuelLiters = +(expectedFuelLiters * (1 + (combinedDelayVariance / 100) * 0.72)).toFixed(2);
          const fuelCostPhp = +(measuredFuelLiters * FUEL_PRICE_PER_LITER).toFixed(2);
          const routeFci = +(measuredFuelLiters / expectedFuelLiters).toFixed(2);

          let efficiencyRating = 'Highly Efficient';
          if (routeFci > 1.22) efficiencyRating = 'Congestion Inefficient';
          else if (routeFci > 1.05) efficiencyRating = 'Optimal Alternative';

          const viaNames = [
            'Via Primary Expressway / Arterial',
            'Via Secondary National Highway',
            'Via Local Bypass Corridor'
          ];

          return {
            id: `osrm-rte-${idx}-${Date.now()}`,
            corridor: `${originName} to ${destName}`,
            via: viaNames[idx] || `Route Option ${idx + 1}`,
            distanceKm: distanceKm,
            avgTravelTimeMin: avgTravelTimeMin,
            stationaryTimeMin: stationaryTimeMin,
            measuredFuelLiters: measuredFuelLiters,
            expectedFuelLiters: expectedFuelLiters,
            fuelCostPhp: fuelCostPhp,
            routeFci: routeFci,
            efficiencyRating: efficiencyRating,
            tollCostPhp: idx === 0 ? 55.00 : 0.00,
            intersectingBottlenecks: traversedBns.map(b => b.id),
            polyline: polyline,
            notes: traversedBns.length > 0 
              ? `Turn-by-turn road path passes through ${traversedBns.length} active bottleneck(s): ${traversedBns.map(b => b.name).join(', ')}.`
              : 'Direct road route adhering to local highway and street geometry with free-flowing traffic.'
          };
        });
      }
    }
  } catch {
    // Graceful offline fallback
  }

  // Road graph fallback if OSRM is unreachable or offline
  return generateRoadSnappedRoutes(originCoords, destCoords, originName, destName);
}

// Selectable Service Corridors for Comparative Route Analysis
export const SERVICE_CORRIDORS = [
  {
    id: 'corridor-calamba-southwoods',
    name: 'SM Calamba to Southwoods Mall (Biñan)',
    origin: 'SM City Calamba',
    originCoords: [14.2104, 121.1552],
    destination: 'Southwoods Mall (Biñan)',
    destinationCoords: [14.3218, 121.0503],
    routes: generateRoadSnappedRoutes([14.2104, 121.1552], [14.3218, 121.0503], 'SM City Calamba', 'Southwoods Mall (Biñan)')
  },
  {
    id: 'corridor-calamba-losbanos',
    name: 'SM Calamba to Los Baños (UPLB Campus)',
    origin: 'SM City Calamba',
    originCoords: [14.2104, 121.1552],
    destination: 'UPLB Campus Gate (Los Baños)',
    destinationCoords: [14.1672, 121.2421],
    routes: generateRoadSnappedRoutes([14.2104, 121.1552], [14.1672, 121.2421], 'SM City Calamba', 'UPLB Campus Gate')
  },
  {
    id: 'corridor-turbina-santarosa',
    name: 'Turbina Interchange to Santa Rosa Complex',
    origin: 'Turbina Transit Interchange',
    originCoords: [14.1953, 121.1402],
    destination: 'Santa Rosa Commercial Complex',
    destinationCoords: [14.3050, 121.1020],
    routes: generateRoadSnappedRoutes([14.1953, 121.1402], [14.3050, 121.1020], 'Turbina Transit Interchange', 'Santa Rosa Complex')
  },
  {
    id: 'corridor-depot-cabuyao',
    name: 'Ninong’s Main Depot to Cabuyao Town Proper',
    origin: 'Ninong’s Main Office & Fleet Depot',
    originCoords: [14.2052, 121.1610],
    destination: 'Cabuyao City Center (Poblacion)',
    destinationCoords: [14.2750, 121.1250],
    routes: generateRoadSnappedRoutes([14.2052, 121.1610], [14.2750, 121.1250], 'Ninong’s Depot', 'Cabuyao Poblacion')
  }
];

// Flat array of all routes across all corridors for backward compatibility
export const COMPARATIVE_ROUTES = SERVICE_CORRIDORS.flatMap(c => c.routes);

// Completed Trips for RNN Fuel Performance Auditor
export const COMPLETED_TRIPS_AUDITOR = [
  {
    tripId: 'TRP-1081',
    vehicleId: 'NT-001',
    driverCode: 'DRV-01',
    driverName: 'Reynaldo Cruz',
    trajectory: 'SM Calamba -> Cabuyao -> Southwoods Mall',
    originId: 'sm-calamba',
    destId: 'southwoods-mall',
    focusBottleneckId: 'bn-calamba-crossing',
    startTime: '2026-11-04 06:15',
    endTime: '2026-11-04 07:05',
    distanceKm: 25.4,
    durationMin: 50,
    measuredFuelL: 2.12,
    expectedFuelL: 2.08,
    fuelDeltaPct: 1.9,
    fuelCostPhp: 174.90,
    actualFci: 0.99,
    expectedFci: 0.98,
    exceeds15Pct: false,
    stpsActivities: { mobileSec: 2540, stationarySec: 460 },
    dominantHotspot: 'None (SLEX Corridor)'
  },
  {
    tripId: 'TRP-1082',
    vehicleId: 'NT-004',
    driverCode: 'DRV-04',
    driverName: 'Pedro Penduko',
    trajectory: 'SM Calamba -> Pansol -> Bukal -> Los Baños',
    originId: 'sm-calamba',
    destId: 'uplb-gate',
    focusBottleneckId: 'bn-pansol-strip',
    startTime: '2026-11-04 07:30',
    endTime: '2026-11-04 08:35',
    distanceKm: 16.2,
    durationMin: 65,
    measuredFuelL: 1.95,
    expectedFuelL: 1.52,
    fuelDeltaPct: 28.3, // > 15% Flag!
    fuelCostPhp: 160.88,
    actualFci: 1.38,
    expectedFci: 1.08,
    exceeds15Pct: true,
    stpsActivities: { mobileSec: 1850, stationarySec: 2050 },
    dominantHotspot: 'Pansol + Bukal Choke Points'
  },
  {
    tripId: 'TRP-1083',
    vehicleId: 'NT-002',
    driverCode: 'DRV-02',
    driverName: 'Juan Dela Cruz',
    trajectory: 'Southwoods Mall -> Santa Rosa -> Calamba Real',
    originId: 'southwoods-mall',
    destId: 'sm-calamba',
    focusBottleneckId: 'bn-calamba-crossing',
    startTime: '2026-11-04 08:10',
    endTime: '2026-11-04 09:12',
    distanceKm: 27.8,
    durationMin: 62,
    measuredFuelL: 2.45,
    expectedFuelL: 2.30,
    fuelDeltaPct: 6.5,
    fuelCostPhp: 202.13,
    actualFci: 1.05,
    expectedFci: 0.99,
    exceeds15Pct: false,
    stpsActivities: { mobileSec: 2820, stationarySec: 900 },
    dominantHotspot: 'Mayapa Junction'
  },
  {
    tripId: 'TRP-1084',
    vehicleId: 'NT-008',
    driverCode: 'DRV-08',
    driverName: 'Apolinario Mabini',
    phone: '0917-555-0108',
    trajectory: 'Turbina Interchange -> Canlubang -> Mayapa',
    originId: 'turbina-terminal',
    destId: 'mayapa-checkpoint',
    focusBottleneckId: 'bn-turbina-interchange',
    startTime: '2026-11-04 08:45',
    endTime: '2026-11-04 09:30',
    distanceKm: 14.5,
    durationMin: 45,
    measuredFuelL: 1.72,
    expectedFuelL: 1.42,
    fuelDeltaPct: 21.1, // > 15% Flag!
    fuelCostPhp: 141.90,
    actualFci: 1.35,
    expectedFci: 1.11,
    exceeds15Pct: true,
    stpsActivities: { mobileSec: 1420, stationarySec: 1280 },
    dominantHotspot: 'Turbina Interchange Queue'
  },
  {
    tripId: 'TRP-1085',
    vehicleId: 'NT-003',
    driverCode: 'DRV-03',
    driverName: 'Maria Santos',
    trajectory: 'Southwoods Mall -> Biñan Centro -> Carmona Exit',
    originId: 'southwoods-mall',
    destId: 'cabuyao-poblacion',
    focusBottleneckId: 'bn-calamba-crossing',
    startTime: '2026-11-04 09:15',
    endTime: '2026-11-04 09:55',
    distanceKm: 18.2,
    durationMin: 40,
    measuredFuelL: 1.48,
    expectedFuelL: 1.45,
    fuelDeltaPct: 2.1,
    fuelCostPhp: 122.10,
    actualFci: 0.95,
    expectedFci: 0.93,
    exceeds15Pct: false,
    stpsActivities: { mobileSec: 2020, stationarySec: 380 },
    dominantHotspot: 'None'
  },
  {
    tripId: 'TRP-1086',
    vehicleId: 'NT-012',
    driverCode: 'DRV-12',
    driverName: 'Marcelo Del Pilar',
    trajectory: 'SM Calamba -> Palo Alto -> Mayapa',
    originId: 'sm-calamba',
    destId: 'mayapa-checkpoint',
    focusBottleneckId: 'bn-mayapa-slex-feeder',
    startTime: '2026-11-04 10:00',
    endTime: '2026-11-04 10:52',
    distanceKm: 15.6,
    durationMin: 52,
    measuredFuelL: 1.82,
    expectedFuelL: 1.54,
    fuelDeltaPct: 18.2, // > 15% Flag!
    fuelCostPhp: 150.15,
    actualFci: 1.25,
    expectedFci: 1.06,
    exceeds15Pct: true,
    stpsActivities: { mobileSec: 1680, stationarySec: 1440 },
    dominantHotspot: 'Mayapa Feeder'
  },
  {
    tripId: 'TRP-1087',
    vehicleId: 'NT-006',
    driverCode: 'DRV-06',
    driverName: 'Jose Rizal',
    trajectory: 'Los Baños -> Bay Junction -> Calamba Real',
    originId: 'uplb-gate',
    destId: 'sm-calamba',
    focusBottleneckId: 'bn-bucal-bypass',
    startTime: '2026-11-04 10:30',
    endTime: '2026-11-04 11:20',
    distanceKm: 21.0,
    durationMin: 50,
    measuredFuelL: 1.78,
    expectedFuelL: 1.75,
    fuelDeltaPct: 1.7,
    fuelCostPhp: 146.85,
    actualFci: 0.99,
    expectedFci: 0.97,
    exceeds15Pct: false,
    stpsActivities: { mobileSec: 2450, stationarySec: 550 },
    dominantHotspot: 'Los Baños'
  },
  {
    tripId: 'TRP-1088',
    vehicleId: 'NT-011',
    driverCode: 'DRV-11',
    driverName: 'Gabriela Silang',
    trajectory: 'Santa Rosa Complex -> Tagaytay-Sta Rosa Rd -> Calamba',
    originId: 'santa-rosa-complex',
    destId: 'sm-calamba',
    focusBottleneckId: 'bn-calamba-crossing',
    startTime: '2026-11-04 11:00',
    endTime: '2026-11-04 11:55',
    distanceKm: 22.4,
    durationMin: 55,
    measuredFuelL: 1.88,
    expectedFuelL: 1.84,
    fuelDeltaPct: 2.2,
    fuelCostPhp: 155.10,
    actualFci: 0.97,
    expectedFci: 0.95,
    exceeds15Pct: false,
    stpsActivities: { mobileSec: 2600, stationarySec: 700 },
    dominantHotspot: 'None'
  }
];

// Fuel Optimization Suggestions Cards
export const FUEL_OPTIMIZATION_SUGGESTIONS = [
  {
    id: 'sug-1',
    title: 'Excessive Terminal Stationary Idling',
    location: 'Turbina Interchange Terminal',
    priority: 'High',
    impact: 'Estimated fuel saving: 3.8 L/shift (₱313.50/day)',
    message: 'Telemetry logs reveal NT-005 and NT-008 sustained >110 minutes of idling with A/C active while waiting for passenger bookings. Advise drivers to switch engine off during queues exceeding 15 minutes as noted in operator guidelines.',
    category: 'Driver Behavior'
  },
  {
    id: 'sug-2',
    title: 'Pansol Hotspot Delay Rerouting',
    location: 'Pansol Corridor (Calamba -> Los Baños)',
    priority: 'High',
    impact: 'Estimated trip fuel saving: 0.43 L/trip (18% reduction)',
    message: 'Trips TRP-1082 and TRP-1086 experienced severe stop-and-go delays along National Highway. Utilizing the Bucal-Pansol bypass route reduces stationary crawl duration by ~16 minutes per journey.',
    category: 'Route Optimization'
  },
  {
    id: 'sug-3',
    title: 'Eco-Mode Disengagement Mitigation',
    location: 'Mayapa SLEX Feeder & Turbina Highway',
    priority: 'Medium',
    impact: 'Reduces high-RPM transient burn by 12%',
    message: 'Unit NT-004 logged 14 aggressive acceleration bursts (>3,200 RPM, throttle >60%) causing Eco-mode disengagement. Driver coaching on progressive throttle application will restore baseline fuel index.',
    category: 'Driver Eco-Driving'
  },
  {
    id: 'sug-4',
    title: 'Pre-emptive Air Filter & Spark Plug Inspection',
    location: 'Workshop Bay / NT-004 & NT-007',
    priority: 'High',
    impact: 'Restores engine thermal load to normal 80-105°C band',
    message: 'Persistent long-term fuel trim deviation (+11.2%) and elevated idle engine load on NT-004 indicates restricted intake air flow. Cleaning the air filter and inspecting spark plugs will eliminate combustion inefficiency.',
    category: 'Preventive Maintenance'
  }
];

// Recharts: Expected vs Actual Trip Fuel (Liters) with STPS Decomposition
export const EXPECTED_VS_ACTUAL_FUEL_CHART = [
  { 
    trip: 'TRP-1081', 
    unitId: 'NT-001',
    driver: 'Reynaldo Cruz',
    corridor: 'Calamba ➔ Southwoods',
    expectedLiters: 2.08, 
    actualLiters: 2.12, 
    threshold15: 2.39,
    kineticLiters: 1.82,
    idleLiters: 0.30,
    idleMinutes: 8,
    distanceKm: 25.4, 
    deltaPct: 1.9,
    wastedFuelL: 0.04,
    wastedPhp: 3.54,
    cumulativeWastedPhp: 3.54,
    fci: 0.99,
    exceeds: false 
  },
  { 
    trip: 'TRP-1082', 
    unitId: 'NT-004',
    driver: 'Pedro Penduko',
    corridor: 'Calamba ➔ Los Baños (Pansol)',
    expectedLiters: 1.52, 
    actualLiters: 1.95, 
    threshold15: 1.75,
    kineticLiters: 1.15,
    idleLiters: 0.80,
    idleMinutes: 34,
    distanceKm: 16.2, 
    deltaPct: 28.3,
    wastedFuelL: 0.43,
    wastedPhp: 38.06,
    cumulativeWastedPhp: 41.60,
    fci: 1.38,
    exceeds: true 
  },
  { 
    trip: 'TRP-1083', 
    unitId: 'NT-002',
    driver: 'Juan Dela Cruz',
    corridor: 'Southwoods ➔ Calamba',
    expectedLiters: 2.30, 
    actualLiters: 2.45, 
    threshold15: 2.65,
    kineticLiters: 2.10,
    idleLiters: 0.35,
    idleMinutes: 15,
    distanceKm: 27.8, 
    deltaPct: 6.5,
    wastedFuelL: 0.15,
    wastedPhp: 13.28,
    cumulativeWastedPhp: 54.88,
    fci: 1.05,
    exceeds: false 
  },
  { 
    trip: 'TRP-1084', 
    unitId: 'NT-004',
    driver: 'Pedro Penduko',
    corridor: 'Los Baños ➔ Calamba Crossing',
    expectedLiters: 1.42, 
    actualLiters: 1.72, 
    threshold15: 1.63,
    kineticLiters: 1.08,
    idleLiters: 0.64,
    idleMinutes: 27,
    distanceKm: 14.5, 
    deltaPct: 21.1,
    wastedFuelL: 0.30,
    wastedPhp: 26.55,
    cumulativeWastedPhp: 81.43,
    fci: 1.35,
    exceeds: true 
  },
  { 
    trip: 'TRP-1085', 
    unitId: 'NT-001',
    driver: 'Reynaldo Cruz',
    corridor: 'SM Calamba ➔ Turbina ➔ Mayapa',
    expectedLiters: 1.45, 
    actualLiters: 1.48, 
    threshold15: 1.67,
    kineticLiters: 1.25,
    idleLiters: 0.23,
    idleMinutes: 10,
    distanceKm: 18.2, 
    deltaPct: 2.1,
    wastedFuelL: 0.03,
    wastedPhp: 2.66,
    cumulativeWastedPhp: 84.09,
    fci: 0.95,
    exceeds: false 
  },
  { 
    trip: 'TRP-1086', 
    unitId: 'NT-008',
    driver: 'Apolinario Mabini',
    corridor: 'Turbina ➔ Calamba Real (Peak)',
    expectedLiters: 1.54, 
    actualLiters: 1.82, 
    threshold15: 1.77,
    kineticLiters: 1.18,
    idleLiters: 0.64,
    idleMinutes: 28,
    distanceKm: 15.6, 
    deltaPct: 18.2,
    wastedFuelL: 0.28,
    wastedPhp: 24.78,
    cumulativeWastedPhp: 108.87,
    fci: 1.25,
    exceeds: true 
  },
  { 
    trip: 'TRP-1087', 
    unitId: 'NT-003',
    driver: 'Maria Santos',
    corridor: 'SM Calamba ➔ Southwoods Mall',
    expectedLiters: 1.75, 
    actualLiters: 1.78, 
    threshold15: 2.01,
    kineticLiters: 1.52,
    idleLiters: 0.26,
    idleMinutes: 11,
    distanceKm: 21.0, 
    deltaPct: 1.7,
    wastedFuelL: 0.03,
    wastedPhp: 2.66,
    cumulativeWastedPhp: 111.53,
    fci: 0.99,
    exceeds: false 
  },
  { 
    trip: 'TRP-1088', 
    unitId: 'NT-002',
    driver: 'Juan Dela Cruz',
    corridor: 'Southwoods ➔ Cabuyao ➔ Calamba',
    expectedLiters: 1.84, 
    actualLiters: 1.88, 
    threshold15: 2.12,
    kineticLiters: 1.60,
    idleLiters: 0.28,
    idleMinutes: 12,
    distanceKm: 22.4, 
    deltaPct: 2.2,
    wastedFuelL: 0.04,
    wastedPhp: 3.54,
    cumulativeWastedPhp: 115.07,
    fci: 0.97,
    exceeds: false 
  }
];

// 7-Day Rolling Fleet Fuel Efficiency & Waste Trend (Oct 29 - Nov 04)
export const PAST_7_DAYS_FUEL_AUDIT = [
  {
    trip: 'Wed Oct 29',
    period: 'Wed Oct 29',
    expectedLiters: 208.5,
    actualLiters: 214.2,
    threshold15: 239.8,
    kineticLiters: 178.2,
    idleLiters: 36.0,
    wastedFuelL: 5.7,
    wastedPhp: 504.45,
    cumulativeWastedPhp: 504.45,
    fci: 1.03,
    tripsCount: 112,
    exceedingCount: 6,
    dominantDelay: 'Turbina Interchg (24m avg)',
    exceeds: false
  },
  {
    trip: 'Thu Oct 30',
    period: 'Thu Oct 30',
    expectedLiters: 218.4,
    actualLiters: 226.8,
    threshold15: 251.2,
    kineticLiters: 186.0,
    idleLiters: 40.8,
    wastedFuelL: 8.4,
    wastedPhp: 743.40,
    cumulativeWastedPhp: 1247.85,
    fci: 1.04,
    tripsCount: 118,
    exceedingCount: 9,
    dominantDelay: 'Calamba Crossing (28m avg)',
    exceeds: false
  },
  {
    trip: 'Fri Oct 31',
    period: 'Fri Oct 31',
    expectedLiters: 236.0,
    actualLiters: 262.0,
    threshold15: 271.4,
    kineticLiters: 194.5,
    idleLiters: 67.5,
    wastedFuelL: 26.0,
    wastedPhp: 2301.00,
    cumulativeWastedPhp: 3548.85,
    fci: 1.11,
    tripsCount: 125,
    exceedingCount: 22,
    dominantDelay: 'Pansol Weekend Eve (62m avg)',
    exceeds: false
  },
  {
    trip: 'Sat Nov 01',
    period: 'Sat Nov 01',
    expectedLiters: 242.0,
    actualLiters: 288.5,
    threshold15: 278.3,
    kineticLiters: 198.0,
    idleLiters: 90.5,
    wastedFuelL: 46.5,
    wastedPhp: 4115.25,
    cumulativeWastedPhp: 7664.10,
    fci: 1.19,
    tripsCount: 130,
    exceedingCount: 38,
    dominantDelay: 'Pansol + Los Baños Holiday Peak (88m avg)',
    exceeds: true // > 15% fleet excess!
  },
  {
    trip: 'Sun Nov 02',
    period: 'Sun Nov 02',
    expectedLiters: 224.0,
    actualLiters: 248.6,
    threshold15: 257.6,
    kineticLiters: 188.4,
    idleLiters: 60.2,
    wastedFuelL: 24.6,
    wastedPhp: 2177.10,
    cumulativeWastedPhp: 9841.20,
    fci: 1.11,
    tripsCount: 122,
    exceedingCount: 18,
    dominantDelay: 'Pansol Return Traffic (54m avg)',
    exceeds: false
  },
  {
    trip: 'Mon Nov 03',
    period: 'Mon Nov 03',
    expectedLiters: 212.0,
    actualLiters: 221.5,
    threshold15: 243.8,
    kineticLiters: 182.5,
    idleLiters: 39.0,
    wastedFuelL: 9.5,
    wastedPhp: 840.75,
    cumulativeWastedPhp: 10681.95,
    fci: 1.04,
    tripsCount: 115,
    exceedingCount: 8,
    dominantDelay: 'Mayapa SLEX feeder (22m avg)',
    exceeds: false
  },
  {
    trip: 'Tue Nov 04',
    period: 'Tue Nov 04 (Today)',
    expectedLiters: 215.2,
    actualLiters: 228.5,
    threshold15: 247.5,
    kineticLiters: 184.2,
    idleLiters: 44.3,
    wastedFuelL: 13.3,
    wastedPhp: 1181.00,
    cumulativeWastedPhp: 11862.95,
    fci: 1.06,
    tripsCount: 116,
    exceedingCount: 11,
    dominantDelay: 'Pansol + Bucal Bypass (38m avg)',
    exceeds: false
  }
];

// 30-Day Longitudinal Operational Audit (Monthly Progression)
export const PAST_30_DAYS_FUEL_AUDIT = [
  {
    trip: 'Wk 1 (Oct 8-14)',
    period: 'Week 1 (Oct 8-14)',
    expectedLiters: 1480,
    actualLiters: 1746,
    threshold15: 1702,
    kineticLiters: 1270,
    idleLiters: 476,
    wastedFuelL: 266,
    wastedPhp: 23541,
    cumulativeWastedPhp: 23541,
    fci: 1.18,
    bypassAdoptionPct: 24,
    exceeds: true,
    dominantDelay: 'National Highway Gridlock'
  },
  {
    trip: 'Wk 2 (Oct 15-21)',
    period: 'Week 2 (Oct 15-21)',
    expectedLiters: 1510,
    actualLiters: 1721,
    threshold15: 1736,
    kineticLiters: 1315,
    idleLiters: 406,
    wastedFuelL: 211,
    wastedPhp: 18673,
    cumulativeWastedPhp: 42214,
    fci: 1.14,
    bypassAdoptionPct: 46,
    exceeds: false,
    dominantDelay: 'Morning Peak Crossing'
  },
  {
    trip: 'Wk 3 (Oct 22-28)',
    period: 'Week 3 (Oct 22-28)',
    expectedLiters: 1495,
    actualLiters: 1630,
    threshold15: 1719,
    kineticLiters: 1320,
    idleLiters: 310,
    wastedFuelL: 135,
    wastedPhp: 11947,
    cumulativeWastedPhp: 54161,
    fci: 1.09,
    bypassAdoptionPct: 68,
    exceeds: false,
    dominantDelay: 'Turbina Rerouting Active'
  },
  {
    trip: 'Wk 4 (Oct 29-Nov 4)',
    period: 'Week 4 (Oct 29-Nov 4)',
    expectedLiters: 1526,
    actualLiters: 1608,
    threshold15: 1755,
    kineticLiters: 1352,
    idleLiters: 256,
    wastedFuelL: 82,
    wastedPhp: 7257,
    cumulativeWastedPhp: 61418,
    fci: 1.05,
    bypassAdoptionPct: 85,
    exceeds: false,
    dominantDelay: 'Full Eco-Corridor Deployed'
  }
];

// 7-Day Boundary Remittance Logs (₱800 / day)
export const RENTAL_REMITTANCE_LOGS = [
  { id: 'rem-1', date: '2026-11-04', unitId: 'NT-001', driverCode: 'DRV-01', driverName: 'Reynaldo Cruz', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 142.4, activeHours: 8.5, remittancePerKm: 5.62, remittancePerHour: 94.12, notes: 'Full boundary remitted on time' },
  { id: 'rem-2', date: '2026-11-04', unitId: 'NT-002', driverCode: 'DRV-02', driverName: 'Juan Dela Cruz', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 188.6, activeHours: 9.2, remittancePerKm: 4.24, remittancePerHour: 86.96, notes: 'Full boundary remitted' },
  { id: 'rem-3', date: '2026-11-04', unitId: 'NT-003', driverCode: 'DRV-03', driverName: 'Maria Santos', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 125.1, activeHours: 7.8, remittancePerKm: 6.39, remittancePerHour: 102.56, notes: 'Full boundary remitted' },
  { id: 'rem-4', date: '2026-11-04', unitId: 'NT-004', driverCode: 'DRV-04', driverName: 'Pedro Penduko', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 98.4, activeHours: 7.5, remittancePerKm: 8.13, remittancePerHour: 106.67, notes: 'Full boundary remitted' },
  { id: 'rem-5', date: '2026-11-04', unitId: 'NT-005', driverCode: 'DRV-05', driverName: 'Andres Bonifacio', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 110.2, activeHours: 6.5, remittancePerKm: 7.26, remittancePerHour: 123.08, notes: 'Full boundary remitted' },
  { id: 'rem-6', date: '2026-11-04', unitId: 'NT-006', driverCode: 'DRV-06', driverName: 'Jose Rizal', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 135.0, activeHours: 8.0, remittancePerKm: 5.93, remittancePerHour: 100.00, notes: 'Full boundary remitted' },
  { id: 'rem-7', date: '2026-11-04', unitId: 'NT-007', driverCode: 'DRV-07', driverName: 'Emilio Aguinaldo', amountPaid: 0, expectedAmount: 0, status: 'Maintenance Waiver', distanceKm: 0.0, activeHours: 0.0, remittancePerKm: 0.00, remittancePerHour: 0.00, notes: 'Unit under unscheduled PMS in Calamba Workshop (Bay 1)' },
  { id: 'rem-8', date: '2026-11-04', unitId: 'NT-008', driverCode: 'DRV-08', driverName: 'Apolinario Mabini', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 162.3, activeHours: 8.8, remittancePerKm: 4.93, remittancePerHour: 90.91, notes: 'Full boundary remitted' },
  { id: 'rem-9', date: '2026-11-04', unitId: 'NT-009', driverCode: 'DRV-09', driverName: 'Antonio Luna', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 148.9, activeHours: 8.2, remittancePerKm: 5.37, remittancePerHour: 97.56, notes: 'Full boundary remitted' },
  { id: 'rem-10', date: '2026-11-04', unitId: 'NT-010', driverCode: 'DRV-10', driverName: 'Melchora Aquino', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 92.5, activeHours: 6.2, remittancePerKm: 8.65, remittancePerHour: 129.03, notes: 'Full boundary remitted' },
  { id: 'rem-11', date: '2026-11-04', unitId: 'NT-011', driverCode: 'DRV-11', driverName: 'Gabriela Silang', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 172.4, activeHours: 9.0, remittancePerKm: 4.64, remittancePerHour: 88.89, notes: 'Full boundary remitted' },
  { id: 'rem-12', date: '2026-11-04', unitId: 'NT-012', driverCode: 'DRV-12', driverName: 'Marcelo Del Pilar', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 114.7, activeHours: 7.2, remittancePerKm: 6.97, remittancePerHour: 111.11, notes: 'Full boundary remitted' },
  { id: 'rem-13', date: '2026-11-04', unitId: 'NT-013', driverCode: 'DRV-13', driverName: 'Graciano Lopez Jaena', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 85.0, activeHours: 5.8, remittancePerKm: 9.41, remittancePerHour: 137.93, notes: 'Full boundary remitted' },
  { id: 'rem-14', date: '2026-11-04', unitId: 'NT-014', driverCode: 'DRV-14', driverName: 'Diego Silang', amountPaid: 0, expectedAmount: 0, status: 'Maintenance Waiver', distanceKm: 0.0, activeHours: 0.0, remittancePerKm: 0.00, remittancePerHour: 0.00, notes: 'Unit under scheduled PMS (Bay 2)' },
  { id: 'rem-15', date: '2026-11-04', unitId: 'NT-015', driverCode: 'DRV-15', driverName: 'Francisco Dagohoy', amountPaid: 800, expectedAmount: 800, status: 'Paid', distanceKm: 138.2, activeHours: 8.1, remittancePerKm: 5.79, remittancePerHour: 98.77, notes: 'Full boundary remitted' }
];

// Driver Eco-Driving Scorecard
export const DRIVER_ECO_SCORECARD = [
  { driverCode: 'DRV-01', name: 'Reynaldo Cruz', unitId: 'NT-001', avgRpm: 1620, ecoDisengagementsPer100Km: 4.2, avgJerkIntensity: 1.15, idleDurationMin: 64, ecoGrade: 'A', scorePct: 91 },
  { driverCode: 'DRV-02', name: 'Juan Dela Cruz', unitId: 'NT-002', avgRpm: 1980, ecoDisengagementsPer100Km: 8.5, avgJerkIntensity: 1.48, idleDurationMin: 42, ecoGrade: 'B+', scorePct: 84 },
  { driverCode: 'DRV-03', name: 'Maria Santos', unitId: 'NT-003', avgRpm: 1540, ecoDisengagementsPer100Km: 2.8, avgJerkIntensity: 0.95, idleDurationMin: 55, ecoGrade: 'A+', scorePct: 96 },
  { driverCode: 'DRV-04', name: 'Pedro Penduko', unitId: 'NT-004', avgRpm: 2350, ecoDisengagementsPer100Km: 14.8, avgJerkIntensity: 2.10, idleDurationMin: 85, ecoGrade: 'C', scorePct: 68 },
  { driverCode: 'DRV-05', name: 'Andres Bonifacio', unitId: 'NT-005', avgRpm: 1710, ecoDisengagementsPer100Km: 5.1, avgJerkIntensity: 1.20, idleDurationMin: 110, ecoGrade: 'B', scorePct: 79 },
  { driverCode: 'DRV-06', name: 'Jose Rizal', unitId: 'NT-006', avgRpm: 1680, ecoDisengagementsPer100Km: 4.5, avgJerkIntensity: 1.18, idleDurationMin: 48, ecoGrade: 'A', scorePct: 90 },
  { driverCode: 'DRV-08', name: 'Apolinario Mabini', unitId: 'NT-008', avgRpm: 1840, ecoDisengagementsPer100Km: 6.9, avgJerkIntensity: 1.34, idleDurationMin: 52, ecoGrade: 'B+', scorePct: 85 },
  { driverCode: 'DRV-09', name: 'Antonio Luna', unitId: 'NT-009', avgRpm: 1790, ecoDisengagementsPer100Km: 6.2, avgJerkIntensity: 1.28, idleDurationMin: 46, ecoGrade: 'A-', scorePct: 88 },
  { driverCode: 'DRV-10', name: 'Melchora Aquino', unitId: 'NT-010', avgRpm: 1650, ecoDisengagementsPer100Km: 3.9, avgJerkIntensity: 1.08, idleDurationMin: 98, ecoGrade: 'B', scorePct: 82 },
  { driverCode: 'DRV-11', name: 'Gabriela Silang', unitId: 'NT-011', avgRpm: 1580, ecoDisengagementsPer100Km: 3.2, avgJerkIntensity: 1.02, idleDurationMin: 40, ecoGrade: 'A+', scorePct: 94 },
  { driverCode: 'DRV-12', name: 'Marcelo Del Pilar', unitId: 'NT-012', avgRpm: 2120, ecoDisengagementsPer100Km: 11.4, avgJerkIntensity: 1.82, idleDurationMin: 68, ecoGrade: 'C+', scorePct: 73 },
  { driverCode: 'DRV-13', name: 'Graciano Lopez Jaena', unitId: 'NT-013', avgRpm: 1730, ecoDisengagementsPer100Km: 5.4, avgJerkIntensity: 1.22, idleDurationMin: 102, ecoGrade: 'B', scorePct: 80 },
  { driverCode: 'DRV-15', name: 'Francisco Dagohoy', unitId: 'NT-015', avgRpm: 1750, ecoDisengagementsPer100Km: 5.8, avgJerkIntensity: 1.25, idleDurationMin: 50, ecoGrade: 'B+', scorePct: 85 }
];

// Operational Optimization Index (OOI) by Unit for Charts
// Operational Optimization Index (OOI) by Unit for Charts
export const OOI_BY_UNIT_CHART = [
  { 
    unit: 'NT-001', 
    ooi: 88.5, 
    fuelEfficiency: 92, 
    carCondition: 86, 
    utilization: 88, 
    rentalReturn: 100, 
    ptsFuel: 23.0, 
    ptsCondition: 21.5, 
    ptsUtil: 22.0, 
    ptsRental: 25.0, 
    driverName: 'Reynaldo Cruz', 
    plateNumber: 'NAI 1042', 
    status: 'Optimal', 
    dragFactor: 'Nominal baseline (LT fuel trim +3.4%)',
    monthlyCostDragPhp: 850
  },
  { 
    unit: 'NT-002', 
    ooi: 81.2, 
    fuelEfficiency: 82, 
    carCondition: 78, 
    utilization: 92, 
    rentalReturn: 100, 
    ptsFuel: 20.5, 
    ptsCondition: 19.5, 
    ptsUtil: 23.0, 
    ptsRental: 25.0, 
    driverName: 'Juan Dela Cruz', 
    plateNumber: 'NAI 1043', 
    status: 'Optimal', 
    dragFactor: 'Approaching PMS window (200 km remaining)',
    monthlyCostDragPhp: 1950
  },
  { 
    unit: 'NT-003', 
    ooi: 91.0, 
    fuelEfficiency: 95, 
    carCondition: 92, 
    utilization: 86, 
    rentalReturn: 100, 
    ptsFuel: 23.8, 
    ptsCondition: 23.0, 
    ptsUtil: 21.5, 
    ptsRental: 25.0, 
    driverName: 'Maria Santos', 
    plateNumber: 'NAI 1044', 
    status: 'Optimal', 
    dragFactor: 'Fleet benchmark leader (0 DTCs, 0.95 FCI)',
    monthlyCostDragPhp: 0
  },
  { 
    unit: 'NT-004', 
    ooi: 72.8, 
    fuelEfficiency: 68, 
    carCondition: 71, 
    utilization: 78, 
    rentalReturn: 100, 
    ptsFuel: 17.0, 
    ptsCondition: 17.8, 
    ptsUtil: 19.5, 
    ptsRental: 25.0, 
    driverName: 'Pedro Penduko', 
    plateNumber: 'NAI 1045', 
    status: 'Moderate', 
    dragFactor: 'Active DTC P0171 (Lean) & +11.2% LT Fuel Trim',
    monthlyCostDragPhp: 4850
  },
  { 
    unit: 'NT-005', 
    ooi: 83.4, 
    fuelEfficiency: 85, 
    carCondition: 84, 
    utilization: 72, 
    rentalReturn: 100, 
    ptsFuel: 21.2, 
    ptsCondition: 21.0, 
    ptsUtil: 18.0, 
    ptsRental: 25.0, 
    driverName: 'Jose Rizal', 
    plateNumber: 'NAI 1046', 
    status: 'Optimal', 
    dragFactor: 'Slightly reduced shift hours (6.5 hrs active)',
    monthlyCostDragPhp: 1400
  },
  { 
    unit: 'NT-006', 
    ooi: 87.2, 
    fuelEfficiency: 89, 
    carCondition: 89, 
    utilization: 84, 
    rentalReturn: 100, 
    ptsFuel: 22.2, 
    ptsCondition: 22.2, 
    ptsUtil: 21.0, 
    ptsRental: 25.0, 
    driverName: 'Andres Bonifacio', 
    plateNumber: 'NAI 1047', 
    status: 'Optimal', 
    dragFactor: 'Minor Pansol corridor transit delay',
    monthlyCostDragPhp: 950
  },
  { 
    unit: 'NT-007', 
    ooi: 58.0, 
    fuelEfficiency: 52, 
    carCondition: 54, 
    utilization: 0, 
    rentalReturn: 0, 
    ptsFuel: 13.0, 
    ptsCondition: 13.5, 
    ptsUtil: 0.0, 
    ptsRental: 0.0, 
    driverName: 'Unassigned (Shop)', 
    plateNumber: 'NAI 1048', 
    status: 'Action Required', 
    dragFactor: 'In workshop: Front brake pad replacement & caliper overhaul',
    monthlyCostDragPhp: 18400
  },
  { 
    unit: 'NT-008', 
    ooi: 86.8, 
    fuelEfficiency: 87, 
    carCondition: 88, 
    utilization: 88, 
    rentalReturn: 100, 
    ptsFuel: 21.8, 
    ptsCondition: 22.0, 
    ptsUtil: 22.0, 
    ptsRental: 25.0, 
    driverName: 'Apolinario Mabini', 
    plateNumber: 'NAI 1049', 
    status: 'Optimal', 
    dragFactor: 'Eco-driving compliance score 88%',
    monthlyCostDragPhp: 900
  },
  { 
    unit: 'NT-009', 
    ooi: 84.9, 
    fuelEfficiency: 84, 
    carCondition: 85, 
    utilization: 86, 
    rentalReturn: 100, 
    ptsFuel: 21.0, 
    ptsCondition: 21.2, 
    ptsUtil: 21.5, 
    ptsRental: 25.0, 
    driverName: 'Emilio Aguinaldo', 
    plateNumber: 'NAI 1050', 
    status: 'Optimal', 
    dragFactor: 'Regular Calamba Proper route pacing',
    monthlyCostDragPhp: 1250
  },
  { 
    unit: 'NT-010', 
    ooi: 80.5, 
    fuelEfficiency: 81, 
    carCondition: 82, 
    utilization: 70, 
    rentalReturn: 100, 
    ptsFuel: 20.2, 
    ptsCondition: 20.5, 
    ptsUtil: 17.5, 
    ptsRental: 25.0, 
    driverName: 'Antonio Luna', 
    plateNumber: 'NAI 1051', 
    status: 'Optimal', 
    dragFactor: 'Turbina terminal congestion dwell (22 min)',
    monthlyCostDragPhp: 2100
  },
  { 
    unit: 'NT-011', 
    ooi: 89.4, 
    fuelEfficiency: 94, 
    carCondition: 90, 
    utilization: 90, 
    rentalReturn: 100, 
    ptsFuel: 23.5, 
    ptsCondition: 22.5, 
    ptsUtil: 22.5, 
    ptsRental: 25.0, 
    driverName: 'Marcelo del Pilar', 
    plateNumber: 'NAI 1052', 
    status: 'Optimal', 
    dragFactor: 'Consistent highway bypass route execution',
    monthlyCostDragPhp: 350
  },
  { 
    unit: 'NT-012', 
    ooi: 77.1, 
    fuelEfficiency: 74, 
    carCondition: 76, 
    utilization: 76, 
    rentalReturn: 100, 
    ptsFuel: 18.5, 
    ptsCondition: 19.0, 
    ptsUtil: 19.0, 
    ptsRental: 25.0, 
    driverName: 'Melchora Aquino', 
    plateNumber: 'NAI 1053', 
    status: 'Moderate', 
    dragFactor: 'High RPM events & recurring rapid acceleration',
    monthlyCostDragPhp: 3750
  },
  { 
    unit: 'NT-013', 
    ooi: 81.8, 
    fuelEfficiency: 82, 
    carCondition: 84, 
    utilization: 68, 
    rentalReturn: 100, 
    ptsFuel: 20.5, 
    ptsCondition: 21.0, 
    ptsUtil: 17.0, 
    ptsRental: 25.0, 
    driverName: 'Graciano Lopez', 
    plateNumber: 'NAI 1054', 
    status: 'Optimal', 
    dragFactor: 'Split shift hours with 2.5h midday downtime',
    monthlyCostDragPhp: 1800
  },
  { 
    unit: 'NT-014', 
    ooi: 59.5, 
    fuelEfficiency: 56, 
    carCondition: 56, 
    utilization: 0, 
    rentalReturn: 0, 
    ptsFuel: 14.0, 
    ptsCondition: 14.0, 
    ptsUtil: 0.0, 
    ptsRental: 0.0, 
    driverName: 'Unassigned (Shop)', 
    plateNumber: 'NAI 1055', 
    status: 'Action Required', 
    dragFactor: 'In workshop: Alternator charging diagnosis & battery replacement',
    monthlyCostDragPhp: 17200
  },
  { 
    unit: 'NT-015', 
    ooi: 84.1, 
    fuelEfficiency: 85, 
    carCondition: 83, 
    utilization: 82, 
    rentalReturn: 100, 
    ptsFuel: 21.2, 
    ptsCondition: 20.8, 
    ptsUtil: 20.5, 
    ptsRental: 25.0, 
    driverName: 'Francisco Dagohoy', 
    plateNumber: 'NAI 1056', 
    status: 'Optimal', 
    dragFactor: 'Low idling, steady 1,750 RPM average',
    monthlyCostDragPhp: 1350
  }
];

// Past 7 Days Rolling OOI Fleet Trend
export const PAST_7_DAYS_OOI_TREND = [
  { 
    unit: 'Thu',
    day: 'Thu (Oct 29)', 
    label: 'Thu', 
    ooi: 85.2, 
    fuelEfficiency: 88, 
    carCondition: 84, 
    utilization: 87, 
    rentalReturn: 100, 
    ptsFuel: 22.0, 
    ptsCondition: 21.0, 
    ptsUtil: 21.8, 
    ptsRental: 25.0, 
    fci: 1.08, 
    status: 'Optimal',
    dragFactor: 'Standard weekday dispatch with 80% units in optimal tier',
    monthlyCostDragPhp: 3800
  },
  { 
    unit: 'Fri',
    day: 'Fri (Oct 30)', 
    label: 'Fri', 
    ooi: 83.8, 
    fuelEfficiency: 82, 
    carCondition: 83, 
    utilization: 90, 
    rentalReturn: 96, 
    ptsFuel: 20.5, 
    ptsCondition: 20.8, 
    ptsUtil: 22.5, 
    ptsRental: 24.0, 
    fci: 1.12, 
    status: 'Optimal',
    dragFactor: 'Afternoon commuter rush generated route slowdowns along Calamba Real',
    monthlyCostDragPhp: 5400
  },
  { 
    unit: 'Sat',
    day: 'Sat (Oct 31)', 
    label: 'Sat', 
    ooi: 80.4, 
    fuelEfficiency: 74, 
    carCondition: 81, 
    utilization: 92, 
    rentalReturn: 88, 
    ptsFuel: 18.5, 
    ptsCondition: 20.2, 
    ptsUtil: 23.0, 
    ptsRental: 22.0, 
    fci: 1.15, 
    status: 'Optimal',
    dragFactor: 'Weekend resort influx triggered heavy idling in Pansol; fuel efficiency fell to 74%',
    monthlyCostDragPhp: 10200
  },
  { 
    unit: 'Sun',
    day: 'Sun (Nov 01)', 
    label: 'Sun', 
    ooi: 79.2, 
    fuelEfficiency: 71, 
    carCondition: 81, 
    utilization: 89, 
    rentalReturn: 88, 
    ptsFuel: 17.8, 
    ptsCondition: 20.2, 
    ptsUtil: 22.2, 
    ptsRental: 22.0, 
    fci: 1.18, 
    status: 'Moderate',
    dragFactor: 'Peak tourist departure gridlock; weekly OOI dipped below 80 target to 79.2',
    monthlyCostDragPhp: 12100
  },
  { 
    unit: 'Mon',
    day: 'Mon (Nov 02)', 
    label: 'Mon', 
    ooi: 84.1, 
    fuelEfficiency: 85, 
    carCondition: 83, 
    utilization: 84, 
    rentalReturn: 96, 
    ptsFuel: 21.2, 
    ptsCondition: 20.8, 
    ptsUtil: 21.0, 
    ptsRental: 24.0, 
    fci: 1.06, 
    status: 'Optimal',
    dragFactor: 'Weekday reset with eco-routing bypass guidance recovering fleet OOI',
    monthlyCostDragPhp: 4100
  },
  { 
    unit: 'Tue',
    day: 'Tue (Nov 03)', 
    label: 'Tue', 
    ooi: 85.8, 
    fuelEfficiency: 88, 
    carCondition: 84, 
    utilization: 86, 
    rentalReturn: 100, 
    ptsFuel: 22.0, 
    ptsCondition: 21.0, 
    ptsUtil: 21.5, 
    ptsRental: 25.0, 
    fci: 1.04, 
    status: 'Optimal',
    dragFactor: 'Maintenance turnaround completed on NT-002; fleet utilization rebounded',
    monthlyCostDragPhp: 2300
  },
  { 
    unit: 'Today',
    day: 'Today (Nov 04)', 
    label: 'Today', 
    ooi: 86.4, 
    fuelEfficiency: 90, 
    carCondition: 85, 
    utilization: 87, 
    rentalReturn: 100, 
    ptsFuel: 22.5, 
    ptsCondition: 21.2, 
    ptsUtil: 21.8, 
    ptsRental: 25.0, 
    fci: 1.02, 
    status: 'Optimal',
    dragFactor: 'High compliance across all 4 pillars; fleet OOI reaches 7-day peak of 86.4',
    monthlyCostDragPhp: 1600
  }
];

// Past 30 Days Longitudinal OOI Audit (Implementation Phases)
export const PAST_30_DAYS_OOI_AUDIT = [
  { 
    unit: 'Wk 1',
    period: 'Week 1 (Baseline)', 
    day: 'Week 1', 
    ooi: 74.2, 
    fuelEfficiency: 68, 
    carCondition: 71, 
    utilization: 76, 
    rentalReturn: 82, 
    ptsFuel: 17.0, 
    ptsCondition: 17.8, 
    ptsUtil: 19.0, 
    ptsRental: 20.5, 
    fci: 1.16, 
    status: 'Moderate',
    dragFactor: 'Pre-implementation baseline: unmonitored idling, deferred PMS, and boundary leakage',
    monthlyCostDragPhp: 76500
  },
  { 
    unit: 'Wk 2',
    period: 'Week 2 (Pilot)', 
    day: 'Week 2', 
    ooi: 78.6, 
    fuelEfficiency: 75, 
    carCondition: 76, 
    utilization: 79, 
    rentalReturn: 85, 
    ptsFuel: 18.8, 
    ptsCondition: 19.0, 
    ptsUtil: 19.8, 
    ptsRental: 21.2, 
    fci: 1.11, 
    status: 'Moderate',
    dragFactor: 'Dashboard launch: automated PMS tracking flagged 4 overdue vehicles for rapid servicing',
    monthlyCostDragPhp: 54200
  },
  { 
    unit: 'Wk 3',
    period: 'Week 3 (Intervention)', 
    day: 'Week 3', 
    ooi: 82.9, 
    fuelEfficiency: 83, 
    carCondition: 81, 
    utilization: 82, 
    rentalReturn: 92, 
    ptsFuel: 20.8, 
    ptsCondition: 20.2, 
    ptsUtil: 20.5, 
    ptsRental: 23.0, 
    fci: 1.06, 
    status: 'Optimal',
    dragFactor: 'Eco-routing guidance: driver bypass adoption reached 64%, cutting congestion idling',
    monthlyCostDragPhp: 31800
  },
  { 
    unit: 'Wk 4',
    period: 'Week 4 (Evaluation)', 
    day: 'Week 4', 
    ooi: 86.8, 
    fuelEfficiency: 89, 
    carCondition: 85, 
    utilization: 86, 
    rentalReturn: 98, 
    ptsFuel: 22.2, 
    ptsCondition: 21.2, 
    ptsUtil: 21.5, 
    ptsRental: 24.5, 
    fci: 1.03, 
    status: 'Optimal',
    dragFactor: 'Evaluation target achieved: 80% of units exceeded 80.0 OOI benchmark, saving ₱58,300/mo',
    monthlyCostDragPhp: 18200
  }
];

// Past 7 Days FCI Fleet Average Trend
export const PAST_7_DAYS_FCI_TREND = [
  { day: 'Thu (Oct 29)', fci: 1.08, benchmark: 1.00 },
  { day: 'Fri (Oct 30)', fci: 1.12, benchmark: 1.00 },
  { day: 'Sat (Oct 31)', fci: 1.15, benchmark: 1.00 },
  { day: 'Sun (Nov 01)', fci: 1.18, benchmark: 1.00 },
  { day: 'Mon (Nov 02)', fci: 1.06, benchmark: 1.00 },
  { day: 'Tue (Nov 03)', fci: 1.04, benchmark: 1.00 },
  { day: 'Today (Nov 04)', fci: 1.02, benchmark: 1.00 }
];

// Route Efficiency Congestion Stratification
export const ROUTE_EFFICIENCY_STRATIFICATION = [
  { zone: 'Highway (SLEX)', avgFci: 0.96, sharePct: 35, avgSpeed: 74 },
  { zone: 'Mayapa Feeder', avgFci: 1.14, sharePct: 18, avgSpeed: 18 },
  { zone: 'Calamba Proper', avgFci: 1.18, sharePct: 22, avgSpeed: 16 },
  { zone: 'Pansol Corridor', avgFci: 1.32, sharePct: 15, avgSpeed: 11 },
  { zone: 'Turbina Terminal', avgFci: 1.38, sharePct: 10, avgSpeed: 9 }
];

// Executive Summary Aggregate Indicators (9 Thesis Required KPIs)
export const EXECUTIVE_SUMMARY_KPIS = [
  {
    id: 'kpi-ooi',
    title: 'Fleet Operational Optimization Index (OOI)',
    value: '84.6',
    unit: '/ 100',
    variance: '+2.4%',
    varianceLabel: 'vs last week (70/15/15 target met)',
    isPositive: true,
    description: 'Composite metric of fuel efficiency, car condition, shift utilization, and rental return.'
  },
  {
    id: 'kpi-fci',
    title: 'Fleet Fuel Consumption Index (FCI)',
    value: '1.04',
    unit: 'ratio',
    variance: '-3.1%',
    varianceLabel: 'vs vehicle baseline (lower is better)',
    isPositive: true, // Lower FCI is better
    description: 'Actual completed trip fuel consumption compared against rolling vehicle baseline Bv(t).'
  },
  {
    id: 'kpi-utilization',
    title: 'Fleet Utilization Rate',
    value: '86.7%',
    unit: '',
    variance: '+4.2%',
    varianceLabel: '13 of 15 units active on road',
    isPositive: true,
    description: 'Percentage of unit-days rented and actively operating across the Calamba fleet.'
  },
  {
    id: 'kpi-pm-compliance',
    title: 'Preventive Maintenance Compliance',
    value: '93.3%',
    unit: '',
    variance: '+1.8%',
    varianceLabel: 'Completed within 10k-15k km window',
    isPositive: true,
    description: 'Adherence to oil changes, spark plug, and filter replacements performed by Operations Manager.'
  },
  {
    id: 'kpi-downtime',
    title: 'Unit Downtime Rate',
    value: '6.7%',
    unit: '',
    variance: '-1.5%',
    varianceLabel: 'Only 2 units in workshop',
    isPositive: true, // Lower downtime is better
    description: 'Percentage of unit-days unavailable due to unscheduled maintenance or mechanical failure.'
  },
  {
    id: 'kpi-collection',
    title: 'Rental Collection Rate (₱800 Boundary)',
    value: '94.2%',
    unit: '',
    variance: '+2.1%',
    varianceLabel: '₱10,400 of ₱10,400 active expected',
    isPositive: true,
    description: 'Percentage of expected daily ₱800 boundary remittances collected from active drivers.'
  },
  {
    id: 'kpi-trips',
    title: 'Total Trips Completed Today',
    value: '128',
    unit: 'trips',
    variance: '+8.5%',
    varianceLabel: 'Across 13 active units',
    isPositive: true,
    description: 'Analytical operational movement episodes reconstructed via Space-Time Path Segments.'
  },
  {
    id: 'kpi-idle',
    title: 'Average Idle Duration per Shift',
    value: '52.4',
    unit: 'mins',
    variance: '-12.8%',
    varianceLabel: 'Stationary activity reduction',
    isPositive: true, // Lower idle is better
    description: 'Mean minutes of Stationary Activities (<2 km/h for ≥30s) logged during shift operations.'
  },
  {
    id: 'kpi-alert-confirmation',
    title: 'Alert Confirmation Rate',
    value: '91.7%',
    unit: '',
    variance: '+5.0%',
    varianceLabel: '11 of 12 mechanic inspections confirmed',
    isPositive: true,
    description: 'Validation rate of Needs Attention and Critical alerts confirmed upon mechanical inspection.'
  }
];


// Resolve location robustly by ID, exact name, or partial keyword
export function resolveLocation(idOrName, fallbackQuery = '') {
  if (!idOrName && !fallbackQuery) return null;
  const queries = [idOrName, fallbackQuery].filter(Boolean);

  for (const q of queries) {
    const raw = String(q).trim().toLowerCase();
    if (!raw) continue;

    // 1. Exact ID
    const byId = GOOGLE_MAPS_LOCATIONS.find(l => l.id.toLowerCase() === raw);
    if (byId) return byId;

    // 2. Exact Name
    const byName = GOOGLE_MAPS_LOCATIONS.find(l => l.name.toLowerCase() === raw);
    if (byName) return byName;

    // 3. Keyword / Substring match
    if (raw.includes('los banos') || raw.includes('los baños') || raw.includes('uplb')) {
      const uplb = GOOGLE_MAPS_LOCATIONS.find(l => l.id === 'uplb-gate');
      if (uplb) return uplb;
    }
    if (raw.includes('southwoods')) {
      const sw = GOOGLE_MAPS_LOCATIONS.find(l => l.id === 'southwoods-mall');
      if (sw) return sw;
    }
    if (raw.includes('turbina')) {
      const turb = GOOGLE_MAPS_LOCATIONS.find(l => l.id === 'turbina-terminal');
      if (turb) return turb;
    }
    if (raw.includes('calamba') && (raw.includes('sm') || raw.includes('real'))) {
      const sm = GOOGLE_MAPS_LOCATIONS.find(l => l.id === 'sm-calamba');
      if (sm) return sm;
    }
    if (raw.includes('crossing')) {
      const cr = GOOGLE_MAPS_LOCATIONS.find(l => l.id === 'calamba-crossing');
      if (cr) return cr;
    }
    if (raw.includes('cabuyao')) {
      const cab = GOOGLE_MAPS_LOCATIONS.find(l => l.id === 'cabuyao-poblacion');
      if (cab) return cab;
    }
    if (raw.includes('santa rosa') || raw.includes('sta rosa')) {
      const sr = GOOGLE_MAPS_LOCATIONS.find(l => l.id === 'santa-rosa-complex');
      if (sr) return sr;
    }
    if (raw.includes('mayapa')) {
      const may = GOOGLE_MAPS_LOCATIONS.find(l => l.id === 'mayapa-checkpoint');
      if (may) return may;
    }

    // Normalized alphanumeric match
    const cleanQ = raw.replace(/[ñ]/g, 'n').replace(/[^a-z0-9]/g, '');
    if (cleanQ.length >= 3) {
      const bySub = GOOGLE_MAPS_LOCATIONS.find(l => {
        const cleanId = l.id.toLowerCase().replace(/[ñ]/g, 'n').replace(/[^a-z0-9]/g, '');
        const cleanN = l.name.toLowerCase().replace(/[ñ]/g, 'n').replace(/[^a-z0-9]/g, '');
        return cleanN.includes(cleanQ) || cleanQ.includes(cleanN) ||
               cleanId.includes(cleanQ) || cleanQ.includes(cleanId);
      });
      if (bySub) return bySub;
    }
  }

  return null;
}

// Resolve bottleneck robustly by ID, exact name, or partial keyword
export function resolveBottleneck(idOrName, fallbackQuery = '') {
  if (!idOrName && !fallbackQuery) return null;
  const queries = [idOrName, fallbackQuery].filter(Boolean);

  for (const q of queries) {
    const raw = String(q).trim().toLowerCase();
    if (!raw) continue;

    const byId = DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id.toLowerCase() === raw);
    if (byId) return byId;

    const byName = DYNAMIC_BOTTLENECK_CATALOG.find(b => b.name.toLowerCase() === raw);
    if (byName) return byName;

    // Keyword match
    if (raw.includes('pansol')) return DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id === 'bn-pansol-strip');
    if (raw.includes('turbina')) return DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id === 'bn-turbina-interchange');
    if (raw.includes('mayapa')) return DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id === 'bn-mayapa-slex-feeder');
    if (raw.includes('crossing') || raw.includes('real')) return DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id === 'bn-calamba-crossing');
    if (raw.includes('bucal')) return DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id === 'bn-bucal-bypass');
    if (raw.includes('los banos') || raw.includes('los baños') || raw.includes('uplb')) return DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id === 'bn-los-banos-uplb');
  }

  return null;
}


// Executive Summary KPIs partitioned by Scalable Horizon
export const EXECUTIVE_KPIS_BY_HORIZON = {
  today: [
    {
      id: 'kpi-ooi',
      title: 'Fleet Operational Optimization Index (OOI)',
      value: '86.4',
      unit: '/ 100',
      variance: '+2.4%',
      varianceLabel: 'vs yesterday (80.0 target met)',
      isPositive: true,
      description: 'Composite metric of fuel efficiency, car condition, shift utilization, and rental return.'
    },
    {
      id: 'kpi-fci',
      title: 'Fleet Fuel Consumption Index (FCI)',
      value: '1.02',
      unit: 'ratio',
      variance: '-3.1%',
      varianceLabel: 'vs vehicle baseline (lower is better)',
      isPositive: true,
      description: 'Actual completed trip fuel consumption compared against rolling vehicle baseline Bv(t).'
    },
    {
      id: 'kpi-utilization',
      title: 'Fleet Utilization Rate',
      value: '86.7%',
      unit: '',
      variance: '+4.2%',
      varianceLabel: '13 of 15 units active on road',
      isPositive: true,
      description: 'Percentage of unit-days rented and actively operating across the Calamba fleet.'
    },
    {
      id: 'kpi-pm-compliance',
      title: 'Preventive Maintenance Compliance',
      value: '93.3%',
      unit: '',
      variance: '+1.8%',
      varianceLabel: 'Completed within 10k-15k km window',
      isPositive: true,
      description: 'Adherence to oil changes, spark plug, and filter replacements performed by Operations Manager.'
    },
    {
      id: 'kpi-downtime',
      title: 'Unit Downtime Rate',
      value: '6.7%',
      unit: '',
      variance: '-1.5%',
      varianceLabel: 'Only 2 units in workshop',
      isPositive: true,
      description: 'Percentage of unit-days unavailable due to unscheduled maintenance or mechanical failure.'
    },
    {
      id: 'kpi-collection',
      title: 'Rental Collection Rate (₱800 Boundary)',
      value: '100%',
      unit: '',
      variance: '+5.8%',
      varianceLabel: '₱10,400 of ₱10,400 active collected',
      isPositive: true,
      description: 'Percentage of expected daily ₱800 boundary remittances collected from active drivers.'
    },
    {
      id: 'kpi-trips',
      title: 'Total Trips Completed Today',
      value: '128',
      unit: 'trips',
      variance: '+8.5%',
      varianceLabel: 'Across 13 active units',
      isPositive: true,
      description: 'Analytical operational movement episodes reconstructed via Space-Time Path Segments.'
    },
    {
      id: 'kpi-idle',
      title: 'Average Idle Duration per Shift',
      value: '46.2',
      unit: 'mins',
      variance: '-14.5%',
      varianceLabel: 'Stationary activity reduction',
      isPositive: true,
      description: 'Mean minutes of Stationary Activities (<2 km/h for ≥30s) logged during shift operations.'
    },
    {
      id: 'kpi-alert-confirmation',
      title: 'Alert Confirmation Rate',
      value: '91.7%',
      unit: '',
      variance: '+5.0%',
      varianceLabel: '11 of 12 critical alerts verified',
      isPositive: true,
      description: 'Percentage of system-issued PMS and DTC alerts confirmed and resolved by fleet manager.'
    }
  ],
  '7days': [
    {
      id: 'kpi-ooi',
      title: '7-Day Rolling Average OOI',
      value: '83.7',
      unit: '/ 100',
      variance: '+1.8%',
      varianceLabel: 'vs prior 7 days (weekend dip absorbed)',
      isPositive: true,
      description: '7-day rolling composite metric across all 15 fleet units including weekend rush.'
    },
    {
      id: 'kpi-fci',
      title: '7-Day Fleet Mean FCI',
      value: '1.08',
      unit: 'ratio',
      variance: '-4.2%',
      varianceLabel: 'down from 1.12 last week',
      isPositive: true,
      description: 'Rolling 7-day average Fuel Consumption Index across 1,020+ reconstructed trip segments.'
    },
    {
      id: 'kpi-utilization',
      title: '7-Day Fleet Utilization',
      value: '84.2%',
      unit: '',
      variance: '+2.8%',
      varianceLabel: '88.4 unit-days deployed of 105',
      isPositive: true,
      description: 'Average active shift deployment across all fleet vehicles during the 7-day window.'
    },
    {
      id: 'kpi-pm-compliance',
      title: 'PMS Tracking Adherence',
      value: '88.0%',
      unit: '',
      variance: '+3.4%',
      varianceLabel: '3 scheduled oil services logged',
      isPositive: true,
      description: 'Preventive maintenance tracking adherence evaluated against 10,000 km oil change intervals.'
    },
    {
      id: 'kpi-downtime',
      title: 'Weekly Unit Downtime Hours',
      value: '31.5',
      unit: 'hrs',
      variance: '-18.2%',
      varianceLabel: 'NT-007 & NT-014 scheduled repairs',
      isPositive: true,
      description: 'Cumulative workshop repair and turnaround hours logged across the past 7 days.'
    },
    {
      id: 'kpi-collection',
      title: '7-Day Boundary Remittance',
      value: '94.8%',
      unit: '',
      variance: '+3.2%',
      varianceLabel: '₱67,200 of ₱70,880 total expected',
      isPositive: true,
      description: 'Weekly aggregate boundary collection efficiency with zero unrecorded deficits.'
    },
    {
      id: 'kpi-trips',
      title: 'Total Weekly Trips Logged',
      value: '896',
      unit: 'trips',
      variance: '+11.2%',
      varianceLabel: 'Average 128 trips/day across fleet',
      isPositive: true,
      description: 'Space-Time Path Segments logged and audited across Calamba, Pansol, and Los Baños.'
    },
    {
      id: 'kpi-idle',
      title: 'Weekly Mean Idle per Shift',
      value: '54.8',
      unit: 'mins',
      variance: '-8.6%',
      varianceLabel: 'Weekend Pansol congestion accounted',
      isPositive: true,
      description: 'Average idling duration per vehicle shift including weekend tourist corridor congestion.'
    },
    {
      id: 'kpi-alert-confirmation',
      title: 'Weekly Alert Resolution Rate',
      value: '89.4%',
      unit: '',
      variance: '+4.1%',
      varianceLabel: '42 of 47 alerts inspected & cleared',
      isPositive: true,
      description: 'Management responsiveness in confirming and servicing diagnostic OBD-II fault alerts.'
    }
  ],
  '30days': [
    {
      id: 'kpi-ooi',
      title: '30-Day Longitudinal Fleet OOI',
      value: '86.8',
      unit: '/ 100',
      variance: '+12.6 pts',
      varianceLabel: 'from 74.2 baseline (Evaluation Goal Met)',
      isPositive: true,
      description: 'Longitudinal fleet optimization gain comparing pre-implementation baseline to Week 4.'
    },
    {
      id: 'kpi-fci',
      title: '30-Day FCI Transformation',
      value: '1.03',
      unit: 'ratio',
      variance: '-11.2%',
      varianceLabel: 'from 1.16 pre-study baseline',
      isPositive: true,
      description: 'Substantial fleet-wide fuel efficiency gain driven by bottleneck bypass routing.'
    },
    {
      id: 'kpi-utilization',
      title: 'Monthly Fleet Utilization',
      value: '85.9%',
      unit: '',
      variance: '+11.8%',
      varianceLabel: 'from 76.8% baseline',
      isPositive: true,
      description: 'Monthly active fleet deployment rate as downtime turnaround improved.'
    },
    {
      id: 'kpi-pm-compliance',
      title: 'Monthly PMS Compliance',
      value: '93.3%',
      unit: '',
      variance: '+24.5%',
      varianceLabel: 'Zero overdue oil changes >1,000 km',
      isPositive: true,
      description: 'Rigorous adherence to maintenance schedules triggered by condition score alerts.'
    },
    {
      id: 'kpi-downtime',
      title: 'Monthly Unscheduled Downtime',
      value: '142',
      unit: 'hrs',
      variance: '-36.4%',
      varianceLabel: 'saved ~81 hours of lost operations',
      isPositive: true,
      description: 'Total workshop downtime reduction achieved through proactive component condition monitoring.'
    },
    {
      id: 'kpi-collection',
      title: 'Monthly Boundary Collection',
      value: '98.0%',
      unit: '',
      variance: '+16.0%',
      varianceLabel: '₱298,400 total remittances secured',
      isPositive: true,
      description: '30-day boundary recovery rate compared to manual paper ledger collection baseline (82%).'
    },
    {
      id: 'kpi-trips',
      title: '30-Day Total Analyzed Trips',
      value: '3,840',
      unit: 'trips',
      variance: '+18.4%',
      varianceLabel: 'Across all 15 fleet units',
      isPositive: true,
      description: 'Reconstructed trip episodes with continuous 1Hz OBD-II and GPS telemetry.'
    },
    {
      id: 'kpi-idle',
      title: 'Monthly Idling Reduction',
      value: '44.0',
      unit: 'mins',
      variance: '-28.0%',
      varianceLabel: 'down from 61.2 min baseline',
      isPositive: true,
      description: 'Fleet-wide idling reduction achieved through driver eco-scorecards and route guidance.'
    },
    {
      id: 'kpi-alert-confirmation',
      title: 'Cumulative Alert Resolution',
      value: '92.3%',
      unit: '',
      variance: '+8.2%',
      varianceLabel: '168 of 182 alerts confirmed in shop',
      isPositive: true,
      description: '30-day cumulative alert confirmation rate verifying operational diagnostic integrity.'
    }
  ]
};
