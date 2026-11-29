import copy, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from scripts.dataset import load,validate
class DataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls): cls.base=load()
    def fixture(self): return copy.deepcopy(self.base)
    def test_corpus(self): self.assertEqual(validate(self.base)['scholars'],len(self.base['people']))
    def test_duplicate(self):
        d=self.fixture();d['people'].append(d['people'][0]);self.assertRaisesRegex(ValueError,'Duplicate scholar ID',validate,d)
    def test_missing_source(self):
        d=self.fixture();d['relationships'][0]['source']='not-found';self.assertRaisesRegex(ValueError,'Missing relationship evidence',validate,d)
    def test_new_undated(self):
        d=self.fixture(); e=next(x for x in d['relationships'] if x.get('reviewed'));e.pop('reviewed');self.assertRaisesRegex(ValueError,'Missing relationship evidence',validate,d)
    def test_cycle(self):
        d=self.fixture();e=copy.deepcopy(d['relationships'][0]);e.update(id='test-edge',advisor=e['student'],student=e['advisor'],reviewed='2026-11-29');d['relationships'].append(e);self.assertRaisesRegex(ValueError,'Cycle',validate,d)
    def test_no_photo(self):
        d=self.fixture();d['people'][0]['photo']='test';self.assertRaisesRegex(ValueError,'Portraits are out of scope',validate,d)
    def test_legacy_date_allowlist(self):
        d=self.fixture();self.assertEqual(set(d['legacyUndatedRelationshipIds']),{x['id'] for x in d['relationships'] if not x.get('reviewed')})
    def test_invalid_review_date(self):
        d=self.fixture(); e=next(x for x in d['relationships'] if x.get('reviewed'));e['reviewed']='2026-02-30';self.assertRaisesRegex(ValueError,'Missing relationship evidence',validate,d)
    def test_invalid_source_date(self):
        d=self.fixture();next(iter(d['sources'].values()))['accessed']='not a date';self.assertRaisesRegex(ValueError,'Invalid source',validate,d)
    def test_legacy_list_mismatch(self):
        d=self.fixture();d['legacyUndatedRelationshipIds'].append('invalid-legacy');self.assertRaisesRegex(ValueError,'allowlist differs',validate,d)
    def test_roster_cannot_be_formal_advisor(self):
        d=self.fixture();e=next(x for x in d['relationships'] if d['sources'][x['source']]['kind']=='doctoral_alumni_roster');e['type']='phd_advisor';self.assertRaisesRegex(ValueError,'Roster alone',validate,d)
if __name__=='__main__':unittest.main()
