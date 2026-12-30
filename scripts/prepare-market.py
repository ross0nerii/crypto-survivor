"""Reproduce the two static, licensed derived price datasets from downloaded inputs."""
import argparse, csv, json, math, hashlib
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('btc_json',type=Path);p.add_argument('eth_csv',type=Path);p.add_argument('--end',default='2026-12-28')
p.add_argument('--output',type=Path,default=Path(__file__).resolve().parent.parent/'docs/market')
a=p.parse_args();a.output.mkdir(exist_ok=True,parents=True)
btc=json.loads(a.btc_json.read_text())
rows=[(date,v['c']) for date,v in sorted(btc.items()) if '2013-01-01'<=date<=a.end and 0<v.get('c',0)<1e8]
(a.output/'btc.csv').write_text('date,usd\n'+''.join(f'{d},{v}\n' for d,v in rows))
eth={}
with a.eth_csv.open(newline='') as f:
 for r in csv.DictReader(f):
  ts=r['round_updated_at_utc'];date=ts[:10]
  if r['answer_status']!='ok' or not '2020-01-15'<=date<=a.end:continue
  value=float(r['answer_normalized'])
  if not math.isfinite(value) or not 0<value<1e8:continue
  if date not in eth or ts>eth[date][0]:eth[date]=(ts,value)
(a.output/'eth.csv').write_text('date,usd\n'+''.join(f'{d},{v[1]:.6f}\n' for d,v in sorted(eth.items())))
for name in ['btc.csv','eth.csv']:
 file=a.output/name;print(name,hashlib.sha256(file.read_bytes()).hexdigest())
