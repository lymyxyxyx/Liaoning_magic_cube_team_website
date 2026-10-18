import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {NextRequest, NextResponse} from 'next/server.js';

class WeeklyLongCardConflictError extends Error {}
class WeeklyPlayerLibraryConflictError extends Error {}
function route(file, dependencies) {
  const exports={};
  const compiled=ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const common={
    'next/server':{NextRequest,NextResponse},
    '@/lib/weekly-admin-auth':{hasWeeklyAdminSession:async()=>true},
    '@/lib/weekly-request-security':{isWeeklySameOrigin:()=>true}
  };
  new Function('require','exports',compiled)((name)=>{
    assert(name in {...common,...dependencies},`Unexpected dependency ${name}`);
    return {...common,...dependencies}[name];
  },exports);
  return exports;
}
const request=(url,body)=>new NextRequest(`https://example.test${url}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});

test('long-card and legacy player endpoints require versions',async()=>{
  const card=route('../app/api/admin/weekly-long-card-profiles/[sourceRowNumber]/route.ts',{'@/lib/weekly-player-admin-store':{WeeklyLongCardConflictError,updateWeeklyLongCardProfile:()=>assert.fail('must not write')}});
  const player=route('../app/api/admin/weekly-players/[id]/route.ts',{'@/lib/weekly-player-library':{WeeklyPlayerLibraryConflictError,updateWeeklyPlayerLibraryEntry:()=>assert.fail('must not write')}});
  assert.equal((await card.PATCH(request('/api/admin/weekly-long-card-profiles/1',{phone:'old'}),{params:Promise.resolve({sourceRowNumber:'1'})})).status,428);
  assert.equal((await player.PATCH(request('/api/admin/weekly-players/A',{name:'old'}),{params:Promise.resolve({id:'A'})})).status,428);
});

test('long-card stale edits report a conflict',async()=>{
  const card=route('../app/api/admin/weekly-long-card-profiles/[sourceRowNumber]/route.ts',{'@/lib/weekly-player-admin-store':{WeeklyLongCardConflictError,updateWeeklyLongCardProfile:()=>{throw new WeeklyLongCardConflictError('stale');}}});
  assert.equal((await card.PATCH(request('/api/admin/weekly-long-card-profiles/1',{version:'stale',phone:'old'}),{params:Promise.resolve({sourceRowNumber:'1'})})).status,409);
});
