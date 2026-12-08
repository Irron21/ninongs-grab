# Update GeospatialRouteProfiling.jsx
geo_path = r'c:\Users\panga\Documents\ninongs-taxi\client\src\pages\desktop\GeospatialRouteProfiling.jsx'

with open(geo_path, 'r', encoding='utf-8') as f:
    geo_content = f.read()

# 1. Update imports to include resolveLocation and resolveBottleneck
old_import = '''import { 
  DYNAMIC_BOTTLENECK_CATALOG,
  getDynamicallyDetectedBottlenecks,
  TIME_OF_DAY_PRESETS,
  GOOGLE_MAPS_LOCATIONS,
  calculateFreeTurnByTurnRoutes,
  getDistanceKm
} from '../../mockData/fleetData';'''

new_import = '''import { 
  DYNAMIC_BOTTLENECK_CATALOG,
  getDynamicallyDetectedBottlenecks,
  TIME_OF_DAY_PRESETS,
  GOOGLE_MAPS_LOCATIONS,
  calculateFreeTurnByTurnRoutes,
  getDistanceKm,
  resolveLocation,
  resolveBottleneck
} from '../../mockData/fleetData';'''

assert old_import in geo_content, "old_import not found in GeospatialRouteProfiling.jsx"
geo_content = geo_content.replace(old_import, new_import)

# 2. Update initial useState for originLocation, destLocation, selectedBottleneck
old_state_init = '''  // Inspection Focus & Manual Toggles
  const [selectedDate, setSelectedDate] = useState('2026-11-04');
  const [selectedBottleneck, setSelectedBottleneck] = useState(null);
  const [hiddenBottleneckIds, setHiddenBottleneckIds] = useState({});
  const [isScanning, setIsScanning] = useState(false);

  // GOOGLE MAPS STYLE CUSTOMIZABLE ORIGIN & DESTINATION ROUTE ANALYSIS
  const [originLocation, setOriginLocation] = useState(GOOGLE_MAPS_LOCATIONS[0]); // SM City Calamba
  const [destLocation, setDestLocation] = useState(GOOGLE_MAPS_LOCATIONS[4]); // Southwoods Mall (Biñan)'''

new_state_init = '''  // Inspection Focus & Manual Toggles
  const [selectedDate, setSelectedDate] = useState('2026-11-04');
  const [selectedBottleneck, setSelectedBottleneck] = useState(() => {
    if (navPayload?.focusBottleneckId || navPayload?.dominantHotspot) {
      return resolveBottleneck(navPayload.focusBottleneckId, navPayload.dominantHotspot);
    }
    return null;
  });
  const [hiddenBottleneckIds, setHiddenBottleneckIds] = useState({});
  const [isScanning, setIsScanning] = useState(false);

  // GOOGLE MAPS STYLE CUSTOMIZABLE ORIGIN & DESTINATION ROUTE ANALYSIS
  const [originLocation, setOriginLocation] = useState(() => {
    if (navPayload?.originId || navPayload?.originName) {
      return resolveLocation(navPayload.originId, navPayload.originName) || GOOGLE_MAPS_LOCATIONS[0];
    }
    return GOOGLE_MAPS_LOCATIONS[0]; // SM City Calamba
  });

  const [destLocation, setDestLocation] = useState(() => {
    if (navPayload?.destId || navPayload?.destName) {
      return resolveLocation(navPayload.destId, navPayload.destName) || GOOGLE_MAPS_LOCATIONS[4];
    }
    return GOOGLE_MAPS_LOCATIONS[4]; // Southwoods Mall (Biñan)
  });'''

assert old_state_init in geo_content, "old_state_init not found"
geo_content = geo_content.replace(old_state_init, new_state_init)

