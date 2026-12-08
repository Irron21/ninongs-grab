// ============================================================================
// Ninong's Calamba Taxi Dashboard — Centralized Mock Data
// Fleet: 15 Toyota Vios units (NT-001 – NT-015)
// Operating Area: Calamba, Laguna (CALABARZON, Philippines)
// Daily Boundary: ₱800 per unit
// ============================================================================

// ---------------------------------------------------------------------------
// 1. FLEET_UNITS
// ---------------------------------------------------------------------------
export const FLEET_UNITS = [
  {
    id: 'NT-001', plateNumber: 'ABC 1234', model: 'Toyota Vios', year: 2023,
    driverName: 'Juan Dela Cruz', driverPhone: '09171234567',
    status: 'Active',
    coords: [14.2114, 121.1653], // near SM Calamba
    speed: 38, fuel: 72,
    dailyDistance: 114.3, operatingHours: 9.5, idleDuration: 22,
    odometer: 45200, lastService: 40000, nextService: 50000,
  },
  {
    id: 'NT-002', plateNumber: 'DEF 5678', model: 'Toyota Vios', year: 2023,
    driverName: 'Ricardo Santos', driverPhone: '09181234568',
    status: 'Active',
    coords: [14.1832, 121.1965], // Pansol area
    speed: 42, fuel: 65,
    dailyDistance: 128.7, operatingHours: 10.2, idleDuration: 18,
    odometer: 52300, lastService: 50000, nextService: 60000,
  },
  {
    id: 'NT-003', plateNumber: 'GHI 9012', model: 'Toyota Vios', year: 2022,
    driverName: 'Pedro Reyes', driverPhone: '09191234569',
    status: 'Active',
    coords: [14.1903, 121.2098], // Bukal area
    speed: 35, fuel: 58,
    dailyDistance: 102.1, operatingHours: 8.8, idleDuration: 30,
    odometer: 63100, lastService: 60000, nextService: 70000,
  },
  {
    id: 'NT-004', plateNumber: 'JKL 3456', model: 'Toyota Vios', year: 2023,
    driverName: 'Marco Villanueva', driverPhone: '09201234570',
    status: 'Active',
    coords: [14.1655, 121.2402], // Los Baños / UPLB area
    speed: 28, fuel: 81,
    dailyDistance: 95.6, operatingHours: 8.0, idleDuration: 35,
    odometer: 38700, lastService: 35000, nextService: 45000,
  },
  {
    id: 'NT-005', plateNumber: 'MNO 7890', model: 'Toyota Vios', year: 2022,
    driverName: 'Antonio Garcia', driverPhone: '09211234571',
    status: 'Active',
    coords: [14.1948, 121.1405], // Turbina area
    speed: 45, fuel: 53,
    dailyDistance: 136.2, operatingHours: 10.8, idleDuration: 15,
    odometer: 71500, lastService: 70000, nextService: 80000,
  },
  {
    id: 'NT-006', plateNumber: 'PQR 1122', model: 'Toyota Vios', year: 2023,
    driverName: 'Roberto Mendoza', driverPhone: '09221234572',
    status: 'Active',
    coords: [14.2298, 121.1302], // Mayapa area
    speed: 33, fuel: 69,
    dailyDistance: 108.9, operatingHours: 9.2, idleDuration: 25,
    odometer: 42100, lastService: 40000, nextService: 50000,
  },
  {
    id: 'NT-007', plateNumber: 'STU 3344', model: 'Toyota Vios', year: 2022,
    driverName: 'Eduardo Ramos', driverPhone: '09231234573',
    status: 'Active',
    coords: [14.2050, 121.1580], // Crossing / town proper
    speed: 18, fuel: 44,
    dailyDistance: 142.5, operatingHours: 11.0, idleDuration: 12,
    odometer: 78200, lastService: 75000, nextService: 85000,
  },
  {
    id: 'NT-008', plateNumber: 'VWX 5566', model: 'Toyota Vios', year: 2023,
    driverName: 'Fernando Aquino', driverPhone: '09241234574',
    status: 'Active',
    coords: [14.2180, 121.1720], // Southwoods area
    speed: 50, fuel: 77,
    dailyDistance: 118.4, operatingHours: 9.8, idleDuration: 20,
    odometer: 35600, lastService: 35000, nextService: 45000,
  },
  {
    id: 'NT-009', plateNumber: 'YZA 7788', model: 'Toyota Vios', year: 2022,
    driverName: 'Gabriel Torres', driverPhone: '09251234575',
    status: 'Active',
    coords: [14.1780, 121.2050], // between Pansol and Bukal
    speed: 40, fuel: 61,
    dailyDistance: 121.0, operatingHours: 10.0, idleDuration: 28,
    odometer: 59400, lastService: 55000, nextService: 65000,
  },
  {
    id: 'NT-010', plateNumber: 'BCD 9900', model: 'Toyota Vios', year: 2023,
    driverName: 'Miguel Pangilinan', driverPhone: '09261234576',
    status: 'Active',
    coords: [14.2025, 121.1490], // Real / Calamba proper
    speed: 22, fuel: 86,
    dailyDistance: 88.3, operatingHours: 7.5, idleDuration: 40,
    odometer: 29800, lastService: 25000, nextService: 35000,
  },
  {
    id: 'NT-011', plateNumber: 'EFG 1133', model: 'Toyota Vios', year: 2022,
    driverName: 'Carlos Bautista', driverPhone: '09271234577',
    status: 'Idle',
    coords: [14.2108, 121.1640], // parked near SM Calamba
    speed: 0, fuel: 90,
    dailyDistance: 45.2, operatingHours: 4.0, idleDuration: 95,
    odometer: 67800, lastService: 65000, nextService: 75000,
  },
  {
    id: 'NT-012', plateNumber: 'HIJ 2244', model: 'Toyota Vios', year: 2023,
    driverName: 'Rafael Dominguez', driverPhone: '09281234578',
    status: 'Idle',
    coords: [14.1870, 121.1950], // parked Pansol area
    speed: 0, fuel: 95,
    dailyDistance: 32.8, operatingHours: 3.0, idleDuration: 120,
    odometer: 31200, lastService: 30000, nextService: 40000,
  },
  {
    id: 'NT-013', plateNumber: 'KLM 3355', model: 'Toyota Vios', year: 2022,
    driverName: 'Dennis Navarro', driverPhone: '09291234579',
    status: 'Idle',
    coords: [14.2240, 121.1350], // parked Mayapa
    speed: 0, fuel: 88,
    dailyDistance: 28.5, operatingHours: 2.5, idleDuration: 140,
    odometer: 55100, lastService: 50000, nextService: 60000,
  },
  {
    id: 'NT-014', plateNumber: 'NOP 4466', model: 'Toyota Vios', year: 2022,
    driverName: 'Oscar Librado', driverPhone: '09301234580',
    status: 'Under Maintenance',
    coords: [14.2070, 121.1600], // garage / service center
    speed: 0, fuel: 40,
    dailyDistance: 0, operatingHours: 0, idleDuration: 0,
    odometer: 82500, lastService: 80000, nextService: 90000,
  },
  {
    id: 'NT-015', plateNumber: 'QRS 5577', model: 'Toyota Vios', year: 2023,
    driverName: 'Ernesto Salazar', driverPhone: '09311234581',
    status: 'Under Maintenance',
    coords: [14.2065, 121.1610], // garage / service center
    speed: 0, fuel: 35,
    dailyDistance: 0, operatingHours: 0, idleDuration: 0,
    odometer: 76300, lastService: 70000, nextService: 80000,
  },
];

