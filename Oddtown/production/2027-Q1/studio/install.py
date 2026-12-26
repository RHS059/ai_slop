"""Install the Q1 packs into a newly built everyday studio. Run from the checkout."""
import argparse
import html
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

HERE = Path(__file__).absolute().parent
PACKS = HERE.parent
POLICY = PACKS.parent / 'everyday'
ENGINE = Path('key/studio')
WORKBENCH = ENGINE / 'workbench.html'


def read(file):
    return json.loads(file.read_text(encoding='utf-8'))


def write(file, text):
    file.write_text(text, encoding='utf-8')


def save(file, data):
    write(file, json.dumps(data, indent=2, ensure_ascii=False) + '\n')


def options(items):
    return ''.join(f'<option value="{name}">{html.escape(label)}</option>' for name, label in items)


def integrate(root, items):
    """Register new projects in both editors. Preserve the original playback routes."""
    tours = {'tour': 'All 78 locations', 'townsets': 'Vehicles, action and weather', 'people': 'New cast'}
    paths = {'tour': '../../week/T99/project.json',
             'townsets': '../../scouts/townsets/project.json',
             'people': '../../scouts/people/project.json'}
    paths.update({e['id']: f"../../week/{e['id']}/project.json" for e in items})
    for version in (19, 20):
        f = root / ENGINE / f'workbench-v{version}.js'
        code, count = re.subn(r'const namedProjectFiles=Object\.freeze\(.*?\);',
                              'const namedProjectFiles=Object.freeze(' + json.dumps(paths) + ');',
                              f.read_text(encoding='utf-8'))
        if count != 1:
            raise ValueError('Unknown workbench edition in ' + f.name)
        write(f, code)
    picker = '<optgroup label="Tours">' + options(tours.items()) + '</optgroup>'
    for label, group in [('Q1 · picture projects', items[21:]), ('Original stories', items[:21])]:
        rows = [(e['id'], e['id'] + ' · ' + e['title'] + (' (draft)' if e['id'] == 'T22' else '')) for e in group]
        picker += f'<optgroup label="{label}">' + options(rows) + '</optgroup>'
    page = (root / WORKBENCH).read_text(encoding='utf-8')
    page, count = re.subn(r'<optgroup label="Locations">.*?(?=<optgroup id="localProjects")',
                          lambda _: picker, page, flags=re.S)
    if count != 1:
        raise ValueError('Expected everyday workbench with locations and local drafts')
    write(root / WORKBENCH, page.replace('workbench-v20.js?v=22', 'workbench-v20.js?v=q1'))
    save(root / 'episodes.json', items)


def install(root):
    def copy(src, dst):
        target = root / dst
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, target)

    def node(*args):
        subprocess.run(['node', *args], cwd=root, check=True)

    chosen = ['T22', 'T23']
    if (PACKS / 'T24/week/T24/scene.mjs').is_file():
        chosen.append('T24')
    if not (root / WORKBENCH).is_file() or not (root / 'week/T99/project.json').is_file():
        raise SystemExit('Build a fresh everyday studio and run node start.mjs there first.')
    if any((root / 'week' / tag).exists() for tag in chosen) or (root / 'verify-q1.mjs').exists():
        raise SystemExit('Q1 work already present. Use an untouched copy of the everyday studio.')
    if len(read(root / ENGINE / 'places.json')) != 63:
        raise SystemExit('Expected the 63-location starting catalog.')
    items = read(root / 'episodes.json')
    if len(items) != 21:
        raise SystemExit('Expected the original 21 projects.')
    if not (root / 'engine/bridge.node').is_file():
        raise SystemExit('Run sh engine/build.sh from the studio first.')
    node('-e', "require('@napi-rs/canvas')")
    node('verify.mjs')
    for f in ['attach.py', 'build.py', 'neutral.py', 'production.json', 'render.py',
              'release.py', 'SOUND.md', 'sound.py', 'test_sound.py']:
        copy(POLICY / f, f)
    guide = (POLICY / 'README.md').read_text(encoding='utf-8')
    write(root / 'EVERYDAY.md', '> This guide describes the T01–T21 baseline. See [the Q1 guide](README.md) for the expanded edition.\n\n' + guide.replace('/path/to/T02.mp4', 'T02.mp4'))
    audio = root / 'SOUND.md'
    write(audio, audio.read_text(encoding='utf-8').replace('/private/T22', '../private/T22'))
    for f in ('index.html', 'verify-q1.mjs', 'picture.sh'):
        copy(HERE / f, f)
    copy(HERE / 'GUIDE.md', 'README.md')
    for source, files in {
        'cast': ['week/people.mjs', 'week/people-scout.mjs', 'week/citizen.mjs',
                 'mayor-Q1.json', 'scouts/Oddtown-Cast.jpg'],
        'locations': ['week/townsets.mjs', 'week/test-townsets.mjs', 'week/scout-townsets.mjs',
                      'TOWNSETS.md', 'scouts/Oddtown-New-Locations.jpg', 'scouts/Oddtown-On-Board.jpg']
    }.items():
        for f in files:
            copy(PACKS / source / f, f)
    copy(PACKS / 'cast/README.md', 'CAST.md')
    node('week/townsets.mjs')
    node('week/people.mjs')
    node('week/scout-townsets.mjs', '--project')
    node('week/people-scout.mjs', '--project')
    node('tour.mjs')
    for tag in chosen:
        pack = PACKS / tag
        dst = Path('week') / tag
        for src in (pack / dst).iterdir():
            if src.suffix == '.mjs' or src.name in ('beats.json', 'aligned.json', 'narration.txt',
                                                    'picture.sh', 'export.sh', 'master.json', tag + '-Shots.jpg'):
                copy(src, dst / src.name)
        for src in pack.glob(tag + '-*.jpg'):
            copy(src, dst / src.name)
        copy(pack / dst / 'README.md' if (pack / dst / 'README.md').is_file() else pack / 'README.md',
             dst / 'README.md')
        node(str(dst / 'scene.mjs'))
        p = read(root / dst / 'project.json')
        beats = read(root / dst / 'beats.json')
        items.append(dict(id=tag, title=beats['title'], frames=p['frames'], shots=len(p['shots']),
                          captions=len(p['captions']), motion=sum(bool(s.get('dynamicCamera')) for s in p['shots']),
                          winter=False, locations=list(dict.fromkeys(s['stage'] for s in p['shots']))))
    integrate(root, items)
    # Place generated stills outside the distribution. The contact sheet and final cards stay in scouts.
    scout = root / 'scout.mjs'
    code = scout.read_text(encoding='utf-8').replace('T01 – T21    /    Everyday studio', 'Q1    /    Oddtown studio')
    write(scout, code)
    with tempfile.TemporaryDirectory() as temp:
        p = read(root / 'week/T99/project.json')
        samples = []
        for s in p['shots']:
            mid = (s['start'] + s['end'] - 1) // 2
            samples += [s['start'], mid, s['end'] - 1] if s['camera'].get('endEye') else [mid]
        node('engine/weekly-ring.cjs', '288', ','.join(map(str, samples)), temp,
             str(root / 'week/T99/project.json'))
        node('scout.mjs', temp)
    node('verify-q1.mjs')
    # The old distribution's checksum file only describes its unmodified contents.
    if (root / 'SHA256SUMS').is_file():
        (root / 'SHA256SUMS').rename(root / 'SHA256SUMS.everyday')
    print('Installed Oddtown Q1. Start a local HTTP server in the studio folder.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('studio', type=Path, help='Fresh studio outside the checkout')
    install(parser.parse_args().studio.resolve())
