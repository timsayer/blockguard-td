"""Extract the actual cinema scripts with a generic Captain for bundled speech."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,collections
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox'])
 t=b.new_page()
 t.route('https://**',lambda r:r.abort())
 def script(r):
  js=Path('cinema.js').read_text().replace('  function play(kind=', '  window.getScript=script;window.getSequel=sequel;function play(kind=')
  r.fulfill(content_type='text/javascript',body=js)
 t.route('**/cinema.js*',script)
 t.goto(Path('index.html').resolve().as_uri())
 groups=t.evaluate("""()=>{
 const all={};
 const add=(k,shots)=>{for(const s of shots){
  (all[k]??=[]).push([s[1],s[2]]);
  for(const a of s[5]?.answers||[])all[k].push([a[2],a[3]]);
 }};
 player.xp.fill(154000);player.clears={};
 for(let i=0;i<9;i++)for(let j=0;j<3;j++)player.clears[storySlot(i,j)]=40;
 for(let i=0;i<8;i++)add('book'+i,Chronicle.film(i,-1));
 for(let j=0;j<4;j++){
  let read=(k,i)=>add('quest'+j,j?getSequel(k,i,j,'Captain'):getScript(k,i,'Captain'));
  if(j)read('intro',0);
  read('ending',8);read('milestone',10);read('milestone',25);
  for(let i=0;i<9;i++){read('arrival',i);if(i<8)read('crystal',i)}
 }
 for(let k of ['skirmish','bossRush','victory'])add('quest0',getScript(k,0,'Captain'));
 return all
 }""")
groups['captain']=[['Ember','Captain, the ferry is trapped and the road is open. What’s our first move?'],['Frost','I’ll hold the ice. Ember, light the way home!'],['Ember','I’ll draw them to the bend. Frost, bring the ferry through!']]
Path('film/dialogue.json').write_text(json.dumps(groups,ensure_ascii=False,indent=1))
print(sum(map(len,groups.values())),collections.Counter(who for g in groups.values() for who,t in g))