// ---------------------------------------------------------------------------
// 2. HOTSPOT_DATA  — congestion heatmap points across 5 zones
// ---------------------------------------------------------------------------
export const HOTSPOT_DATA = [
  // Pansol zone (~14.183, 121.196)
  { zone: 'Pansol', coords: [14.1830, 121.1960], intensity: 'severe',  radius: 300 },
  { zone: 'Pansol', coords: [14.1845, 121.1942], intensity: 'severe',  radius: 250 },
  { zone: 'Pansol', coords: [14.1818, 121.1975], intensity: 'moderate', radius: 200 },
  { zone: 'Pansol', coords: [14.1855, 121.1990], intensity: 'light',   radius: 180 },
  { zone: 'Pansol', coords: [14.1810, 121.1935], intensity: 'moderate', radius: 220 },

  // Bukal zone (~14.190, 121.210)
  { zone: 'Bukal', coords: [14.1900, 121.2100], intensity: 'moderate', radius: 260 },
  { zone: 'Bukal', coords: [14.1915, 121.2088], intensity: 'moderate', radius: 240 },
  { zone: 'Bukal', coords: [14.1888, 121.2115], intensity: 'light',   radius: 200 },
  { zone: 'Bukal', coords: [14.1925, 121.2130], intensity: 'light',   radius: 180 },
  { zone: 'Bukal', coords: [14.1895, 121.2075], intensity: 'severe',  radius: 280 },

  // Los Baños zone (~14.165, 121.240)
  { zone: 'Los Baños', coords: [14.1650, 121.2400], intensity: 'severe',  radius: 320 },
  { zone: 'Los Baños', coords: [14.1665, 121.2385], intensity: 'severe',  radius: 280 },
  { zone: 'Los Baños', coords: [14.1638, 121.2420], intensity: 'moderate', radius: 240 },
  { zone: 'Los Baños', coords: [14.1672, 121.2435], intensity: 'light',   radius: 200 },
  { zone: 'Los Baños', coords: [14.1630, 121.2370], intensity: 'moderate', radius: 220 },

  // Turbina zone (~14.195, 121.140)
  { zone: 'Turbina', coords: [14.1950, 121.1400], intensity: 'moderate', radius: 260 },
  { zone: 'Turbina', coords: [14.1965, 121.1385], intensity: 'light',   radius: 200 },
  { zone: 'Turbina', coords: [14.1938, 121.1415], intensity: 'moderate', radius: 240 },
  { zone: 'Turbina', coords: [14.1972, 121.1425], intensity: 'severe',  radius: 300 },
  { zone: 'Turbina', coords: [14.1930, 121.1380], intensity: 'light',   radius: 180 },

  // Mayapa zone (~14.230, 121.130)
  { zone: 'Mayapa', coords: [14.2300, 121.1300], intensity: 'light',    radius: 200 },
  { zone: 'Mayapa', coords: [14.2315, 121.1288], intensity: 'light',    radius: 180 },
  { zone: 'Mayapa', coords: [14.2288, 121.1315], intensity: 'moderate', radius: 240 },
  { zone: 'Mayapa', coords: [14.2325, 121.1330], intensity: 'moderate', radius: 220 },
  { zone: 'Mayapa', coords: [14.2280, 121.1275], intensity: 'light',    radius: 190 },
];

// ---------------------------------------------------------------------------
// 3. ROUTE_DATA  — polyline paths for active units
// ---------------------------------------------------------------------------
export const ROUTE_DATA = [
  {
    unitId: 'NT-001',
    origin: 'SM Calamba',
    destination: 'Southwoods Mall',
    coords: [
      [14.2114, 121.1653], [14.2130, 121.1670], [14.2148, 121.1688],
      [14.2160, 121.1700], [14.2172, 121.1712], [14.2180, 121.1720],
    ],
  },
  {
    unitId: 'NT-002',
    origin: 'Pansol Hot Springs',
    destination: 'SM Calamba',
    coords: [
      [14.1832, 121.1965], [14.1860, 121.1930], [14.1895, 121.1880],
      [14.1940, 121.1820], [14.1985, 121.1760], [14.2030, 121.1700],
      [14.2070, 121.1665], [14.2108, 121.1640],
    ],
  },
  {
    unitId: 'NT-003',
    origin: 'Bukal',
    destination: 'UPLB Gate',
    coords: [
      [14.1903, 121.2098], [14.1880, 121.2120], [14.1850, 121.2160],
      [14.1810, 121.2210], [14.1770, 121.2270], [14.1720, 121.2330],
      [14.1680, 121.2380], [14.1655, 121.2402],
    ],
  },
  {
    unitId: 'NT-004',
    origin: 'UPLB',
    destination: 'Los Baños Town Proper',
    coords: [
      [14.1655, 121.2402], [14.1648, 121.2420], [14.1640, 121.2435],
      [14.1650, 121.2400],
    ],
  },
  {
    unitId: 'NT-005',
    origin: 'Turbina',
    destination: 'Calamba Crossing',
    coords: [
      [14.1948, 121.1405], [14.1960, 121.1430], [14.1975, 121.1460],
      [14.1990, 121.1490], [14.2005, 121.1510], [14.2020, 121.1540],
      [14.2040, 121.1565], [14.2050, 121.1580],
    ],
  },
  {
    unitId: 'NT-006',
    origin: 'Mayapa',
    destination: 'Turbina Interchange',
    coords: [
      [14.2298, 121.1302], [14.2270, 121.1320], [14.2240, 121.1340],
      [14.2210, 121.1355], [14.2180, 121.1370], [14.2140, 121.1385],
      [14.2100, 121.1395], [14.1960, 121.1400],
    ],
  },
  {
    unitId: 'NT-007',
    origin: 'Calamba Crossing',
    destination: 'Pansol Hot Springs',
    coords: [
      [14.2050, 121.1580], [14.2020, 121.1610], [14.1990, 121.1650],
      [14.1960, 121.1700], [14.1930, 121.1750], [14.1900, 121.1800],
      [14.1870, 121.1860], [14.1845, 121.1920], [14.1830, 121.1960],
    ],
  },
  {
    unitId: 'NT-008',
    origin: 'Southwoods Mall',
    destination: 'SM Calamba',
    coords: [
      [14.2180, 121.1720], [14.2170, 121.1710], [14.2155, 121.1695],
      [14.2140, 121.1680], [14.2125, 121.1665], [14.2108, 121.1640],
    ],
  },
  {
    unitId: 'NT-009',
    origin: 'Pansol Junction',
    destination: 'Bukal',
    coords: [
      [14.1780, 121.2050], [14.1800, 121.2060], [14.1830, 121.2070],
      [14.1860, 121.2080], [14.1885, 121.2090], [14.1903, 121.2098],
    ],
  },
  {
    unitId: 'NT-010',
    origin: 'Calamba Proper',
    destination: 'Mayapa',
    coords: [
      [14.2025, 121.1490], [14.2050, 121.1460], [14.2080, 121.1430],
      [14.2120, 121.1400], [14.2160, 121.1370], [14.2200, 121.1340],
      [14.2240, 121.1310], [14.2298, 121.1302],
    ],
  },
];

