const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:3000');
ws.on('open', ()=>{ console.log('LOCAL_WS_OK'); });
ws.on('message', (m)=>{ console.log('LOCAL_WS_MSG:' + m.toString()); process.exit(0); });
setTimeout(()=>{ console.error('LOCAL_WS_TIMEOUT'); process.exit(2); }, 15000);
