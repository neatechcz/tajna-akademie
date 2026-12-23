import {generateKeyPairSync,randomBytes,createHash} from 'node:crypto'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
const dir=join(homedir(),'Library','Application Support','Tajna-akademie')
mkdirSync(dir,{recursive:true,mode:0o700})
const file=join(dir,'reader.json')
if(!existsSync(file)){
  const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:3072})
  const reader={token:randomBytes(32).toString('hex'),publicKey:publicKey.export({format:'der',type:'spki'}).toString('base64'),privateKey:privateKey.export({format:'pem',type:'pkcs8'})}
  writeFileSync(file,JSON.stringify(reader),{flag:'wx',mode:0o600})
}
const reader=JSON.parse(readFileSync(file))
const hash=createHash('sha256').update('archive:'+reader.token).digest('hex')
writeFileSync('src/recipient.js','export const recipient='+JSON.stringify(reader.publicKey)+'\n')
const worker=readFileSync('server/index.js','utf8')
writeFileSync('server/index.js',worker.replace(/^const readerHash=.*\n/m,'').replace(/^/,"const readerHash='"+hash+"'\n"))
