"""Create new C1/C2 data and install tracked pipeline sources into ignored shared folder.

Existing files are accepted only when byte-identical; no asset is overwritten.
"""
import json, pathlib, shutil

APP = pathlib.Path(__file__).resolve().parents[1]
PATHS = json.loads((APP / 'tools/forge_paths.json').read_text())
SHARED = (APP / PATHS['wigShared']).resolve()

def write_new(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(value, indent=2) + '\n'
    if path.exists():
        if path.read_text(encoding='utf-8') != text:
            raise FileExistsError(path)
    else:
        path.write_text(text, encoding='utf-8')

number = lambda minimum, maximum: {'type': 'number', 'minimum': minimum, 'maximum': maximum}
enum = lambda values: {'type': 'string', 'enum': values.split('|')}
layer_props = {
    'name': {'type': 'string', 'pattern': '^Wig_[A-Za-z]+$'},
    'lockCount': {'type': 'integer', 'minimum': 0, 'maximum': 100},
    'length': number(.1, 4), 'width': number(.01, 2), 'taper': number(.01, 1),
    'rootOffset': number(0, .1), 'tilt': number(-2, 2), 'spread': number(-2, 2),
    'curl': number(0, 1), 'seed': {'type': 'integer', 'minimum': 0},
    'rootPolar': number(.01, 2), 'azimuthStart': number(-6.3, 6.3),
    'azimuthEnd': number(-6.3, 6.3), 'clearance': number(.001, .1),
}
global_props = {
    'overallLength': number(.1, 4), 'volume': number(.5, 3),
    'silhouette': enum('spiky|straight|wavy|curly'),
    'parting': enum('center|left|right|none'), 'fringeType': enum('center-parted|straight|swept|none'),
    'structure': enum('loose|ponytail|twin-tails|bun'), 'tipShape': enum('soft-point|sharp|round|blunt'),
}
schema = {
    '$schema': 'https://json-schema.org/draft/2020-12/schema',
    'title': 'Wigs V2 procedural first draft preset', 'type': 'object', 'additionalProperties': False,
    'required': ['id', 'version', 'attributes', 'layers'],
    'properties': {
        'id': {'type': 'string', 'pattern': '^[a-z0-9_-]+$'}, 'version': {'const': 1},
        'attributes': {'type': 'object', 'additionalProperties': False, 'required': list(global_props), 'properties': global_props},
        'layers': {'type': 'array', 'minItems': 4, 'maxItems': 20, 'items': {
            'type': 'object', 'additionalProperties': False, 'required': list(layer_props), 'properties': layer_props}},
    },
    '$comment': 'Extensible through versioned properties. Color and accessories deliberately excluded. Layer length/width use measured head height/radius; offsets/clearance metres; angles radians. Seed zero is deterministic, no randomness. Cap is generated separately.',
}
attributes = dict(overallLength=1, volume=1, silhouette='straight', parting='center', fringeType='center-parted', structure='loose', tipShape='soft-point')
layers = []
for name,count,length,width,polar,start,end,clearance in [
    ('Back',14,1.35,.7,.65,.9,5.383185307,.015),
    ('Mid',14,1.05,.74,.4,.7,5.583185307,.020),
    ('Top',14,.75,.78,.08,.42,5.863185307,.025),
    ('Fringe',8,.55,.52,.16,-.95,.95,.030),
]:
    layers.append(dict(name='Wig_'+name, lockCount=count, length=length, width=width, taper=.025,
                       rootOffset=0, tilt=0, spread=0, curl=0, seed=0, rootPolar=polar,
                       azimuthStart=start, azimuthEnd=end, clearance=clearance))
preset = dict(id='template', version=1, attributes=attributes, layers=layers)
config = {
    'stage': 'recon', 'preset': 'preset_template.json',
    'pathsConfig': str((APP / 'tools/forge_paths.json').relative_to(APP)),
    'bodyConfig': 'tools/forge_body_config.json', 'evidence': 'docs/evidence/wig-template',
    'names': {'body': 'Body', 'bone': 'head', 'material': 'Wig_Hair', 'weightGroup': 'sway',
              'cap': 'Wig_Cap', 'root': 'Wig_{preset}_V2_{gender}'},
    'material': {'color': [1,1,1,1], 'roughness': .6},
    'gate': {'trianglesMin':3000, 'trianglesMax':8000, 'minimumGap':.001,
             'requiredLayers':['Wig_Cap','Wig_Back','Wig_Mid','Wig_Top','Wig_Fringe'],
             'rayDirections':[[.963,.241,.12],[-.172,.936,.307],[.193,-.283,.94]],
             'rayEpsilon':.0000001, 'swayTolerance':.000001, 'bboxMaxHeadWidths':6},
    'mesh': {'lengthSegments':10,'widthSegments':2,'capRings':12,'capSegments':40,
             'thickness':.0015,'capOffset':.012,'projectionGap':.006,
             'capFrontPolar':1.0,'capBackPolar':1.85,'capSideburnPolar':1.95,
             'sideburnAzimuthWidth':.16, 'lengthPolarScale':1.4,'maxPolar':2.15,
             'hangScale':.45,'ridge':.0018,'centerPartSpread':.55,
             'curlFrequency':2,'tipSoftPower':.65},
    'landmarks': {'headWeightMinimum':.5, 'hairlineHeightFraction':.68,
                  'earHeightFraction':.43, 'jawHeightFraction':.06,
                  'frontAxis':[0,-1,0],'upAxis':[0,0,1]},
    'render': {'resolution':512,'samples':16,'background':[.15,.17,.2,1],
               'referenceColor':[.48,.53,.62,.3], 'views':{'front':[0,-1,0],'side':[1,0,0],'back':[0,1,0],'left':[-1,0,0]}},
}
if __name__ == '__main__':
    target = APP / 'tools/wigs'
    for name,data in [('wig_schema.json',schema),('preset_template.json',preset),('wig_config.json',config)]:
        write_new(target/name,data)
        write_new(SHARED/name,data)
    for gender,path in PATHS['wigOutputs'].items():
        folder=(APP/path).resolve()
        for sub in ('export','preview'):
            (folder/sub).mkdir(parents=True,exist_ok=True)
    print('WIG_DATA new/identical schema, preset, config; output folders created')
