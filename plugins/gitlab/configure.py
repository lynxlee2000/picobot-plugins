"""Set up the local GitLab connector without putting credentials in shell history."""
import argparse
from getpass import getpass
import json
import os
from pathlib import Path
import tempfile
from urllib.parse import urlsplit

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('url', help='GitLab base URL, optionally ending in /api/v4')
parser.add_argument('--mode', choices=['readonly', 'developer', 'full'],
                    help='Default for new connections is developer. Rotation preserves the existing mode.')
parser.add_argument('--allow-http', action='store_true', help='Permit plaintext tokens on a trusted network only')
parser.add_argument('--data-dir', type=Path, help='Override PLUGIN_DATA for a custom installation')
args = parser.parse_args()
url = urlsplit(args.url)
if (not url.hostname or url.username is not None or url.query or url.fragment
        or url.scheme not in ('http', 'https')):
    parser.error('Expected an HTTP(S) GitLab URL without credentials, query or fragment')
if url.scheme == 'http' and not args.allow_http:
    parser.error('HTTP exposes your token. Use HTTPS or specify --allow-http only on a trusted network.')
home = Path(os.environ.get('PICOBOT_HOME', Path.home() / '.picobot'))
directory = args.data_dir or home / 'plugin-data' / 'gitlab'
directory.mkdir(parents=True, mode=0o700, exist_ok=True)
connection = directory / 'connection.json'
mode = args.mode
if mode is None:
    mode = 'developer'
    if connection.exists():
        try:
            mode = json.loads(connection.read_text()).get('mode', mode)
        except (ValueError, AttributeError):
            parser.error('Invalid existing connection. Specify --mode to replace it.')
        if mode not in ('readonly', 'developer', 'full'):
            parser.error('Invalid existing mode. Specify --mode to replace it.')
print('GitLab mode:', mode)
token = getpass('GitLab personal access token: ').strip()
if not token:
    parser.error('No token supplied')
config = dict(mode=mode, url=args.url, token=token, allow_http=url.scheme == 'http')
with tempfile.NamedTemporaryFile(mode='w', dir=directory, delete=False) as tmp:
    json.dump(config, tmp)
os.replace(tmp.name, directory / 'connection.json')
print('Saved GitLab connection in', directory)