// ---------------------------------------------------------------------------
// 4. ROUTE_COMPARISON_DATA
// ---------------------------------------------------------------------------
export const ROUTE_COMPARISON_DATA = [
  {
    route: 'Calamba to Southwoods',
    avgTime: '25 min',
    optimalTime: '18 min',
    variance: '+38%',
    avgFuel: '2.8L',
    distance: '12.4 km',
    congestionLevel: 'Heavy',
  },
  {
    route: 'SM Calamba to Pansol',
    avgTime: '22 min',
    optimalTime: '15 min',
    variance: '+47%',
    avgFuel: '2.5L',
    distance: '10.8 km',
    congestionLevel: 'Heavy',
  },
  {
    route: 'Turbina to Los Baños',
    avgTime: '30 min',
    optimalTime: '22 min',
    variance: '+36%',
    avgFuel: '3.2L',
    distance: '14.6 km',
    congestionLevel: 'Moderate',
  },
  {
    route: 'Mayapa to SM Calamba',
    avgTime: '18 min',
    optimalTime: '12 min',
    variance: '+50%',
    avgFuel: '2.0L',
    distance: '8.5 km',
    congestionLevel: 'Moderate',
  },
  {
    route: 'Pansol to UPLB',
    avgTime: '20 min',
    optimalTime: '14 min',
    variance: '+43%',
    avgFuel: '2.3L',
    distance: '9.7 km',
    congestionLevel: 'Heavy',
  },
  {
    route: 'Bukal to Turbina',
    avgTime: '28 min',
    optimalTime: '20 min',
    variance: '+40%',
    avgFuel: '3.0L',
    distance: '13.2 km',
    congestionLevel: 'Light',
  },
];

// ---------------------------------------------------------------------------
// 5. FORECAST_DATA  — fuel forecast per unit (+ aggregate "All")
// ---------------------------------------------------------------------------
const makeForecast = (unitId, baseExpected, jitter) => {
  const hours = ['00:00','02:00','04:00','06:00','08:00','10:00','12:00','14:00','16:00','18:00','20:00','22:00'];
  const peakMultipliers = [0.2, 0.15, 0.1, 0.8, 1.0, 0.95, 1.1, 1.05, 0.9, 0.85, 0.5, 0.3];
  return hours.map((time, i) => ({
    time,
    expected: +(baseExpected * peakMultipliers[i]).toFixed(1),
    actual: +(baseExpected * peakMultipliers[i] * (1 + (jitter[i] || 0))).toFixed(1),
  }));
};

