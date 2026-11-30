import { resolve } from 'node:path';
import { startServer,type RunningServer } from './server';
import { resetHouseholdOffline } from './storage';

const port=Number(process.env.PORT||3111);
const host=process.env.HOST||'0.0.0.0';
if(!Number.isInteger(port)||port<0||port>65535){console.error('Invalid PORT');process.exit(1);}
const dataDir=resolve(process.env.SIM_LIFE_DATA_DIR||'server-data');
const testNoCodes=process.env.SIM_LIFE_TEST_NO_CODES==='1';
let current:RunningServer|undefined,stopping=false,resetting=false;
async function launch():Promise<RunningServer>{
 return startServer({port,host,dataDir,distDir:resolve('dist'),testNoCodes,
  starterPetFurniture:true,requirePairArrival:true,requireSoloArrival:true,publicOrigin:process.env.SIM_LIFE_PUBLIC_ORIGIN,
  publicAdmission:process.env.SIM_LIFE_PUBLIC_ADMISSION==='1',
  previewStartMoney:testNoCodes?100_000:undefined,onResetHousehold:reset});
}
async function reset():Promise<void>{
 if(stopping||resetting||!current)throw Error('Server transition in progress');
 resetting=true;
 try{
  await current.close();
  current=undefined;
  if(stopping)return;
  try{resetHouseholdOffline(dataDir);}
  catch(error){
   // A failed archive/reset must not leave the house unreachable.
   current=await launch();
   throw error;
  }
  current=await launch();
  console.log('New household started; previous household archived.');
 }catch(error){
  if(!current)process.exitCode=1;
  throw error;
 }finally{resetting=false;}
}
const shutdown=()=>{
 stopping=true;
 void current?.close().catch(error=>{console.error('Server shutdown failed:',error);process.exitCode=1;});
};
process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
launch().then(server=>{
 current=server;
 if(stopping){void server.close();return;}
 console.log('SimOurHome server: http://127.0.0.1:'+server.port);
 console.log(testNoCodes?'TEST PREVIEW: isolated no-code household.':'Invite codes are stored privately in the data directory.');
}).catch(error=>{console.error('Failed to start SimOurHome:',error);process.exitCode=1;});
