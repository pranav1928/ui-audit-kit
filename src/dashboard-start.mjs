import {createDashboard} from './dashboard.mjs';
const port=Number(process.env.PORT||4173);
createDashboard().listen(port,'127.0.0.1',()=>console.log('UI Audit Dashboard: http://127.0.0.1:'+port));