export const FORECAST_DATA = {
  'NT-001': makeForecast('NT-001', 14, [0.05, 0.08, 0.02, 0.12, 0.15, 0.10, 0.08, 0.13, 0.06, 0.04, 0.03, 0.02]),
  'NT-002': makeForecast('NT-002', 15, [0.03, 0.06, 0.04, 0.10, 0.12, 0.14, 0.09, 0.11, 0.07, 0.05, 0.04, 0.03]),
  'NT-003': makeForecast('NT-003', 12, [0.07, 0.05, 0.03, 0.08, 0.18, 0.12, 0.06, 0.09, 0.10, 0.08, 0.05, 0.04]),
  'NT-004': makeForecast('NT-004', 11, [0.04, 0.03, 0.02, 0.09, 0.11, 0.08, 0.12, 0.10, 0.05, 0.06, 0.03, 0.02]),
  'NT-005': makeForecast('NT-005', 16, [0.06, 0.09, 0.05, 0.14, 0.16, 0.13, 0.10, 0.15, 0.08, 0.07, 0.06, 0.04]),
  'NT-006': makeForecast('NT-006', 13, [0.04, 0.05, 0.03, 0.10, 0.12, 0.09, 0.07, 0.11, 0.06, 0.05, 0.04, 0.03]),
  'NT-007': makeForecast('NT-007', 17, [0.08, 0.10, 0.06, 0.13, 0.17, 0.15, 0.11, 0.14, 0.09, 0.08, 0.07, 0.05]),
  'NT-008': makeForecast('NT-008', 14, [0.03, 0.04, 0.02, 0.11, 0.13, 0.10, 0.08, 0.12, 0.05, 0.04, 0.03, 0.02]),
  'NT-009': makeForecast('NT-009', 14, [0.05, 0.07, 0.04, 0.12, 0.14, 0.11, 0.09, 0.13, 0.07, 0.06, 0.05, 0.03]),
  'NT-010': makeForecast('NT-010', 10, [0.03, 0.02, 0.01, 0.07, 0.09, 0.06, 0.05, 0.08, 0.04, 0.03, 0.02, 0.01]),
  'NT-011': makeForecast('NT-011', 6,  [0.02, 0.01, 0.01, 0.05, 0.06, 0.04, 0.03, 0.05, 0.02, 0.02, 0.01, 0.01]),
  'NT-012': makeForecast('NT-012', 4,  [0.01, 0.01, 0.00, 0.04, 0.05, 0.03, 0.02, 0.04, 0.02, 0.01, 0.01, 0.00]),
  'NT-013': makeForecast('NT-013', 3,  [0.01, 0.01, 0.00, 0.03, 0.04, 0.02, 0.02, 0.03, 0.01, 0.01, 0.01, 0.00]),
  'NT-014': makeForecast('NT-014', 0,  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
  'NT-015': makeForecast('NT-015', 0,  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
  All: [
    { time: '00:00', expected: 25.6,  actual: 27.0  },
    { time: '02:00', expected: 19.2,  actual: 20.4  },
    { time: '04:00', expected: 12.8,  actual: 13.2  },
    { time: '06:00', expected: 102.4, actual: 114.7 },
    { time: '08:00', expected: 128.0, actual: 148.5 },
    { time: '10:00', expected: 121.6, actual: 136.2 },
    { time: '12:00', expected: 140.8, actual: 153.1 },
    { time: '14:00', expected: 134.4, actual: 151.8 },
    { time: '16:00', expected: 115.2, actual: 124.6 },
    { time: '18:00', expected: 108.8, actual: 116.3 },
    { time: '20:00', expected: 64.0,  actual: 67.2  },
    { time: '22:00', expected: 38.4,  actual: 39.8  },
  ],
};

// ---------------------------------------------------------------------------
// 6. TRIP_FUEL_AUDIT  — 20 completed trips
// ---------------------------------------------------------------------------
export const TRIP_FUEL_AUDIT = [
  {
    id: 'TRP-001', unitId: 'NT-001', driver: 'Juan Dela Cruz',
    startTime: '06:15 AM', endTime: '07:30 AM',
    origin: 'SM Calamba', destination: 'Southwoods Mall',
    distance: 12.4, expectedFuel: 2.1, actualFuel: 2.5,
    fuelCost: 142.50, variance: 19.0, flagged: true,
  },
  {
    id: 'TRP-002', unitId: 'NT-002', driver: 'Ricardo Santos',
    startTime: '06:30 AM', endTime: '07:15 AM',
    origin: 'Pansol Hot Springs', destination: 'SM Calamba',
    distance: 10.8, expectedFuel: 1.8, actualFuel: 1.9,
    fuelCost: 108.30, variance: 5.6, flagged: false,
  },
  {
    id: 'TRP-003', unitId: 'NT-003', driver: 'Pedro Reyes',
    startTime: '07:00 AM', endTime: '07:45 AM',
    origin: 'Bukal', destination: 'UPLB Gate',
    distance: 9.7, expectedFuel: 1.6, actualFuel: 2.0,
    fuelCost: 114.00, variance: 25.0, flagged: true,
  },
  {
    id: 'TRP-004', unitId: 'NT-004', driver: 'Marco Villanueva',
    startTime: '07:15 AM', endTime: '07:50 AM',
    origin: 'UPLB', destination: 'Los Baños Market',
    distance: 4.2, expectedFuel: 0.7, actualFuel: 0.8,
    fuelCost: 45.60, variance: 14.3, flagged: false,
  },
  {
    id: 'TRP-005', unitId: 'NT-005', driver: 'Antonio Garcia',
    startTime: '06:00 AM', endTime: '06:40 AM',
    origin: 'Turbina', destination: 'Calamba Crossing',
    distance: 8.5, expectedFuel: 1.4, actualFuel: 1.5,
    fuelCost: 85.50, variance: 7.1, flagged: false,
  },
  {
    id: 'TRP-006', unitId: 'NT-006', driver: 'Roberto Mendoza',
    startTime: '07:30 AM', endTime: '08:05 AM',
    origin: 'Mayapa', destination: 'Turbina Interchange',
    distance: 8.5, expectedFuel: 1.4, actualFuel: 1.7,
    fuelCost: 96.90, variance: 21.4, flagged: true,
  },
  {
    id: 'TRP-007', unitId: 'NT-007', driver: 'Eduardo Ramos',
    startTime: '06:45 AM', endTime: '07:35 AM',
    origin: 'Calamba Crossing', destination: 'Pansol Hot Springs',
    distance: 10.8, expectedFuel: 1.8, actualFuel: 2.2,
    fuelCost: 125.40, variance: 22.2, flagged: true,
  },
  {
    id: 'TRP-008', unitId: 'NT-008', driver: 'Fernando Aquino',
    startTime: '08:00 AM', endTime: '08:25 AM',
    origin: 'Southwoods Mall', destination: 'SM Calamba',
    distance: 12.4, expectedFuel: 2.1, actualFuel: 2.2,
    fuelCost: 125.40, variance: 4.8, flagged: false,
  },
  {
    id: 'TRP-009', unitId: 'NT-009', driver: 'Gabriel Torres',
    startTime: '08:15 AM', endTime: '08:45 AM',
    origin: 'Pansol Junction', destination: 'Bukal',
    distance: 5.4, expectedFuel: 0.9, actualFuel: 1.0,
    fuelCost: 57.00, variance: 11.1, flagged: false,
  },
  {
    id: 'TRP-010', unitId: 'NT-010', driver: 'Miguel Pangilinan',
    startTime: '09:00 AM', endTime: '09:30 AM',
    origin: 'Calamba Proper', destination: 'Mayapa',
    distance: 8.5, expectedFuel: 1.4, actualFuel: 1.4,
    fuelCost: 79.80, variance: 0.0, flagged: false,
  },
  {
    id: 'TRP-011', unitId: 'NT-001', driver: 'Juan Dela Cruz',
    startTime: '09:45 AM', endTime: '10:30 AM',
    origin: 'Southwoods Mall', destination: 'Pansol Hot Springs',
    distance: 15.2, expectedFuel: 2.6, actualFuel: 3.1,
    fuelCost: 176.70, variance: 19.2, flagged: true,
  },
  {
    id: 'TRP-012', unitId: 'NT-002', driver: 'Ricardo Santos',
    startTime: '10:00 AM', endTime: '10:35 AM',
    origin: 'SM Calamba', destination: 'Los Baños Market',
    distance: 14.6, expectedFuel: 2.5, actualFuel: 2.7,
    fuelCost: 153.90, variance: 8.0, flagged: false,
  },
  {
    id: 'TRP-013', unitId: 'NT-005', driver: 'Antonio Garcia',
    startTime: '10:20 AM', endTime: '11:00 AM',
    origin: 'Calamba Crossing', destination: 'Southwoods Mall',
    distance: 12.4, expectedFuel: 2.1, actualFuel: 2.6,
    fuelCost: 148.20, variance: 23.8, flagged: true,
  },
  {
    id: 'TRP-014', unitId: 'NT-003', driver: 'Pedro Reyes',
    startTime: '10:45 AM', endTime: '11:20 AM',
    origin: 'UPLB Gate', destination: 'Los Baños Junction',
    distance: 6.3, expectedFuel: 1.1, actualFuel: 1.2,
    fuelCost: 68.40, variance: 9.1, flagged: false,
  },
  {
    id: 'TRP-015', unitId: 'NT-007', driver: 'Eduardo Ramos',
    startTime: '11:00 AM', endTime: '11:40 AM',
    origin: 'Pansol Hot Springs', destination: 'Turbina',
    distance: 13.2, expectedFuel: 2.2, actualFuel: 2.3,
    fuelCost: 131.10, variance: 4.5, flagged: false,
  },
  {
    id: 'TRP-016', unitId: 'NT-008', driver: 'Fernando Aquino',
    startTime: '11:15 AM', endTime: '11:50 AM',
    origin: 'SM Calamba', destination: 'Mayapa',
    distance: 8.5, expectedFuel: 1.4, actualFuel: 1.8,
    fuelCost: 102.60, variance: 28.6, flagged: true,
  },
  {
    id: 'TRP-017', unitId: 'NT-009', driver: 'Gabriel Torres',
    startTime: '11:30 AM', endTime: '12:10 PM',
    origin: 'Bukal', destination: 'SM Calamba',
    distance: 11.5, expectedFuel: 1.9, actualFuel: 2.0,
    fuelCost: 114.00, variance: 5.3, flagged: false,
  },
  {
    id: 'TRP-018', unitId: 'NT-006', driver: 'Roberto Mendoza',
    startTime: '12:15 PM', endTime: '12:50 PM',
    origin: 'Turbina Interchange', destination: 'SM Calamba',
    distance: 9.8, expectedFuel: 1.6, actualFuel: 1.7,
    fuelCost: 96.90, variance: 6.3, flagged: false,
  },
  {
    id: 'TRP-019', unitId: 'NT-004', driver: 'Marco Villanueva',
    startTime: '12:30 PM', endTime: '01:10 PM',
    origin: 'Los Baños Market', destination: 'Pansol Hot Springs',
    distance: 9.7, expectedFuel: 1.6, actualFuel: 1.9,
    fuelCost: 108.30, variance: 18.8, flagged: true,
  },
  {
    id: 'TRP-020', unitId: 'NT-010', driver: 'Miguel Pangilinan',
    startTime: '01:00 PM', endTime: '01:35 PM',
    origin: 'Mayapa', destination: 'Calamba Crossing',
    distance: 8.5, expectedFuel: 1.4, actualFuel: 1.5,
    fuelCost: 85.50, variance: 7.1, flagged: false,
  },
];

// ---------------------------------------------------------------------------
// 7. FUEL_SUGGESTIONS
// ---------------------------------------------------------------------------
export const FUEL_SUGGESTIONS = [
  {
    id: 1, title: 'Route Optimization', unit: 'NT-001', priority: 'high',
    message: 'NT-001 consistently uses the congested Pansol bypass. Switching to the Bucal alternate route could save fuel and time during peak hours.',
    potentialSaving: '~3.5L per shift',
  },
  {
    id: 2, title: 'Excessive Idling', unit: 'NT-007', priority: 'high',
    message: 'NT-007 has logged 12+ minutes of continuous idling near Calamba Crossing. Consider engine-off policy during extended passenger waits.',
    potentialSaving: '~2.0L per shift',
  },
  {
    id: 3, title: 'Tire Pressure Check', unit: 'NT-003', priority: 'medium',
    message: 'NT-003 fuel consumption is 25% above baseline on the Bukal–UPLB route. Low tire pressure may be a contributing factor.',
    potentialSaving: '~1.8L per shift',
  },
  {
    id: 4, title: 'Aggressive Acceleration', unit: 'NT-006', priority: 'medium',
    message: 'NT-006 shows high RPM spikes on the Mayapa–Turbina corridor, indicating aggressive acceleration. Eco-driving coaching recommended.',
    potentialSaving: '~2.2L per shift',
  },
  {
    id: 5, title: 'Air Filter Replacement', unit: 'NT-005', priority: 'low',
    message: 'NT-005 has exceeded 15,000 km since last air filter replacement. A clogged filter can increase fuel consumption by up to 10%.',
    potentialSaving: '~1.5L per shift',
  },
  {
    id: 6, title: 'Peak Hour Avoidance', unit: 'NT-009', priority: 'low',
    message: 'NT-009 frequently operates on the Pansol–Bukal route during 7–9 AM peak. Shifting trips by 30 minutes could reduce fuel waste from stop-and-go traffic.',
    potentialSaving: '~1.2L per shift',
  },
];

// ---------------------------------------------------------------------------
// 8. CAR_CONDITION_DATA  — OBD / condition per unit
// ---------------------------------------------------------------------------
export const CAR_CONDITION_DATA = [
  {
    unitId: 'NT-001', ccs: 85, status: 'Good',
    coolantTemp: 92, fuelTrim: 2.1, batteryVoltage: 12.6,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 45200, lastServiceKm: 40000, nextServiceKm: 50000,
    serviceInterval: 10000, kmUntilService: 4800,
    estimatedServiceDate: '2026-12-15',
    serviceHistory: [
      { date: '2026-06-10', km: 30000, type: 'PMS', notes: 'Oil change, filter replacement' },
      { date: '2026-09-22', km: 40000, type: 'PMS', notes: 'Oil change, brake inspection' },
    ],
  },
  {
    unitId: 'NT-002', ccs: 78, status: 'Good',
    coolantTemp: 90, fuelTrim: 1.8, batteryVoltage: 12.5,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 52300, lastServiceKm: 50000, nextServiceKm: 60000,
    serviceInterval: 10000, kmUntilService: 7700,
    estimatedServiceDate: '2027-01-20',
    serviceHistory: [
      { date: '2026-05-15', km: 40000, type: 'PMS', notes: 'Oil change, coolant top-up' },
      { date: '2026-09-01', km: 50000, type: 'PMS', notes: 'Oil change, spark plug replacement' },
    ],
  },
  {
    unitId: 'NT-003', ccs: 52, status: 'Needs Attention',
    coolantTemp: 98, fuelTrim: 5.4, batteryVoltage: 12.1,
    storedDTCs: ['P0301'], dtcDescriptions: ['Cylinder 1 Misfire Detected'],
    odometer: 63100, lastServiceKm: 60000, nextServiceKm: 70000,
    serviceInterval: 10000, kmUntilService: 6900,
    estimatedServiceDate: '2027-01-05',
    serviceHistory: [
      { date: '2026-04-20', km: 50000, type: 'PMS', notes: 'Oil change, transmission fluid' },
      { date: '2026-08-18', km: 60000, type: 'PMS', notes: 'Oil change, air filter' },
    ],
  },
  {
    unitId: 'NT-004', ccs: 88, status: 'Good',
    coolantTemp: 89, fuelTrim: 1.5, batteryVoltage: 12.7,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 38700, lastServiceKm: 35000, nextServiceKm: 45000,
    serviceInterval: 10000, kmUntilService: 6300,
    estimatedServiceDate: '2027-01-10',
    serviceHistory: [
      { date: '2026-07-12', km: 25000, type: 'PMS', notes: 'Oil change' },
      { date: '2026-10-05', km: 35000, type: 'PMS', notes: 'Oil change, tire rotation' },
    ],
  },
  {
    unitId: 'NT-005', ccs: 45, status: 'Needs Attention',
    coolantTemp: 102, fuelTrim: 7.2, batteryVoltage: 11.9,
    storedDTCs: ['P0171', 'P0420'], dtcDescriptions: ['System Too Lean (Bank 1)', 'Catalyst Efficiency Below Threshold'],
    odometer: 71500, lastServiceKm: 70000, nextServiceKm: 80000,
    serviceInterval: 10000, kmUntilService: 8500,
    estimatedServiceDate: '2027-02-01',
    serviceHistory: [
      { date: '2026-03-10', km: 55000, type: 'PMS', notes: 'Oil change, belt inspection' },
      { date: '2026-07-25', km: 65000, type: 'Major', notes: 'Clutch replacement' },
      { date: '2026-10-15', km: 70000, type: 'PMS', notes: 'Oil change, O2 sensor check' },
    ],
  },
  {
    unitId: 'NT-006', ccs: 82, status: 'Good',
    coolantTemp: 91, fuelTrim: 2.4, batteryVoltage: 12.5,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 42100, lastServiceKm: 40000, nextServiceKm: 50000,
    serviceInterval: 10000, kmUntilService: 7900,
    estimatedServiceDate: '2027-01-25',
    serviceHistory: [
      { date: '2026-06-20', km: 30000, type: 'PMS', notes: 'Oil change, brake pads' },
      { date: '2026-10-02', km: 40000, type: 'PMS', notes: 'Oil change, coolant flush' },
    ],
  },
  {
    unitId: 'NT-007', ccs: 38, status: 'Critical',
    coolantTemp: 108, fuelTrim: 9.8, batteryVoltage: 11.5,
    storedDTCs: ['P0217', 'P0562', 'P0301'], dtcDescriptions: ['Engine Overheating', 'System Voltage Low', 'Cylinder 1 Misfire Detected'],
    odometer: 78200, lastServiceKm: 75000, nextServiceKm: 85000,
    serviceInterval: 10000, kmUntilService: 6800,
    estimatedServiceDate: '2027-01-02',
    serviceHistory: [
      { date: '2026-02-15', km: 55000, type: 'PMS', notes: 'Oil change' },
      { date: '2026-06-01', km: 65000, type: 'Major', notes: 'Radiator hose replacement' },
      { date: '2026-09-10', km: 75000, type: 'PMS', notes: 'Oil change, thermostat replaced' },
    ],
  },
  {
    unitId: 'NT-008', ccs: 90, status: 'Good',
    coolantTemp: 88, fuelTrim: 1.2, batteryVoltage: 12.8,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 35600, lastServiceKm: 35000, nextServiceKm: 45000,
    serviceInterval: 10000, kmUntilService: 9400,
    estimatedServiceDate: '2027-02-10',
    serviceHistory: [
      { date: '2026-08-05', km: 25000, type: 'PMS', notes: 'Oil change' },
      { date: '2026-10-28', km: 35000, type: 'PMS', notes: 'Oil change, tire rotation' },
    ],
  },
  {
    unitId: 'NT-009', ccs: 74, status: 'Good',
    coolantTemp: 93, fuelTrim: 3.0, batteryVoltage: 12.4,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 59400, lastServiceKm: 55000, nextServiceKm: 65000,
    serviceInterval: 10000, kmUntilService: 5600,
    estimatedServiceDate: '2026-12-28',
    serviceHistory: [
      { date: '2026-05-20', km: 45000, type: 'PMS', notes: 'Oil change, air filter' },
      { date: '2026-09-08', km: 55000, type: 'PMS', notes: 'Oil change, alignment' },
    ],
  },
  {
    unitId: 'NT-010', ccs: 92, status: 'Good',
    coolantTemp: 87, fuelTrim: 1.0, batteryVoltage: 12.7,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 29800, lastServiceKm: 25000, nextServiceKm: 35000,
    serviceInterval: 10000, kmUntilService: 5200,
    estimatedServiceDate: '2026-12-20',
    serviceHistory: [
      { date: '2026-09-15', km: 25000, type: 'PMS', notes: 'Oil change, brake inspection' },
    ],
  },
  {
    unitId: 'NT-011', ccs: 80, status: 'Good',
    coolantTemp: 90, fuelTrim: 2.2, batteryVoltage: 12.5,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 67800, lastServiceKm: 65000, nextServiceKm: 75000,
    serviceInterval: 10000, kmUntilService: 7200,
    estimatedServiceDate: '2027-01-15',
    serviceHistory: [
      { date: '2026-04-10', km: 50000, type: 'PMS', notes: 'Oil change, transmission check' },
      { date: '2026-08-22', km: 60000, type: 'Major', notes: 'Brake overhaul' },
      { date: '2026-10-30', km: 65000, type: 'PMS', notes: 'Oil change' },
    ],
  },
  {
    unitId: 'NT-012', ccs: 86, status: 'Good',
    coolantTemp: 89, fuelTrim: 1.6, batteryVoltage: 12.6,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 31200, lastServiceKm: 30000, nextServiceKm: 40000,
    serviceInterval: 10000, kmUntilService: 8800,
    estimatedServiceDate: '2027-02-05',
    serviceHistory: [
      { date: '2026-09-28', km: 30000, type: 'PMS', notes: 'Oil change, coolant top-up' },
    ],
  },
  {
    unitId: 'NT-013', ccs: 55, status: 'Needs Attention',
    coolantTemp: 97, fuelTrim: 5.8, batteryVoltage: 12.0,
    storedDTCs: ['P0455'], dtcDescriptions: ['EVAP System Large Leak Detected'],
    odometer: 55100, lastServiceKm: 50000, nextServiceKm: 60000,
    serviceInterval: 10000, kmUntilService: 4900,
    estimatedServiceDate: '2026-12-18',
    serviceHistory: [
      { date: '2026-05-05', km: 40000, type: 'PMS', notes: 'Oil change' },
      { date: '2026-08-30', km: 50000, type: 'PMS', notes: 'Oil change, EVAP purge valve replaced' },
    ],
  },
  {
    unitId: 'NT-014', ccs: 28, status: 'Critical',
    coolantTemp: 112, fuelTrim: 12.5, batteryVoltage: 11.2,
    storedDTCs: ['P0300', 'P0128', 'P0507'], dtcDescriptions: ['Random/Multiple Cylinder Misfire', 'Coolant Thermostat Below Regulating Temp', 'Idle Air Control System RPM Higher Than Expected'],
    odometer: 82500, lastServiceKm: 80000, nextServiceKm: 90000,
    serviceInterval: 10000, kmUntilService: 7500,
    estimatedServiceDate: '2027-01-30',
    serviceHistory: [
      { date: '2026-01-20', km: 60000, type: 'PMS', notes: 'Oil change' },
      { date: '2026-05-12', km: 70000, type: 'Major', notes: 'Timing belt, water pump' },
      { date: '2026-09-05', km: 80000, type: 'PMS', notes: 'Oil change, ignition coil replacement' },
    ],
  },
  {
    unitId: 'NT-015', ccs: 72, status: 'Good',
    coolantTemp: 94, fuelTrim: 3.2, batteryVoltage: 12.3,
    storedDTCs: [], dtcDescriptions: [],
    odometer: 76300, lastServiceKm: 70000, nextServiceKm: 80000,
    serviceInterval: 10000, kmUntilService: 3700,
    estimatedServiceDate: '2026-12-08',
    serviceHistory: [
      { date: '2026-03-18', km: 55000, type: 'PMS', notes: 'Oil change' },
      { date: '2026-07-10', km: 65000, type: 'PMS', notes: 'Oil change, suspension check' },
      { date: '2026-10-20', km: 70000, type: 'Major', notes: 'Alternator replacement, belt change' },
    ],
  },
];

// ---------------------------------------------------------------------------
// 9. MAINTENANCE_SCHEDULE
// ---------------------------------------------------------------------------
export const MAINTENANCE_SCHEDULE = [
  { unitId: 'NT-007', type: 'Emergency Repair',       date: '2026-11-05', priority: 'critical', description: 'Engine overheating — radiator and thermostat replacement' },
  { unitId: 'NT-014', type: 'Major Overhaul',         date: '2026-11-06', priority: 'critical', description: 'Multiple misfires — ignition system overhaul, thermostat replacement' },
  { unitId: 'NT-003', type: 'Diagnostic Check',       date: '2026-11-08', priority: 'high',     description: 'Cylinder 1 misfire investigation — spark plug, coil pack test' },
  { unitId: 'NT-005', type: 'Emission System Repair', date: '2026-11-10', priority: 'high',     description: 'Lean condition and catalyst efficiency — O2 sensor, catalytic converter inspection' },
  { unitId: 'NT-013', type: 'EVAP System Repair',     date: '2026-11-12', priority: 'medium',   description: 'EVAP large leak — gas cap, purge valve, charcoal canister inspection' },
  { unitId: 'NT-015', type: 'Preventive Maintenance', date: '2026-12-08', priority: 'medium',   description: 'Scheduled PMS — oil change, filter, belt inspection' },
  { unitId: 'NT-001', type: 'Preventive Maintenance', date: '2026-12-15', priority: 'low',      description: 'Scheduled PMS — oil change, brake inspection, fluid top-up' },
  { unitId: 'NT-010', type: 'Preventive Maintenance', date: '2026-12-20', priority: 'low',      description: 'Scheduled PMS — oil change, tire rotation' },
  { unitId: 'NT-009', type: 'Preventive Maintenance', date: '2026-12-28', priority: 'low',      description: 'Scheduled PMS — oil change, alignment check' },
  { unitId: 'NT-011', type: 'Preventive Maintenance', date: '2027-01-15', priority: 'low',      description: 'Scheduled PMS — oil change, coolant flush' },
  { unitId: 'NT-002', type: 'Preventive Maintenance', date: '2027-01-20', priority: 'low',      description: 'Scheduled PMS — oil change, spark plug check' },
  { unitId: 'NT-006', type: 'Preventive Maintenance', date: '2027-01-25', priority: 'low',      description: 'Scheduled PMS — oil change, coolant flush' },
  { unitId: 'NT-004', type: 'Preventive Maintenance', date: '2027-01-10', priority: 'low',      description: 'Scheduled PMS — oil change, brake pads inspection' },
  { unitId: 'NT-008', type: 'Preventive Maintenance', date: '2027-02-10', priority: 'low',      description: 'Scheduled PMS — oil change, tire rotation, alignment' },
  { unitId: 'NT-012', type: 'Preventive Maintenance', date: '2027-02-05', priority: 'low',      description: 'Scheduled PMS — oil change, coolant top-up' },
];

// ---------------------------------------------------------------------------
// 10. RENTAL_RETURNS_DATA  — daily boundary tracking per unit
// ---------------------------------------------------------------------------
export const RENTAL_RETURNS_DATA = [
  {
    unitId: 'NT-001', driver: 'Juan Dela Cruz',
    dailyRemittance: 800, collected: 800, status: 'Paid',
    perKm: 12.50, activeHours: 10.5,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 800, status: 'Paid' },
    ],
  },
  {
    unitId: 'NT-002', driver: 'Ricardo Santos',
    dailyRemittance: 800, collected: 800, status: 'Paid',
    perKm: 11.80, activeHours: 10.2,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 700, status: 'Partial' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 800, status: 'Paid' },
    ],
  },
  {
    unitId: 'NT-003', driver: 'Pedro Reyes',
    dailyRemittance: 800, collected: 650, status: 'Partial',
    perKm: 10.20, activeHours: 8.8,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 650, status: 'Partial' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 600, status: 'Partial' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 700, status: 'Partial' },
      { day: 'Sun', collected: 650, status: 'Partial' },
    ],
  },
  {
    unitId: 'NT-004', driver: 'Marco Villanueva',
    dailyRemittance: 800, collected: 800, status: 'Paid',
    perKm: 13.10, activeHours: 8.0,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 0,   status: 'Unrented' },
    ],
  },
  {
    unitId: 'NT-005', driver: 'Antonio Garcia',
    dailyRemittance: 800, collected: 800, status: 'Paid',
    perKm: 10.90, activeHours: 10.8,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 800, status: 'Paid' },
    ],
  },
  {
    unitId: 'NT-006', driver: 'Roberto Mendoza',
    dailyRemittance: 800, collected: 800, status: 'Paid',
    perKm: 11.50, activeHours: 9.2,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 500, status: 'Partial' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 800, status: 'Paid' },
    ],
  },
  {
    unitId: 'NT-007', driver: 'Eduardo Ramos',
    dailyRemittance: 800, collected: 800, status: 'Paid',
    perKm: 10.40, activeHours: 11.0,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 800, status: 'Paid' },
    ],
  },
  {
    unitId: 'NT-008', driver: 'Fernando Aquino',
    dailyRemittance: 800, collected: 800, status: 'Paid',
    perKm: 12.20, activeHours: 9.8,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 0,   status: 'Unrented' },
      { day: 'Sun', collected: 800, status: 'Paid' },
    ],
  },
  {
    unitId: 'NT-009', driver: 'Gabriel Torres',
    dailyRemittance: 800, collected: 700, status: 'Partial',
    perKm: 11.00, activeHours: 10.0,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 700, status: 'Partial' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 700, status: 'Partial' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 700, status: 'Partial' },
    ],
  },
  {
    unitId: 'NT-010', driver: 'Miguel Pangilinan',
    dailyRemittance: 800, collected: 800, status: 'Paid',
    perKm: 14.10, activeHours: 7.5,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 0,   status: 'Unrented' },
    ],
  },
  {
    unitId: 'NT-011', driver: 'Carlos Bautista',
    dailyRemittance: 800, collected: 0, status: 'Unrented',
    perKm: 0, activeHours: 4.0,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 0,   status: 'Unrented' },
      { day: 'Thu', collected: 0,   status: 'Unrented' },
      { day: 'Fri', collected: 800, status: 'Paid' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 0,   status: 'Unrented' },
    ],
  },
  {
    unitId: 'NT-012', driver: 'Rafael Dominguez',
    dailyRemittance: 800, collected: 0, status: 'Unrented',
    perKm: 0, activeHours: 3.0,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 0,   status: 'Unrented' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 0,   status: 'Unrented' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 800, status: 'Paid' },
    ],
  },
  {
    unitId: 'NT-013', driver: 'Dennis Navarro',
    dailyRemittance: 800, collected: 500, status: 'Partial',
    perKm: 9.80, activeHours: 2.5,
    weeklyData: [
      { day: 'Mon', collected: 500, status: 'Partial' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 500, status: 'Partial' },
      { day: 'Thu', collected: 800, status: 'Paid' },
      { day: 'Fri', collected: 500, status: 'Partial' },
      { day: 'Sat', collected: 800, status: 'Paid' },
      { day: 'Sun', collected: 500, status: 'Partial' },
    ],
  },
  {
    unitId: 'NT-014', driver: 'Oscar Librado',
    dailyRemittance: 800, collected: 0, status: 'Maintenance',
    perKm: 0, activeHours: 0,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 0, status: 'Maintenance' },
      { day: 'Thu', collected: 0, status: 'Maintenance' },
      { day: 'Fri', collected: 0, status: 'Maintenance' },
      { day: 'Sat', collected: 0, status: 'Maintenance' },
      { day: 'Sun', collected: 0, status: 'Maintenance' },
    ],
  },
  {
    unitId: 'NT-015', driver: 'Ernesto Salazar',
    dailyRemittance: 800, collected: 0, status: 'Maintenance',
    perKm: 0, activeHours: 0,
    weeklyData: [
      { day: 'Mon', collected: 800, status: 'Paid' },
      { day: 'Tue', collected: 800, status: 'Paid' },
      { day: 'Wed', collected: 800, status: 'Paid' },
      { day: 'Thu', collected: 0, status: 'Maintenance' },
      { day: 'Fri', collected: 0, status: 'Maintenance' },
      { day: 'Sat', collected: 0, status: 'Maintenance' },
      { day: 'Sun', collected: 0, status: 'Maintenance' },
    ],
  },
];

