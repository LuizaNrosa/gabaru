import test from 'node:test';
import assert from 'node:assert/strict';
import {attribution,stages,summarize} from '../src/lib/funil.ts';
const product='etec939',session=crypto.randomUUID();
const training={session,product,treino:100,resultado:200};
const payment={colecao:product,method:'pix',resourceId:'123',status:'approved',amountCents:1000,createdAt:300,funnelId:session};
test('Only random IDs are eligible for attribution',()=>{
  const read=value=>attribution(new Request('https://gabaru.com.br',{headers:{'x-gabaru-funil':value}}));
  assert.deepEqual(read('email@example.com'),{});
  assert.deepEqual(read(session),{funnelId:session});
  assert.ok(!stages.includes('approved'));
});
test('Repeated sessions, abandoned Pix, reversals and other collections',()=>{
  const data=summarize([training,training],[payment,{...payment,status:'pending'},{...payment,status:'refunded'},{...payment,colecao:'ifsp300'}],product);
  assert.equal(data.trained,1);
  assert.equal(data.converted,1);
  assert.equal(data.paid,1);
  assert.equal(data.cents,1000);
  assert.equal(data.pending,1);
  assert.equal(data.reversed,1);
});
test('Unattributed payments count as revenue but not training conversions',()=>{
  for(const order of [{...payment,funnelId:undefined},{...payment,createdAt:50}]){
    const data=summarize([training],[order],product);
    assert.equal(data.paid,1);
    assert.equal(data.converted,0);
  }
  assert.equal(summarize([{...training,approved:true}],[],product).paid,0);
  assert.equal(summarize([],[{...payment,colecao:undefined,produto:'apostila-matematica-etec'}],'apostila-matematica-etec').paid,1);
});
