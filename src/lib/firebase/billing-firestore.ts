// Firestore REST transport for payment operations in runtimes that disallow dynamic code generation.
// Transactions use Firestore's server-side transaction token; never emulate atomicity in memory.
export type Credential = {getAccessToken(): Promise<{access_token:string}>};
type Value = {nullValue?:null;booleanValue?:boolean;integerValue?:string;doubleValue?:number;stringValue?:string;arrayValue?:{values?:Value[]};mapValue?:{fields?:Record<string,Value>}};
type Data = Record<string, unknown>;
type WireDocument = {name:string;fields?:Record<string,Value>};
type Write = {update?:WireDocument;delete?:string;updateMask?:{fieldPaths:string[]};currentDocument?:{exists:boolean}};
function encode(v:unknown):Value {
 if(v===null)return {nullValue:null};
 if(typeof v==='boolean')return {booleanValue:v};
 if(typeof v==='string')return {stringValue:v};
 if(typeof v==='number'&&Number.isFinite(v))return Number.isSafeInteger(v)?{integerValue:String(v)}:{doubleValue:v};
 if(Array.isArray(v))return {arrayValue:{values:v.map(encode)}};
 if(v&&typeof v==='object')return {mapValue:{fields:fields(v as Data)}};
 throw Error('unsupported-firestore-value');
}
function fields(data:Data):Record<string,Value>{return Object.fromEntries(Object.entries(data).map(([k,v])=>[k,encode(v)]));}
function decode(v:Value):unknown {
 if('nullValue'in v)return null;if('booleanValue'in v)return v.booleanValue;if('integerValue'in v)return Number(v.integerValue);if('doubleValue'in v)return v.doubleValue;if('stringValue'in v)return v.stringValue;
 if(v.arrayValue)return (v.arrayValue.values??[]).map(decode);if(v.mapValue)return values(v.mapValue.fields??{});throw Error('unsupported-firestore-response');
}
function values(data:Record<string,Value>):Data{return Object.fromEntries(Object.entries(data).map(([k,v])=>[k,decode(v)]));}
class Snapshot {constructor(private readonly raw?:WireDocument){}get exists(){return Boolean(this.raw)}data(){return this.raw?values(this.raw.fields??{}):undefined;}}
export class BillingFirestore {
 readonly root:string;readonly url:string;private token?:Promise<string>;
 constructor(project:string,private readonly credential:Credential,private readonly transport:typeof fetch=fetch){if(!/^[a-z0-9-]+$/.test(project))throw Error('invalid-project');this.root=`projects/${project}/databases/(default)/documents`;this.url=`https://firestore.googleapis.com/v1/${this.root}`;}
 private async request(path:string,body?:unknown,method=body?'POST':'GET'){
  this.token??=this.credential.getAccessToken().then(t=>t.access_token);
  const response=await this.transport(this.url+path,{method,headers:{Authorization:`Bearer ${await this.token}`,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(15000)});
  if(response.status===404&&method==='GET')return undefined;
  if(!response.ok){const error=new Error('firestore-rest-error') as Error&{status:number};error.status=response.status;throw error;}
  return response.json();
 }
 collection(name:string){return new Collection(this,name);}
 async read(ref:Document,transaction?:string){const q=transaction?`?transaction=${encodeURIComponent(transaction)}`:'';const raw=await this.request('/'+ref.path+q) as WireDocument|undefined;return new Snapshot(raw);}
 async commit(writes:Write[],transaction?:string){await this.request(':commit',{writes,...(transaction?{transaction}:{})});}
 async runTransaction<T>(fn:(tx:Transaction)=>Promise<T>):Promise<T>{
  for(let attempt=0;attempt<5;attempt++){
   const {transaction}=await this.request(':beginTransaction',{options:{readWrite:{}}}) as {transaction:string};const tx=new Transaction(this,transaction);
   try{const result=await fn(tx);await this.commit(tx.writes,transaction);return result;}
   catch(err){try{await this.request(':rollback',{transaction});}catch{}if((err as {status?:number}).status===409&&attempt<4)continue;throw err;}
  }throw Error('firestore-transaction-retries-exhausted');
 }
}
class Collection {constructor(private readonly db:BillingFirestore,private readonly path:string){}doc(id:string){if(!id||id.includes('/'))throw Error('invalid-document-id');return new Document(this.db,this.path+'/'+encodeURIComponent(id));}}
class Document {
 constructor(readonly db:BillingFirestore,readonly path:string){}
 get name(){return this.db.root+'/'+this.path;}
 async get(){return this.db.read(this);}
 async set(data:Data,options?:{merge?:boolean;mergeFields?:string[]}){await this.db.commit([makeWrite(this,data,options)]);}
 async update(data:Data){await this.db.commit([makeWrite(this,data,{merge:true},true)]);}
}
function makeWrite(ref:Document,data:Data,options?:{merge?:boolean;mergeFields?:string[]},update=false):Write {
 const write:Write={update:{name:ref.name,fields:fields(data)}};
 if(options?.merge||options?.mergeFields)write.updateMask={fieldPaths:options.mergeFields??Object.keys(data)};
 if(update)write.currentDocument={exists:true};return write;
}
class Transaction {
 readonly writes:Write[]=[];constructor(private readonly db:BillingFirestore,private readonly transaction:string){}
 get(ref:Document){if(this.writes.length)throw Error('firestore-read-after-write');return this.db.read(ref,this.transaction);}
 create(ref:Document,data:Data){const write=makeWrite(ref,data);write.currentDocument={exists:false};this.writes.push(write);return this;}
 set(ref:Document,data:Data,options?:{merge?:boolean;mergeFields?:string[]}){this.writes.push(makeWrite(ref,data,options));return this;}
 update(ref:Document,data:Data){this.writes.push(makeWrite(ref,data,{merge:true},true));return this;}
}
