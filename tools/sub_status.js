const mqtt = require('../bridge/src/node_modules/mqtt');
const c = mqtt.connect('mqtt://localhost:1883');
c.on('connect', () => { console.log('SUB_CONNECTED'); c.subscribe('#'); });
c.on('message', (t, m) => console.log('MSG', t, m.toString()));
setTimeout(() => { console.log('DONE'); process.exit(0); }, 15000);
