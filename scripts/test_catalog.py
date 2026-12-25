"""Check that publishing preserves PicoBot prompts and MCP metadata."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


class CatalogTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.script = self.root / 'scripts' / 'catalog.py'
        self.script.parent.mkdir()
        shutil.copyfile(Path(__file__).with_name('catalog.py'), self.script)
        (self.root / 'categories.json').write_text('{"sample":"Data"}')
        self.plugin = self.root / 'plugins' / 'sample'
        (self.plugin / 'assets').mkdir(parents=True)
        (self.plugin / 'assets' / 'icon.svg').write_text('<svg/>')
        (self.plugin / 'LICENSE').write_text('MIT')
        self.prompts = {
            'example_prompts': ['Show recent activity.'],
            'example_prompts_i18n': {'zh-Hans': ['查看最近的动态。']},
        }
        self.manifest = {
            'name': 'sample', 'displayName': 'Sample', 'description': 'Sample plugin',
            'version': '1.0.0', 'author': {'name': 'PicoBot'}, 'license': 'MIT',
            'homepage': 'https://example.org', 'repository': 'https://example.org',
            'keywords': [], 'extensions': {'io.picobot': {**self.prompts, 'hooks': []}},
        }
        self.server = {'type': 'streamable-http', 'url': 'https://example.org/mcp',
                       'extensions': {'io.picobot': {'default_auth': 'none'}}}

    def generate(self):
        (self.plugin / 'plugin.json').write_text(json.dumps(self.manifest))
        (self.plugin / 'mcp.json').write_text(json.dumps({'mcpServers': {'sample': self.server}}))
        return subprocess.run([sys.executable, str(self.script)], capture_output=True, text=True)

    def test_only_prompt_fields_appear_in_catalog(self):
        result = self.generate()
        self.assertEqual(result.returncode, 0, result.stderr)
        catalog = json.loads((self.root / 'marketplace.json').read_text(encoding='utf-8'))
        self.assertEqual(catalog['plugins'][0]['extensions'], {'io.picobot': self.prompts})

    def test_rejects_unrecognized_namespace_in_each_input(self):
        for filename, doc in [('plugin.json', self.manifest), ('mcp.json', self.server)]:
            with self.subTest(filename=filename):
                extensions = doc['extensions']
                doc['extensions'] = {'other.host': extensions['io.picobot']}
                result = self.generate()
                doc['extensions'] = extensions
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(f'Use only io.picobot in sample/{filename}', result.stderr)
                self.assertFalse((self.root / 'marketplace.json').exists())
