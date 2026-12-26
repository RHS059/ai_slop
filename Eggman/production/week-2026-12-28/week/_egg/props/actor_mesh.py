import stacks
from pathlib import Path
import json
stacks.path=Path('actor')
stacks.nodes=json.loads((stacks.path/'model.json').read_text())['nodes']
for n in stacks.nodes:
 n['cell']=.5
 n['pivot']=[v*.5 for v in n['pivot']]
stacks.build('actor')
