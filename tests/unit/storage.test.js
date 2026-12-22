import test from 'node:test';
import assert from 'node:assert/strict';
import {readCollection,writeCollection,upsert,readActive,writeActive} from '../../src/core/storage.js';
function memory(){const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};}
test('collection and unfinished character persist without duplicate IDs',()=>{
 const store=memory(),one={id:'a',name:'First'},two={id:'b',name:'Second'};
 assert.deepEqual(readCollection(store),[]);let list=upsert([],one);list=upsert(list,two);list=upsert(list,{...one,name:'Renamed'});
 writeCollection(list,store);assert.equal(readCollection(store).length,2);assert.equal(readCollection(store)[0].name,'Renamed');
 writeActive({history:[{optionId:'unfinished'}]},store);assert.equal(readActive(store).history[0].optionId,'unfinished');
});
test('malformed collection is rejected without overwriting stored data; quota errors surface',()=>{
 const store=memory();store.setItem('fatebound.collection.v1','{broken');assert.throws(()=>readCollection(store));assert.equal(store.getItem('fatebound.collection.v1'),'{broken');
 assert.throws(()=>writeCollection([], {setItem(){throw new Error('QuotaExceeded');}}),/QuotaExceeded/);
});
