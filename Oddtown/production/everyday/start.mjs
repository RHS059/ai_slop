// Build the distribution from imported tracks without changing the original weekly source.
import {execFileSync} from 'node:child_process';
for(const [file,...args] of [['sets.mjs','T01','T02','T03'],['compile.mjs','T01','T02','T03'],['recast.mjs',...Array.from({length:18},(_,i)=>'T'+String(i+4).padStart(2,'0'))],['tour.mjs'],['verify.mjs']]){
 execFileSync(process.execPath,[file,...args],{stdio:'inherit'});
}