// ---------------------------------------------------------------------------
// 11. RENTAL_SUMMARY  — aggregate rental / boundary metrics
// ---------------------------------------------------------------------------
export const RENTAL_SUMMARY = {
  totalExpected: 12000,   // ₱800 × 15 units
  totalCollected: 10400,
  collectionRate: 86.7,
  avgPerKm: 11.25,
  totalActiveHours: 142,
  unrentedDays: 5,
  maintenanceDays: 3,
};

// ---------------------------------------------------------------------------
// 12. KPI_HERO_METRICS  — 9 executive dashboard cards
// ---------------------------------------------------------------------------
export const KPI_HERO_METRICS = [
  { id: 1, title: 'Fleet OOI',              value: '82.4', unit: '%',    trend: '+2.1%',  isPositive: true,  icon: 'gauge' },
  { id: 2, title: 'Fleet FCI',              value: '78.6', unit: '%',    trend: '-1.3%',  isPositive: false, icon: 'heartPulse' },
  { id: 3, title: 'Utilization Rate',       value: '86.7', unit: '%',    trend: '+3.5%',  isPositive: true,  icon: 'activity' },
  { id: 4, title: 'PM Compliance',          value: '91.2', unit: '%',    trend: '+0.8%',  isPositive: true,  icon: 'clipboardCheck' },
  { id: 5, title: 'Downtime',              value: '4.2',  unit: 'hrs',  trend: '-1.0 hr', isPositive: true,  icon: 'clock' },
  { id: 6, title: 'Collection Rate',        value: '86.7', unit: '%',    trend: '-2.4%',  isPositive: false, icon: 'wallet' },
  { id: 7, title: 'Total Trips',            value: '347',  unit: '',     trend: '+12',    isPositive: true,  icon: 'route' },
  { id: 8, title: 'Idle Duration',          value: '38',   unit: 'min',  trend: '-5 min', isPositive: true,  icon: 'timer' },
  { id: 9, title: 'Alert Confirmation Rate', value: '94.1', unit: '%',   trend: '+1.6%',  isPositive: true,  icon: 'bellCheck' },
];

