"""Run from repository root with the Kaggle SDNET2018 archive as argument. Requires Pillow."""
import base64, io, json, random, sys, zipfile
from PIL import Image, ImageStat
rng = random.Random(4032)
rows = []
with zipfile.ZipFile(sys.argv[1]) as z:
    for label, n in [('Cracked',53),('Non-cracked',197)]:
        paths = sorted(p for p in z.namelist() if p.startswith('Walls/'+label+'/') and p.endswith('.jpg'))
        for path in rng.sample(paths,n):
            raw = z.read(path)
            im = Image.open(io.BytesIO(raw)).convert('L')
            s = ImageStat.Stat(im)
            rows.append(dict(path=path, pos=label=='Cracked', light=round(s.mean[0]), contrast=round(s.stddev[0],1), src='data:image/jpeg;base64,'+base64.b64encode(raw).decode()))
rng.shuffle(rows)
with open('samples.js','w') as f:
    f.write('const samples = [\n'+',\n'.join(map(json.dumps,rows))+'\n];\n')
