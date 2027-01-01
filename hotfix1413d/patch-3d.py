"""Reproducible, narrow hotfix against exactly the published 1.4.1 HTML."""
from pathlib import Path
import hashlib, sys, re
src,dst=map(Path,sys.argv[1:3])
raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='e0b6b6cdc5257320e123c84299a9a26fb561794fd0221e5568eb3778f3ed12af', 'Unexpected baseline'
s=raw.decode('utf-8')
here=Path(__file__).parent
def rep(a,b):
 global s
 assert s.count(a)==1, (a[:180],s.count(a))
 s=s.replace(a,b,1)
start=s.index('/* Aeternum Imperium: optional local 3D viewing scene. No gameplay commands. */')
end=s.index('\n',s.index("PATCH_NOTES134['1.4.1'].push(['orbit174'",start))
# Retain surrounding game, media, storage schema, version and protocol.
s=s[:start]+(here/'orbit-hotfix.js').read_text(encoding='utf-8').rstrip()+s[end:]
s,n=re.subn(r'<style id="orbit174-css">[\s\S]*?</style>',lambda _: '<style id="orbit174-css">'+(here/'orbit-hotfix.css').read_text(encoding='utf-8')+'</style>', s,count=1)
assert n==1
rep("'+pic(planetImg(p),'overview-art161',p.name)+'","'+orbImageButton174(p,'overview-art161')+'")
rep('''<section class="hero" style="--hero:url('+asset(planetImg(p))+')"><div class="hero-content">''','''<section class="hero overview-original174">'+orbImageButton174(p,'overview-art-original174')+'<div class="hero-content">''')
# Once on first load, before any offline simulation, back up existing state through its existing AUTO slot.
# The manual backup is not overwritten; no browser settings/profile paths or storage keys are changed.
rep("async load(){return this.serial(async()=>{const {saved,wasLegacy}=await this.latest();if(!saved){this.world=createWorld({now:Date.now()});await this.persist({backup:structuredClone(this.world)})}await this.advance();if(wasLegacy)await this.persist({backup:saved});return this.world})}",
"""async load(){return this.serial(async()=>{const {saved,wasLegacy}=await this.latest();if(!saved){this.world=createWorld({now:Date.now()});await this.persist({backup:structuredClone(this.world)})}else if(!wasLegacy){await orbBackupBeforeLoad174(this,saved)}await this.advance();if(wasLegacy)await this.persist({backup:saved});return this.world})}""")
dst.parent.mkdir(parents=True,exist_ok=True)
dst.write_bytes(s.encode('utf-8'))
print(hashlib.sha256(dst.read_bytes()).hexdigest(),dst)