// ---------------------------------------------------------------------------
// 13. OOI_BY_UNIT  — per-unit OOI / FCI / utilization
// ---------------------------------------------------------------------------
export const OOI_BY_UNIT = [
  { unit: 'NT-001', ooi: 85, fci: 78, utilization: 92 },
  { unit: 'NT-002', ooi: 82, fci: 80, utilization: 90 },
  { unit: 'NT-003', ooi: 68, fci: 55, utilization: 78 },
  { unit: 'NT-004', ooi: 88, fci: 82, utilization: 85 },
  { unit: 'NT-005', ooi: 72, fci: 48, utilization: 94 },
  { unit: 'NT-006', ooi: 84, fci: 76, utilization: 88 },
  { unit: 'NT-007', ooi: 60, fci: 35, utilization: 96 },
  { unit: 'NT-008', ooi: 90, fci: 85, utilization: 89 },
  { unit: 'NT-009', ooi: 78, fci: 72, utilization: 87 },
  { unit: 'NT-010', ooi: 92, fci: 88, utilization: 82 },
  { unit: 'NT-011', ooi: 75, fci: 74, utilization: 55 },
  { unit: 'NT-012', ooi: 80, fci: 82, utilization: 50 },
  { unit: 'NT-013', ooi: 65, fci: 58, utilization: 45 },
  { unit: 'NT-014', ooi: 40, fci: 25, utilization: 0 },
  { unit: 'NT-015', ooi: 55, fci: 68, utilization: 0 },
];

