"""Generate a fresh stable scholar (p) or relationship (e) ID."""
import argparse, uuid
p=argparse.ArgumentParser();p.add_argument('prefix',choices=['p','e']);a=p.parse_args();print(f'{a.prefix}-{uuid.uuid4().hex}')
