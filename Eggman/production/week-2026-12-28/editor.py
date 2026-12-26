"""Create a neutral, fully packed Blender project per selected stack."""
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse, json, math, subprocess
from PIL import Image, ImageChops
from build import ROOT, CAST, build

def compile_atlas(source, node, destination):
    w,h,layers = node['size']
    raw = Image.open(source / node['strip']).convert('RGBA')
    cell = node.get('cell',1)
    parts = []
    for z in range(layers):
        cell_image = raw.crop((z*w,0,z*w+w,h))
        crop = cell_image.getchannel('A').getbbox()
        if crop:
            parts.append((z, crop, cell_image.crop(crop)))
    width = max(256, 2**math.ceil(math.log2(max(math.sqrt(sum((im.width+2)*(im.height+2) for _,_,im in parts)),w+2))))
    placement = []
    u = v = row = 0
    for z, bounds, pic in sorted(parts,key=lambda p:(-p[-1].height,p[0])):
        if u+pic.width+2>width:
            v += row
            u = row = 0
        row = max(row, pic.height+2)
        placement.append((u+1,v+1,z,bounds,pic))
        u += pic.width+2
    height = v + row
    atlas = Image.new('RGBA',(width,height))
    records = []
    for u,v,z,bounds,pic in placement:
        atlas.paste(pic,(u,v))
        box = (u,v,u+pic.width,v+pic.height)
        assert ImageChops.difference(pic,atlas.crop(box)).getbbox() is None
        records.append([z,*bounds,u/width,1-v/height,(u+pic.width)/width,1-(v+pic.height)/height])
    atlas.save(destination)
    return records

def export(name, dest):
    build(name, validate=True)
    folder = ROOT / name / 'layers'
    project = json.loads((folder / 'model.json').read_text())
    with TemporaryDirectory() as temp:
        temp = Path(temp)
        for i,n in enumerate(project['nodes']):
            if n.get('strip'):
                n['slices'] = compile_atlas(folder,n,temp / f'{i}.png')
        file = temp / 'stack.json'
        file.write_text(json.dumps(project))
        subprocess.run(['blender','-b','--factory-startup','-t','2','--python-exit-code','1','-P',str(Path(__file__).with_name('planes.py')),'--',str(file),str(dest)],check=True)

if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('character', choices=[*CAST,'all'])
    name=p.parse_args().character
    dest = Path(__file__).resolve().parent / 'editor'
    dest.mkdir(exist_ok=True)
    for k in (CAST if name=='all' else [name]):
        export(k,dest/(('eggman' if k=='model' else k)+'.blend'))
