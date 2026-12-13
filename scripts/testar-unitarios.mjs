import {readdirSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
// O teste de integração Firestore exige emulador e tem comando dedicado.
mkdirSync('work',{recursive:true});
// Os testes precisam do catálogo derivado das fontes desta revisão, antes do build.
const generation=spawnSync(process.execPath,['scripts/gerar-catalogo.mjs'],{stdio:'inherit'});
if(generation.status!==0)process.exit(generation.status??1);
const files=readdirSync('tests').filter(f=>f.endsWith('.test.mjs')&&f!=='firestore-rules.test.mjs').sort().map(f=>'tests/'+f);
const result=spawnSync(process.execPath,['--test',...files],{stdio:'inherit'});
process.exitCode=result.status??1;
