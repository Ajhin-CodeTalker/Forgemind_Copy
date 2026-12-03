import re,zlib,base64
from pathlib import Path
b=Path(r'Documents\ForgeMind_Complete_3D_Integration_and_Functionality_Report.pdf').read_bytes()
for m in re.finditer(rb'/Filter\s*\[\s*/ASCII85Decode\s*/FlateDecode\s*\]\s*/Length\s+(\d+)\s*>>\s*stream\r?\n',b):
 d=b[m.end():m.end()+int(m.group(1))];d=zlib.decompress(base64.a85decode(d,adobe=True))
 for t in re.findall(rb'\((?:\\.|[^\\)])*\)\s*Tj',d):
  s=t[:t.rfind(b')')+1][1:-1];s=re.sub(rb'\\([0-7]{1,3})',lambda m:bytes([int(m.group(1),8)]),s);s=re.sub(rb'\\([()\\])',rb'\1',s);print(s.decode('cp1252',errors='replace'))