// ---------------------------------------------------------------------------
// 14. FCI_BY_DAY  — 7 days of Fleet Condition Index
// ---------------------------------------------------------------------------
export const FCI_BY_DAY = [
  { day: 'Mon', fci: 82, target: 80 },
  { day: 'Tue', fci: 80, target: 80 },
  { day: 'Wed', fci: 78, target: 80 },
  { day: 'Thu', fci: 76, target: 80 },
  { day: 'Fri', fci: 79, target: 80 },
  { day: 'Sat', fci: 81, target: 80 },
  { day: 'Sun', fci: 77, target: 80 },
];

// ---------------------------------------------------------------------------
// 15. ROUTE_EFFICIENCY_DATA  — congestion stratification by zone
// ---------------------------------------------------------------------------
export const ROUTE_EFFICIENCY_DATA = [
  { zone: 'Pansol',    efficiency: 62, congestion: 'Heavy',    trips: 78 },
  { zone: 'Bukal',     efficiency: 74, congestion: 'Moderate', trips: 52 },
  { zone: 'Los Baños', efficiency: 58, congestion: 'Heavy',    trips: 65 },
  { zone: 'Turbina',   efficiency: 70, congestion: 'Moderate', trips: 58 },
  { zone: 'Mayapa',    efficiency: 82, congestion: 'Light',    trips: 40 },
];

