"""Generate the marketplace from the native plugin packages."""
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
NAMESPACE = 'io.picobot'


def picobot_extension(document, location):
    """Reject misplaced metadata before writing a catalog missing prompts or auth hints."""
    extensions = document.get('extensions', {})
    if not isinstance(extensions, dict) or set(extensions) - {NAMESPACE}:
        raise ValueError(f'Use only {NAMESPACE} in {location} extensions')
    metadata = extensions.get(NAMESPACE, {})
    if not isinstance(metadata, dict):
        raise ValueError(f'Expected an object for {NAMESPACE} in {location}')
    return metadata


# Preserve curated order across categories in the limited all-sources view.
categories = json.loads((ROOT / 'categories.json').read_text(encoding='utf-8'))
folders = {p.name for p in (ROOT / 'plugins').iterdir() if p.is_dir()}
if folders != set(categories):
    sys.exit(f'Plugin directories and categories.json disagree: {sorted(folders ^ set(categories))}')

items = []
for slug, category in categories.items():
    folder = ROOT / 'plugins' / slug
    if not isinstance(category, str) or not category.strip():
        raise ValueError(f'Missing category for {slug}')
    manifest = json.loads((folder / 'plugin.json').read_text(encoding='utf-8'))
    name = manifest['name']
    if name != folder.name or not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*', name):
        raise ValueError(f'Invalid plugin name in {folder}')
    if not (folder / 'LICENSE').is_file():
        raise ValueError(f'Missing license for {name}')
    icons = [path for path in (folder / 'assets').glob('icon.*')
             if path.suffix in {'.svg', '.png', '.webp'} and path.is_file()]
    if len(icons) != 1 or not 0 < icons[0].stat().st_size <= 512 * 1024:
        raise ValueError(f'Expected one supported icon up to 512 KiB for {name}')
    icon = icons[0]
    item = {k: manifest[k] for k in ('name', 'displayName', 'description', 'version',
            'author', 'homepage', 'repository', 'license', 'keywords')}
    for key in ('privacyPolicyUrl', 'termsOfServiceUrl'):
        if key in manifest:
            item[key] = manifest[key]
    ext = picobot_extension(manifest, f'{name}/plugin.json')
    preview = {key: ext[key] for key in ('example_prompts', 'example_prompts_i18n') if key in ext}
    if preview:
        variants = [preview.get('example_prompts', []), *preview.get('example_prompts_i18n', {}).values()]
        for prompts in variants:
            if not isinstance(prompts, list) or len(prompts) > 6 or any(
                    not isinstance(p, str) or not 1 <= len(p.strip()) <= 400 for p in prompts):
                raise ValueError(f'Invalid example prompts for {name}')
        item['extensions'] = {NAMESPACE: preview}
    if not (folder / 'mcp.json').exists() and not list((folder / 'skills').glob('*/SKILL.md')):
        raise ValueError(f'No MCP server or skill in {name}')
    if (folder / 'mcp.json').exists():
        servers = json.loads((folder / 'mcp.json').read_text())['mcpServers']
        if not servers:
            raise ValueError(f'Empty MCP configuration for {name}')
        for server, spec in servers.items():
            picobot_extension(spec, f'{name}/mcp.json ({server})')
        item['transports'] = sorted({s['type'] for s in servers.values()})
    item.update(source='./plugins/' + name, category=category,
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
