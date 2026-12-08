path = r'c:\Users\panga\Documents\ninongs-taxi\client\src\mockData\fleetData.js'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Fix IDs in COMPLETED_TRIPS_AUDITOR
content = content.replace("destId: 'los-banos-gate'", "destId: 'uplb-gate'")
content = content.replace("originId: 'los-banos-gate'", "originId: 'uplb-gate'")
content = content.replace("destId: 'cabuyao-center'", "destId: 'cabuyao-poblacion'")
content = content.replace("focusBottleneckId: 'bn-pansol-hotsprings'", "focusBottleneckId: 'bn-pansol-strip'")
content = content.replace("focusBottleneckId: 'bn-turbina-junction'", "focusBottleneckId: 'bn-turbina-interchange'")
content = content.replace("focusBottleneckId: 'bn-mayapa-slex'", "focusBottleneckId: 'bn-mayapa-slex-feeder'")

# 2. Add resolveLocation and resolveBottleneck helper functions
resolvers = '''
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
'''

if 'export function resolveLocation' not in content:
    content += '\n' + resolvers

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESS: fleetData.js updated with resolvers and corrected IDs!")
