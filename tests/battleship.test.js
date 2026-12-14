import test from 'node:test';
import assert from 'node:assert/strict';
import {placement,validFleet,randomFleet,shotResults,sunk,coordinate} from '../multiplayer/rules.js';
test('placement never wraps rows or overlaps ships',()=>{
 assert.deepEqual(placement(0,5,false),[0,1,2,3,4]);
 assert.deepEqual(placement(59,5,true),[59,69,79,89,99]);
 assert.equal(placement(8,3,false),null);
 assert.equal(placement(90,2,true),null);
 assert.equal(placement(0,3,false,[2]),null);
 assert.equal(placement(-1,3,false),null);
});
test('random fleets contain exactly 17 distinct cells',()=>{
 for(let i=0;i<200;i++){const f=randomFleet();assert.ok(validFleet(f));assert.equal(new Set(f.flat()).size,17);}
});
test('fleet validation rejects diagonal, duplicate, wrong length and wraparound',()=>{
 const f=[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]];
 assert.ok(validFleet(f));
 for(const bad of [[8,9,10,11,12],[0,11,22,33,44],[0,1,1,3,4],[0,1,2,3],[0,1,2,3,100],[0,1,2,3,10]])assert.equal(validFleet([bad,...f.slice(1)]),false);
 assert.equal(validFleet(null),false);
});
test('hits, misses, sunk ships and coordinates',()=>{
 const f=[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]];
 assert.deepEqual(shotResults(f,[0,9]),[{cell:0,hit:true},{cell:9,hit:false}]);
 assert.equal(sunk(f,[0,1,2,3]),0);
 assert.equal(sunk(f,[0,1,2,3,4]),1);
 assert.equal(sunk(f,f.flat()),5);
 assert.equal(coordinate(99),'J10');
});
