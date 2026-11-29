"""Public-release hygiene gate; stdlib only. Never print matched sensitive text.

--tree checks an exported, source-only directory (before build).
--tracked checks the tracked checkout, e.g. CI.
--staged checks the actual Git index, including previously tracked files.
This is a heuristic scanner, not a guarantee that arbitrary secrets are absent.
"""
import argparse
import json
import re
import subprocess
from pathlib import Path, PurePosixPath
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
ROOT_FILES = {'.gitignore','README.md','CONTRIBUTING.md','CHANGELOG.md',
              'DATA_NOTICE.md','LICENSE','build.py','requirements-dev.txt'}
DATA_FILES = {'scholars.json','relationships.json','sources.json',
              'profile-facts.json','metadata.json','layout-anchor.json'}
RESEARCH_FILES = {'pending-review.json','rc1-resolved.json'}
MAX_BYTES = 2_000_000
PATTERNS = {
    'credential-like token': re.compile(r'\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{35}|xox[baprs]-[A-Za-z0-9-]{10,})\b'),
    'private key': re.compile(r'-{5}BEGIN (?:[A-Z]+ )*PRIVATE KEY-{5}'),
    'JWT-shaped token': re.compile(r'\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{16,}\b'),
    'literal credential assignment': re.compile(r'''(?i)\b(?:api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|passwd|authorization)\s*["']?\s*[:=]\s*["'][^"'\s]{8,}["']'''),
    'credential in URL': re.compile(r'''(?i)https?://[^\s/@"'<>]+:[^\s/@"'<>]+@|[?&](?:access_token|refresh_token|api_key|apikey|token|password|client_secret|signature|x-amz-signature|sessionid)=[^\s&"'<>]+'''),
    'local absolute path': re.compile(r'''(?i)(?<![\w.:/])/(?:Users|home|mnt/data|tmp|private/var/folders)/[^\s"'<>]+|[A-Z]:\\(?:Users|Documents and Settings)\\[^\s"'<>]+|sandbox[:]/'''),
    'credential-bearing authorization header': re.compile(r'(?i)\bBearer\s+[A-Za-z0-9_.=-]{16,}\b'),
}
EMAIL = re.compile(r'(?i)\b[A-Z0-9.!#$%&\'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b')
PRIVATE_KEYS = {'email','emailaddress','personalemail','privateemail','phone','phonenumber','mobile',
                'telephone','homeaddress','streetaddress','personaladdress','birthdate','dateofbirth',
                'birthday','nationalid','idnumber','passport','passportnumber','ssn','password',
                'apikey','accesstoken','refreshtoken','clientsecret','privatekey','sessioncookie',
                'portrait','portraitstatus','photo','image','imageurl','bankaccount','creditcard'}


def allowed_path(path):
    p = PurePosixPath(path)
    parts = p.parts
    if p.is_absolute() or '..' in parts or not parts or '\\' in path:
        return False
    if len(parts) == 1:
        return path in ROOT_FILES
    if any(x.startswith('.') for x in parts[1:]):
        return False
    root = parts[0]
    if root == 'data':
        return len(parts) == 2 and p.name in DATA_FILES
    if root == 'research':
        return len(parts) == 2 and p.name in RESEARCH_FILES
    if root == '.github':
        return (path == '.github/pull_request_template.md' or
                len(parts) == 3 and parts[1] in {'ISSUE_TEMPLATE','workflows'} and p.suffix in {'.yml','.yaml'})
    # Reviewed, text-only README artwork; do not admit arbitrary image assets.
    if path == 'docs/readme-banner.svg':
        return True
    if root in {'src','scripts','tests','docs'}:
        return (len(parts) == 2 and p.suffix in {
            'src':{'.js','.css','.html'},'scripts':{'.py','.js'},
            'tests':{'.py','.js'},'docs':{'.md','.json'},
        }[root])
    return False


def sensitive_json_keys(value):
    if isinstance(value, dict):
        for k, v in value.items():
            key = re.sub(r'[^a-z0-9]', '', k.lower())
            if key in PRIVATE_KEYS:
                yield key
            yield from sensitive_json_keys(v)
    elif isinstance(value, list):
        for item in value:
            yield from sensitive_json_keys(item)


def inspect(path, raw):
    if not allowed_path(path):
        return ['path outside source-release allowlist']
    if len(raw) > MAX_BYTES:
        return ['file larger than release limit']
    try:
        content = raw.decode('utf-8')
    except UnicodeDecodeError:
        return ['non-UTF-8 or binary file']
    if '\x00' in content:
        return ['binary or NUL-containing file']
    findings = set()
    for text in {content, unquote(content)}:
        findings.update(label for label, pattern in PATTERNS.items() if pattern.search(text))
        for match in EMAIL.finditer(text):
            domain = match.group().rsplit('@', 1)[-1].lower()
            if domain not in {'example.com','example.net','example.org','example.edu','example.invalid'}:
                findings.add('email address (use public profile URL instead)')
    if path.endswith('.json'):
        try:
            keys = list(sensitive_json_keys(json.loads(content)))
            if keys:
                findings.add('private contact, identity, credential or image field in JSON')
        except (ValueError, TypeError):
            findings.add('invalid JSON')
    return sorted(findings)


def git(root, *args):
    return subprocess.check_output(['git','-C',str(root),*args])


def entries(root, mode):
    if mode == 'tree':
        for p in sorted(root.rglob('*')):
            if p.is_symlink():
                yield p.relative_to(root).as_posix(), None
            elif p.is_file():
                yield p.relative_to(root).as_posix(), p.read_bytes()
        return
    # ls-files --stage lets the scanner reject symlinks, submodules and conflicts.
    for row in git(root, 'ls-files','--stage','-z').split(b'\0'):
        if not row:
            continue
        info, path_bytes = row.split(b'\t',1)
        kind, oid, stage = info.decode('ascii').split()
        path = path_bytes.decode('utf-8','replace')
        if kind not in {'100644','100755'} or stage != '0':
            yield path, None
            continue
        p = root / path
        if mode == 'staged':
            yield path, git(root,'cat-file','blob',oid)
        elif not p.is_file() or p.is_symlink():
            yield path, None
        else:
            yield path, p.read_bytes()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group(required=True)
    for mode in ('tree','tracked','staged'):
        modes.add_argument('--'+mode, dest='mode', action='store_const', const=mode)
    parser.add_argument('--root', type=Path, default=ROOT)
    args = parser.parse_args()
    problems, count = [], 0
    for path, raw in entries(args.root.resolve(), args.mode):
        count += 1
        findings = ['symlink, submodule, missing file or conflicted index'] if raw is None else inspect(path, raw)
        for finding in findings:
            problems.append((path, finding))
    if not count:
        raise SystemExit('FAIL: no source files to audit')
    if problems:
        # Do not print arbitrary path names or matching lines: they may contain secrets.
        for path, kind in problems:
            print('FAIL:', path.split('/')[0] if allowed_path(path) else '[disallowed path]', '—', kind)
        raise SystemExit(f'FAIL: {len(problems)} findings across {count} files. Review locally; do not post secrets to public issues.')
    print(f'PASS: {count} files, source allowlist and heuristic privacy/credential checks.')


if __name__ == '__main__':
    main()
