import copy,unittest,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from scripts.dataset import load
from scripts.prepare_contribution import prepare
class ContributionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):cls.base=load()
    def fixture(self):
        p='p-'+'1'*24;e='e-'+'2'*24;s='s-'+'3'*24
        return {'schemaVersion':1,'people':[{'id':p,'name':'TEST FIXTURE ONLY','school':None,'year':2020,'sourceIds':[s]}],'sources':{s:{'title':'Fixture source','url':'https://example.org/fixture','kind':'doctoral_alumni_roster','accessed':'2020-01-01'}},'relationships':[{'id':e,'advisor':self.base['people'][0]['id'],'student':p,'source':s,'type':'doctoral_alumnus','status':'source_backed','locator':'fixture locator','reviewed':'2020-01-01'}]}
    def test_valid_and_immutable(self):
        original=copy.deepcopy(self.base);d,report=prepare(self.base,self.fixture());self.assertEqual(len(d['people']),len(original['people'])+1);self.assertEqual(self.base,original);self.assertEqual(report['status'],'structure_checked_only')
    def test_roster(self):
        p=self.fixture();p['relationships'][0]['type']='phd_advisor';self.assertRaisesRegex(ValueError,'roster alone',prepare,self.base,p)
    def test_bad_date(self):
        p=self.fixture();p['relationships'][0]['reviewed']='2020-02-30';self.assertRaisesRegex(ValueError,'evidence',prepare,self.base,p)
    def test_existing_id_overwrite(self):
        p=self.fixture();p['people'][0]['id']=self.base['people'][0]['id'];self.assertRaisesRegex(ValueError,'duplicate new scholar ID',prepare,self.base,p)
    def test_portrait_rejected(self):
        p=self.fixture();p['people'][0]['photo']='https://example.org';self.assertRaisesRegex(ValueError,'Invalid new scholar',prepare,self.base,p)
if __name__=='__main__':unittest.main()
