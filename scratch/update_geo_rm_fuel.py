path = r'c:\Users\panga\Documents\ninongs-taxi\client\src\pages\desktop\GeospatialRouteProfiling.jsx'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Remove spotlight-price-config and spotlight-right-tags from spotlight-header
old_spotlight_head = '''                <div className="spotlight-header">
                  <h4>{activeRoute.via}</h4>
                  <div className="spotlight-right-tags">
                    <span className={`efficiency-badge ${activeRoute.routeFci > 1.2 ? 'poor' : activeRoute.routeFci > 1.05 ? 'moderate' : 'good'}`}>
                      {activeRoute.efficiencyRating} (FCI: {activeRoute.routeFci})
                    </span>
                    <div className="spotlight-price-config" title="Fleet Fuel Price Baseline (Click to edit)">
                      <span className="spc-label">₱</span>
                      <input 
                        type="number"
                        step="0.50"
                        value={fuelPrice}
                        onChange={(e) => onUpdateFuelPrice && onUpdateFuelPrice(e.target.value)}
                        className="inline-price-input"
                      />
                      <span className="spc-unit">/L</span>
                    </div>
                  </div>
                </div>'''

new_spotlight_head = '''                <div className="spotlight-header">
                  <h4>{activeRoute.via}</h4>
                  <span className={`efficiency-badge ${activeRoute.routeFci > 1.2 ? 'poor' : activeRoute.routeFci > 1.05 ? 'moderate' : 'good'}`}>
                    {activeRoute.efficiencyRating} (FCI: {activeRoute.routeFci})
                  </span>
                </div>'''

assert old_spotlight_head in content, "old_spotlight_head not found"
content = content.replace(old_spotlight_head, new_spotlight_head)

# 2. Replace "Corridor Traversal Status" with "Route Traversal Status"
old_traversal_head = '<span className="traversal-label">Corridor Traversal Status</span>'
new_traversal_head = '<span className="traversal-label">Route Traversal Status</span>'
if old_traversal_head in content:
    content = content.replace(old_traversal_head, new_traversal_head)

# 3. Replace "Free-Flow Road Corridor" with "Clear Traffic Route"
old_free_flow = 'Free-Flow Road Corridor'
new_free_flow = 'Clear Traffic Route'
if old_free_flow in content:
    content = content.replace(old_free_flow, new_free_flow)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESS: GeospatialRouteProfiling.jsx updated!")
