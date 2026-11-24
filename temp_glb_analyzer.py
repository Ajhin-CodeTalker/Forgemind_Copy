import struct
import json
import sys
from pathlib import Path

def read_glb_info(filepath):
    """Read GLB file header and JSON chunk for basic info"""
    try:
        with open(filepath, 'rb') as f:
            # Read GLB header (12 bytes)
            magic = struct.unpack('I', f.read(4))[0]
            version = struct.unpack('I', f.read(4))[0]
            length = struct.unpack('I', f.read(4))[0]
            
            if magic != 0x46546C67:  # 'glTF'
                return None
                
            # Read first chunk (JSON)
            chunk_length = struct.unpack('I', f.read(4))[0]
            chunk_type = struct.unpack('I', f.read(4))[0]
            
            if chunk_type != 0x4E4F534A:  # 'JSON'
                return None
                
            json_data = f.read(chunk_length).decode('utf-8')
            gltf = json.loads(json_data)
            
            # Count triangles
            triangles = 0
            if 'meshes' in gltf:
                for mesh in gltf['meshes']:
                    for prim in mesh.get('primitives', []):
                        if 'indices' in prim:
                            accessor_idx = prim['indices']
                            accessor = gltf['accessors'][accessor_idx]
                            count = accessor.get('count', 0)
                            mode = prim.get('mode', 4)  # 4 = TRIANGLES
                            if mode == 4:
                                triangles += count // 3
            
            # Get material names
            materials = []
            if 'materials' in gltf:
                materials = [m.get('name', f'Material_{i}') for i, m in enumerate(gltf['materials'])]
            
            # Check for skeleton/armature
            has_skeleton = 'skins' in gltf and len(gltf.get('skins', [])) > 0
            
            # Check node transforms (identity check)
            identity_transforms = True
            if 'nodes' in gltf:
                for node in gltf['nodes']:
                    if any(k in node for k in ['translation', 'rotation', 'scale', 'matrix']):
                        # Check if non-identity
                        if 'translation' in node and node['translation'] != [0, 0, 0]:
                            identity_transforms = False
                        if 'rotation' in node and node['rotation'] != [0, 0, 0, 1]:
                            identity_transforms = False
                        if 'scale' in node and node['scale'] != [1, 1, 1]:
                            identity_transforms = False
                        if 'matrix' in node:
                            identity = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]
                            if node['matrix'] != identity:
                                identity_transforms = False
            
            return {
                'triangles': triangles,
                'materials': materials,
                'has_skeleton': has_skeleton,
                'identity_transforms': identity_transforms
            }
    except Exception as e:
        return {'error': str(e)}

if __name__ == '__main__':
    filepath = sys.argv[1]
    info = read_glb_info(filepath)
    print(json.dumps(info, indent=2))
