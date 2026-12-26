"""Unpack the source slices and build the CPU renderer for the current machine."""
from pathlib import Path
import hashlib, os, json, sys, subprocess, zipfile, argparse, shutil
from io import BytesIO
from PIL import Image

ROOT = Path(__file__).resolve().parent / 'week' / '_egg'
CAST = ('model','props','sonic','metal','shadow','knuckles','tails','sage')

def unpack(folder, restore=False):
    pack = folder / 'strips.zip'
    layers = json.loads((folder / 'model.json').read_text())['nodes']
    parents = {None}
    needed = {}
    for node in layers:
        name = node['name']
        assert node['parent'] in parents and name not in parents, name
        parents.add(name)
        if 'strip' in node:
            needed[node['strip']] = node
    assert hashlib.sha256(pack.read_bytes()).hexdigest() == (folder/'strips.sha256').read_text().split()[0], pack
    with zipfile.ZipFile(pack) as archive:
        assert set(archive.namelist()) == set(needed)
        for key, node in needed.items():
            assert Path(key).name == key and key.endswith('.png')
            path = folder / key
            original = archive.read(key)
            if restore or not path.exists():
                path.write_bytes(original)
            current = path.read_bytes()
            if current != original:
                print('Keeping edited layer', key)
            image = Image.open(BytesIO(current))
            w, h, n = node['size']
            assert image.mode == 'RGBA' and image.size == (w*n,h), key
            assert image.getchannel('A').getbbox(), key
    print(folder.relative_to(ROOT), len(layers), 'controls,', len(needed), 'sprite strips', flush=True)

def build(name, restore=False, validate=False):
    folder = ROOT/name
    (folder/'review').mkdir(exist_ok=True)
    unpack(folder/'layers',restore)
    if name == 'props':
        unpack(folder/'actor',restore)
    if validate:
        return
    subprocess.run([os.getenv('CXX','g++'), '-O3', '-shared','-std=c++17','-fPIC','paint.cpp','-o','paint.so'], cwd=folder, check=True)
    subprocess.run([sys.executable,'stacks.py'],cwd=folder,check=True)
    if name == 'props':
        subprocess.run([sys.executable,'actor_mesh.py'],cwd=folder,check=True)
    assert (folder/'review'/'mesh.npz').exists()

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only', choices=CAST)
    parser.add_argument('--restore', action='store_true', help='Replace edited PNGs with the archived originals')
    parser.add_argument('--check',action='store_true',help='Validate and unpack the layers without compiling')
    args = parser.parse_args()
    os.environ['OPENBLAS_NUM_THREADS'] = '1'
    for name in ([args.only] if args.only else CAST):
        build(name, args.restore,args.check)
