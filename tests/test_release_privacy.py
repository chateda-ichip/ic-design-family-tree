"""Use synthetic values only. The fixture strings are assembled at runtime."""
import sys
import tempfile
import subprocess
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts.audit_release import allowed_path, inspect, entries

class ReleasePrivacyTests(unittest.TestCase):
    def test_source_path(self):
        self.assertTrue(allowed_path('data/scholars.json'))
        self.assertTrue(allowed_path('.github/workflows/ci.yml'))
    def test_excluded_files(self):
        for path in ['.env','dist/index.html','private/notes.md','data/dump.json','src/.cache.js','docs/screenshot.png','research/old-log.json','README.md.bak','tests/__pycache__/test.pyc','../README.md']:
            self.assertFalse(allowed_path(path), path)
    def test_secret_token(self):
        fake = 'gh' + 'p_' + 'A'*36
        self.assertIn('credential-like token',inspect('README.md',fake.encode()))
    def test_contact(self):
        fake = 'synthetic' + '@' + 'invalid-mail.test'
        self.assertTrue(inspect('README.md',fake.encode()))
        self.assertFalse(inspect('README.md',b'example@example.org'))
    def test_private_fields(self):
        self.assertTrue(inspect('data/scholars.json',b'[{"phone":"000"}]'))
        self.assertFalse(inspect('data/scholars.json',b'[{"name":"Example Scholar"}]'))
    def test_path_and_url(self):
        self.assertTrue(inspect('README.md',('/'+'Users/'+'fixture/project').encode()))
        self.assertTrue(inspect('README.md',('https://example.org/?'+'token='+'fixture-value').encode()))
        self.assertFalse(inspect('README.md',b'https://example.org/record?id=12'))
    def test_binary_and_invalid_json(self):
        self.assertTrue(inspect('src/page.html',b'\x00'))
        self.assertTrue(inspect('data/scholars.json',b'{'))
    def test_index_not_worktree(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp);subprocess.run(['git','init','-q',tmp],check=True)
            f=p/'README.md';f.write_text('staged fixture');subprocess.run(['git','-C',tmp,'add','README.md'],check=True)
            f.write_text('different worktree')
            self.assertEqual(dict(entries(p,'staged'))['README.md'],b'staged fixture')
            self.assertEqual(dict(entries(p,'tracked'))['README.md'],b'different worktree')

if __name__=='__main__':unittest.main()
