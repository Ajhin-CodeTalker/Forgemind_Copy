import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { getStateFromPath } from '../node_modules/@react-navigation/core/lib/module/getStateFromPath.js';
import { getPathFromState } from '../node_modules/@react-navigation/core/lib/module/getPathFromState.js';
import loader from './load-production.cjs';
const { cosplayerWebLinking, organizerWebLinking } = loader.load('src/navigation/webLinking.ts');
const config = cosplayerWebLinking.config;
const focused = state => { const r=state.routes[state.index ?? state.routes.length-1]; return r.state?focused(r.state):r; };

for (const [path,name,id] of [
 ['/', 'ProjectsList'], ['/projects/proj-local-123','ProjectDashboard','proj-local-123'],
 ['/projects/proj-local-123/planning','ProjectPlanning','proj-local-123'],
 ['/briefing?projectId=proj-local-123','PlanningBrief','proj-local-123'],
 ['/projects/proj-local-123/components','ReferenceReview','proj-local-123'],
 ['/projects/new','NewBrief'], ['/projects/create','CreateProject'],
 ['/characters','BrowseCharacters'], ['/marketplace','MarketplaceHome'], ['/items','OwnedList'], ['/profile','ProfileMain'],
]) test(`installed React Navigation parses and round-trips ${path}`,()=>{
 const state=getStateFromPath(path,config), leaf=focused(state);
 assert.equal(leaf.name,name); if(id)assert.equal(leaf.params.projectId,id);
 const again=focused(getStateFromPath(getPathFromState(state,config),config));
 assert.equal(again.name,name); if(id)assert.equal(again.params.projectId,id);
});
test('opaque IDs remain exact strings, including encoded spaces and slash',()=>{
 const projectId='proj-custom / costume';
 const path=getPathFromState({routes:[{name:'Projects',state:{routes:[{name:'ProjectDashboard',params:{projectId}}]}}]},config);
 assert.equal(focused(getStateFromPath(path,config)).params.projectId,projectId);
});
test('direct project URLs include Home in navigation state without fabricating browser history',()=>{
 const state=getStateFromPath('/projects/proj-test',config);
 const stack=state.routes.find(r=>r.name==='Projects').state;
 assert.deepEqual(stack.routes.map(r=>r.name),['ProjectsList','ProjectDashboard']);
});
for(const [file,screenConfig] of [
 ['ProjectStackNavigator',config.screens.Projects],['CharacterStackNavigator',config.screens.Characters],
 ['OwnedItemStackNavigator',config.screens.OwnedItems],['MarketplaceStackNavigator',config.screens.Marketplace],
 ['ProfileStackNavigator',config.screens.Profile],['EventsStackNavigator',organizerWebLinking.config.screens.Events],
 ['LogisticsStackNavigator',organizerWebLinking.config.screens.Logistics],
]) test(`all registered ${file} screens remain linkable`,()=>{
 const source=fs.readFileSync(`src/navigation/${file}.tsx`,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 const names=[...source.matchAll(/<Stack\.Screen\s+name="([^"]+)"/g)].map(m=>m[1]);
 assert.ok(names.length);
 assert.deepEqual(Object.keys(screenConfig.screens).sort(),names.sort());
});
