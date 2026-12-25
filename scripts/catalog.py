"""Generate the marketplace from the native plugin packages."""
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
items = []
for folder in sorted((ROOT / 'plugins').iterdir()):
    if not folder.is_dir():
        continue
    manifest = json.loads((folder / 'plugin.json').read_text(encoding='utf-8'))
    name = manifest['name']
    if name != folder.name or not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*', name):
        raise ValueError(f'Invalid plugin name in {folder}')
    if not (folder / 'LICENSE').is_file():
        raise ValueError(f'Missing license for {name}')
    icon = next((folder / 'assets').glob('icon.*'))
    item = {k: manifest[k] for k in ('name', 'displayName', 'description', 'version',
            'author', 'homepage', 'repository', 'license', 'keywords')}
    if (folder / 'mcp.json').exists():
        servers = json.loads((folder / 'mcp.json').read_text())['mcpServers']
        if not servers:
            raise ValueError(f'Empty MCP configuration for {name}')
        item['transports'] = sorted({s['type'] for s in servers.values()})
    item.update(source='./plugins/' + name, category='Productivity',
                icon=icon.relative_to(folder).as_posix())
    items.append(item)

catalog = {'name': 'picobot-plugins', 'owner': {'name': 'PicoBot'}, 'plugins': items}
data = json.dumps(catalog, ensure_ascii=False, indent=2) + '\n'
target = ROOT / 'marketplace.json'
if '--check' in sys.argv:
    if data != target.read_text(encoding='utf-8'):
        sys.exit('Regenerate marketplace.json with python3 scripts/catalog.py')
else:
    target.write_text(data, encoding='utf-8')
