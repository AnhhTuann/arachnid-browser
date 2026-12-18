const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict')
const source=fs.readFileSync('NewTab/app.js','utf8')
new vm.Script(source)
const address=vm.runInNewContext(source.split('const engine=')[0]+';address',{URL})
test('Search input and HTTP shortcuts',()=>{
 for(const v of ['javascript:alert(1)','file:///etc/passwd','https://a:b@site.com','tiếng Việt',''])assert.equal(address(v),null)
 assert.equal(address('localhost:8080/a'),'http://localhost:8080/a')
 assert.equal(address('github.com/AnhhTuann'),'https://github.com/AnhhTuann')
})
test('Manifest files and assets',()=>{
 for(const d of ['Theme','NewTab']){
  const m=require('./'+d+'/manifest.json')
  assert.equal(m.version,'0.3.0')
  assert.equal(m.manifest_version,3)
  for(const file of Object.values({...m.icons,...m.chrome_url_overrides}))assert.ok(fs.existsSync(d+'/'+file))
 }
 const html=fs.readFileSync('NewTab/index.html','utf8')
 for(const [,id] of source.matchAll(/\$\('#([\w-]+)'\)/g))assert.ok(html.includes('id="'+id+'"'),id)
 for(const name of ['github','openai','facebook','googletranslate','youtube'])assert.ok(fs.existsSync('NewTab/icons/'+name+'.svg'))
})
test('Calendar starts Monday and handles leap years',()=>{
 const list=[],elements={'#month':{},'#days':{replaceChildren(){list.length=0},append(el){list.push(el)}}}
 const date=new Date(),offset=(2024-date.getFullYear())*12+1-date.getMonth()
 vm.runInNewContext(source.slice(source.indexOf('function calendar()'),source.indexOf("$('#prev').onclick"))+';calendar()',{offset,$:s=>elements[s],document:{createElement:()=>({style:{}})}})
 assert.equal(list.length,36)
 assert.equal(list[7].style.gridColumnStart,4)
})
