"""Reproducible first UI packet for version 1.4.2 (not yet a release)."""
from pathlib import Path
import hashlib,sys
src,dst=map(Path,sys.argv[1:3])
raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='2074e812ad8e22bd8b5b381159d7a3d96c5cff8895d43c9ece1031ac5302852f'
s=raw.decode('utf-8')
here=Path(__file__).parent
def rep(old,new):
 global s
 assert s.count(old)==1, (old[:120],s.count(old))
 s=s.replace(old,new,1)
rep("['facilities','Anlagen','buildings',[['facilities','Planet'],['anomaly','Anomalieanlagen'],['life','Lebensformen']]]","['facilities','Anlagen','buildings'],['anomaly','Anomalieanlagen','missions'],['life','Lebensformen','inventory']")
rep("pageTo=function(page){if(page!=='overview')orbit174.open=false;return orbPageToBefore174(page);};","pageTo=function(page){orbit174.open=false;return orbPageToBefore174(page);};")
# update current archive article, not just extra patch note.
rep('Pfeiltasten bewegen die Kamera. Automatische Kamerafahrt und Zurücksetzen sind verfügbar.', 'Pfeiltasten bewegen die Kamera. Automatische Kamerafahrt und Zurücksetzen sind verfügbar. Der Hauptreiter Übersicht (mobil Start) schließt die 3D-Ansicht genauso wie Zurück zur Übersicht.')
rep('</head>', '<style id="colony142-css">'+(here/'navigation-colonies142.css').read_text(encoding='utf-8')+'</style>\n</head>')
marker='\nshowMenu32();\n'
assert s.count(marker)==1
rep(marker,'\n'+(here/'navigation-colonies142.js').read_text(encoding='utf-8')+'\nshowMenu32();\n')
dst.parent.mkdir(parents=True,exist_ok=True)
dst.write_bytes(s.encode('utf-8'))
print(hashlib.sha256(dst.read_bytes()).hexdigest())
