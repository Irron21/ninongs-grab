path = r'c:\Users\panga\Documents\ninongs-taxi\client\src\styles\pages\desktop-app.css'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

old_hotspot_css = '''.exceeding-item-hotspot {
    font-size: 10px;
    color: #991B1B;
    margin-top: 4px;
    font-weight: 600;
}'''

new_choke_css = '''.traj-highlighted-flow {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 2px;
}

.choke-point-highlight {
    color: #DC2626 !important;
    font-weight: 700 !important;
}

.normal-segment {
    color: #111827;
}

.traj-arrow-divider {
    margin: 0 3px;
    color: #9CA3AF;
    font-size: 9.5px;
}

.modal-footer.single-action {
    display: flex;
    justify-content: flex-end;
}'''

assert old_hotspot_css in content, "old_hotspot_css not found"
content = content.replace(old_hotspot_css, new_choke_css)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESS: updated desktop-app.css")