// ---------------------------------------------------------------------------
// 16. ECO_DRIVING_SCORECARD  — per driver eco metrics
// ---------------------------------------------------------------------------
export const ECO_DRIVING_SCORECARD = [
  { driver: 'Juan Dela Cruz',    unitId: 'NT-001', avgRPM: 2400, ecoDisengagements: 8,  idleDuration: 22,  ecoScore: 72 },
  { driver: 'Ricardo Santos',    unitId: 'NT-002', avgRPM: 2200, ecoDisengagements: 5,  idleDuration: 18,  ecoScore: 81 },
  { driver: 'Pedro Reyes',       unitId: 'NT-003', avgRPM: 2600, ecoDisengagements: 12, idleDuration: 30,  ecoScore: 58 },
  { driver: 'Marco Villanueva',  unitId: 'NT-004', avgRPM: 2100, ecoDisengagements: 3,  idleDuration: 35,  ecoScore: 85 },
  { driver: 'Antonio Garcia',    unitId: 'NT-005', avgRPM: 2800, ecoDisengagements: 14, idleDuration: 15,  ecoScore: 54 },
  { driver: 'Roberto Mendoza',   unitId: 'NT-006', avgRPM: 2500, ecoDisengagements: 10, idleDuration: 25,  ecoScore: 65 },
  { driver: 'Eduardo Ramos',     unitId: 'NT-007', avgRPM: 2900, ecoDisengagements: 16, idleDuration: 12,  ecoScore: 48 },
  { driver: 'Fernando Aquino',   unitId: 'NT-008', avgRPM: 2150, ecoDisengagements: 4,  idleDuration: 20,  ecoScore: 84 },
  { driver: 'Gabriel Torres',    unitId: 'NT-009', avgRPM: 2350, ecoDisengagements: 7,  idleDuration: 28,  ecoScore: 74 },
  { driver: 'Miguel Pangilinan', unitId: 'NT-010', avgRPM: 2050, ecoDisengagements: 2,  idleDuration: 40,  ecoScore: 88 },
  { driver: 'Carlos Bautista',   unitId: 'NT-011', avgRPM: 2300, ecoDisengagements: 6,  idleDuration: 95,  ecoScore: 70 },
  { driver: 'Rafael Dominguez',  unitId: 'NT-012', avgRPM: 2200, ecoDisengagements: 4,  idleDuration: 120, ecoScore: 76 },
  { driver: 'Dennis Navarro',    unitId: 'NT-013', avgRPM: 2450, ecoDisengagements: 9,  idleDuration: 140, ecoScore: 62 },
  { driver: 'Oscar Librado',     unitId: 'NT-014', avgRPM: 2700, ecoDisengagements: 13, idleDuration: 0,   ecoScore: 45 },
  { driver: 'Ernesto Salazar',   unitId: 'NT-015', avgRPM: 2550, ecoDisengagements: 11, idleDuration: 0,   ecoScore: 55 },
];