# 3. Update useEffect for navPayload
old_nav_eff = '''  // Synchronize with external navigation (e.g. Inspect Corridor from RNN Trip Auditor)
  useEffect(() => {
    if (navPayload?.originId || navPayload?.destId || navPayload?.focusBottleneckId) {
      if (navPayload.originId) {
        const foundOrigin = GOOGLE_MAPS_LOCATIONS.find(l => l.id === navPayload.originId);
        if (foundOrigin) setOriginLocation(foundOrigin);
      }
      if (navPayload.destId) {
        const foundDest = GOOGLE_MAPS_LOCATIONS.find(l => l.id === navPayload.destId);
        if (foundDest) setDestLocation(foundDest);
      }
      if (navPayload.focusBottleneckId) {
        const foundBn = DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id === navPayload.focusBottleneckId);
        if (foundBn) setSelectedBottleneck(foundBn);
      }
    }
  }, [navPayload]);'''

new_nav_eff = '''  // Synchronize with external navigation (e.g. Inspect Route from RNN Trip Auditor)
  useEffect(() => {
    if (navPayload) {
      const foundOrigin = resolveLocation(navPayload.originId, navPayload.originName);
      const foundDest = resolveLocation(navPayload.destId, navPayload.destName);
      const foundBn = resolveBottleneck(navPayload.focusBottleneckId, navPayload.dominantHotspot);

      if (foundOrigin) setOriginLocation(foundOrigin);
      if (foundDest) setDestLocation(foundDest);
      if (foundBn) setSelectedBottleneck(foundBn);
    }
  }, [navPayload]);'''

assert old_nav_eff in geo_content, "old_nav_eff not found"
geo_content = geo_content.replace(old_nav_eff, new_nav_eff)

with open(geo_path, 'w', encoding='utf-8') as f:
    f.write(geo_content)

print("SUCCESS: GeospatialRouteProfiling.jsx updated with resolvers!")

# Update RNNForecasting.jsx
rnn_path = r'c:\Users\panga\Documents\ninongs-taxi\client\src\pages\desktop\RNNForecasting.jsx'

with open(rnn_path, 'r', encoding='utf-8') as f:
    rnn_content = f.read()

old_rnn_btn = '''              <button 
                className="btn-primary"
                onClick={() => {
                  const trip = selectedTripDetail;
                  setSelectedTripDetail(null);
                  if (onNavigate) {
                    onNavigate('routes', {
                      originId: trip.originId || 'sm-calamba',
                      destId: trip.destId || 'southwoods-mall',
                      focusBottleneckId: trip.focusBottleneckId || 'bn-pansol-hotsprings',
                      tripId: trip.tripId
                    });
                  }
                }}
              >
                View Trip Route on Traffic Map
              </button>'''

new_rnn_btn = '''              <button 
                className="btn-primary"
                onClick={() => {
                  const trip = selectedTripDetail;
                  setSelectedTripDetail(null);
                  if (onNavigate) {
                    const rawSegments = trip.trajectory ? trip.trajectory.split(/\\s*->\\s*/) : [];
                    const originStr = rawSegments[0] || 'SM Calamba';
                    const destStr = rawSegments[rawSegments.length - 1] || 'Southwoods Mall';

                    onNavigate('routes', {
                      originId: trip.originId || (originStr.toLowerCase().includes('calamba') ? 'sm-calamba' : undefined),
                      destId: trip.destId || (destStr.toLowerCase().includes('banos') || destStr.toLowerCase().includes('baños') ? 'uplb-gate' : undefined),
                      originName: originStr,
                      destName: destStr,
                      focusBottleneckId: trip.focusBottleneckId,
                      dominantHotspot: trip.dominantHotspot,
                      trajectory: trip.trajectory,
                      tripId: trip.tripId
                    });
                  }
                }}
              >
                View Trip Route on Traffic Map
              </button>'''

assert old_rnn_btn in rnn_content, "old_rnn_btn not found"
rnn_content = rnn_content.replace(old_rnn_btn, new_rnn_btn)

with open(rnn_path, 'w', encoding='utf-8') as f:
    f.write(rnn_content)

print("SUCCESS: RNNForecasting.jsx updated with trajectory parsing on redirect!")
