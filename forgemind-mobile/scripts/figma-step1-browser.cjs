// Isolated browser acceptance of the actual shared primitives, never an app route.
const fs = require('fs'), path = require('path'), http = require('http');
const esbuild = require('esbuild');
const { chromium } = require('C:/Users/Alord/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'docs/evidence/figma-step1');
const entry = `import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {View,Text} from 'react-native';
import {Button} from './src/components/buttons/Button';
import {TextInputField,TextAreaField,DropdownField} from './src/components/inputs/Input';
import {StandardCard,ItemCard,MatchCard} from './src/components/cards/Card';
import {StatusBadge} from './src/components/badges/StatusBadge';
import {lightColors,darkColors} from './src/theme/colors';
import {FixtureTheme} from 'fixture-theme';
function Fixture(){const [dark,D]=useState(false),[value,V]=useState(''),[clicks,C]=useState(0);
const c=dark?darkColors:lightColors;
return <FixtureTheme.Provider value={{themeColors:c}}><View style={{backgroundColor:c.background,padding:24,gap:16,minHeight:'100vh'}}>
<Button title="Toggle appearance" sentenceCase onPress={()=>D(!dark)}/>
<Text testID="clicks" style={{color:c.text}}>Actions: {clicks}</Text>
<Button title="Review plan" sentenceCase onPress={()=>C(clicks+1)}/>
<Button title="Secondary action" variant="secondary" onPress={()=>C(clicks+1)}/>
<Button title="Quiet action" variant="tertiary" onPress={()=>C(clicks+1)}/>
<Button title="Disabled action" disabled onPress={()=>C(clicks+1)}/>
<Button title="Loading action" loading onPress={()=>C(clicks+1)}/>
<TextInputField label="Project title" value={value} onChangeText={V}/>
<TextInputField label="Invalid title" value="Review this value" error="A title is required" onChangeText={()=>{}}/>
<TextAreaField label="Notes" value={value} onChangeText={V}/>
<DropdownField label="Choice" value="Current option" onPress={()=>C(clicks+1)}/>
<StandardCard onPress={()=>C(clicks+1)}><Text style={{color:c.text}}>Interactive card</Text></StandardCard>
<ItemCard photoUrl="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'/%3E" title="Fixture item" price={100} condition={4} onPress={()=>C(clicks+1)}/>
<MatchCard thumbnailUrl="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'/%3E" characterName="Fixture character" variantName="Fixture variant" matchRating="close" componentCount={2} onPress={()=>C(clicks+1)}/>
{['active','pending','completed','blocked','cancelled','verified','rejected'].map(status=><StatusBadge key={status} status={status}/>)}
<StatusBadge status="pending" label="A longer status label that can wrap safely on narrow displays"/>
</View></FixtureTheme.Provider>};createRoot(document.getElementById('root')).render(<Fixture/>);`;
const fixtureTheme = `import React from 'react';export const FixtureTheme=React.createContext({});export const useTheme=()=>React.useContext(FixtureTheme);`;
const browserFont = `import React from 'react';let loaded=false;const ready=new FontFace('ForgeMindInter','url(/InterVariable.ttf)',{weight:'100 900'}).load().then(f=>{document.fonts.add(f);loaded=true;});export function useComponentFont(){const [ok,set]=React.useState(loaded);React.useEffect(()=>{let active=true;ready.then(()=>{if(active)set(true)});return()=>{active=false}},[]);return ok?'ForgeMindInter':undefined;}`;
async function main(){
  fs.mkdirSync(out,{recursive:true});
  await esbuild.build({stdin:{contents:entry,loader:'tsx',resolveDir:root},bundle:true,platform:'browser',format:'iife',outfile:path.join(out,'fixture.js'),define:{'process.env.NODE_ENV':'"development"'},loader:{'.ttf':'file'},plugins:[{name:'native-web-fixture',setup(build){
    build.onResolve({filter:/^react-native$/},()=>({path:require.resolve('react-native-web')}));
    build.onResolve({filter:/fixture-theme|contexts\/ThemeContext/},()=>({path:'fixture-theme',namespace:'fixture'}));
    build.onResolve({filter:/theme\/useComponentFont/},()=>({path:'fixture-font',namespace:'fixture'}));
    build.onLoad({filter:/.*/,namespace:'fixture'},args=>({contents:args.path==='fixture-font'?browserFont:fixtureTheme,loader:'js',resolveDir:root}));
  }}]});
  const server=http.createServer((req,res)=>{if(req.url==='/fixture.js'){res.setHeader('Content-Type','text/javascript');res.end(fs.readFileSync(path.join(out,'fixture.js')));}else if(req.url==='/InterVariable.ttf'){res.end(fs.readFileSync(path.join(root,'assets/figma/foundations/InterVariable.ttf')));}else{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}</style></head><body><div id="root"></div><script src="/fixture.js"></script></body></html>');}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;const results=[],errors=[];
  try{browser=await chromium.launch({headless:true});const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
    for(const width of [320,360,390,768,1366]){
      await page.setViewportSize({width,height:1000});await page.goto('http://127.0.0.1:'+server.address().port);await page.getByRole('button',{name:'Review plan',exact:true}).waitFor();await page.evaluate(()=>document.fonts.ready);
      for(const mode of ['light','dark']){
        if(mode==='dark')await page.getByRole('button',{name:'Toggle appearance',exact:true}).click();
        await page.getByRole('button',{name:'Review plan',exact:true}).click();
        await page.getByRole('textbox',{name:'Project title',exact:true}).fill('test title');
        const field=page.getByRole('textbox',{name:'Project title',exact:true});
        const inputValue=await field.inputValue();
        await page.getByRole('button',{name:'Secondary action',exact:true}).click();
        const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,inputHeight:document.querySelector('input').getBoundingClientRect().height,buttonHeight:document.querySelector('[aria-label="Review plan"]').getBoundingClientRect().height,font:getComputedStyle(document.querySelector('input')).fontFamily,background:getComputedStyle(document.querySelector('#root>div')).backgroundColor}));
        const pass=geometry.scroll<=width&&geometry.inputHeight>=52&&geometry.buttonHeight>=48&&inputValue==='Test Title'&&await page.getByRole('button',{name:'Disabled action',exact:true}).isDisabled()&&await page.getByRole('button',{name:'Loading action',exact:true}).isDisabled();
        results.push({width,mode,pass,inputValue,...geometry});await page.screenshot({path:path.join(out,`components-${width}-${mode}.png`),fullPage:true});
      }
    }
    fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify({scope:'Actual shared component modules with fixture theme context and FontFace adapter; not whole-app or native acceptance',results,errors},null,2));
    console.log(JSON.stringify({results,errors}));if(errors.length||results.some(r=>!r.pass))process.exitCode=1;
  }finally{await browser?.close();await new Promise(r=>server.close(r));}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
