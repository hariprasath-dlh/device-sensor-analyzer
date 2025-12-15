const mqtt = require('mqtt');

const BROKER_URL = 'mqtt://localhost:1883';
const DEVICE_ID = process.argv[2] || 'phone1';
const TELEMETRY_TOPIC = `devices/${DEVICE_ID}/telemetry`;

let temperature = 20;
let stuck = false;

const client = mqtt.connect(BROKER_URL);

client.on('connect', () => {
    console.log(`✅ Device ${DEVICE_ID} connected to broker`);
    console.log(`📡 Publishing telemetry to ${TELEMETRY_TOPIC}`);
    console.log('');
    console.log('Commands:');
    console.log('  Press SPACE - Toggle stuck sensor (temperature stops changing)');
    console.log('  Press Q - Quit');
    console.log('');

    startPublishing();
});

function startPublishing() {
    setInterval(() => {
        if (!stuck) {
            temperature = 20 + Math.random() * 10;
        }

        const payload = JSON.stringify({
            temperature: parseFloat(temperature.toFixed(2)),
            timestamp: Date.now()
        });

        client.publish(TELEMETRY_TOPIC, payload);
        console.log(`📤 Sent: ${payload}`);
    }, 2000);
}

// Handle keyboard input
const readline = require('readline');
readline.emitKeypressEvents(process.stdin);

if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
}

process.stdin.on('keypress', (str, key) => {
    if (key.name === 'space') {
        stuck = !stuck;
        console.log(`\n🔧 Sensor ${stuck ? 'STUCK' : 'UNSTUCK'} - temperature ${stuck ? 'frozen' : 'changing'}\n`);
    } else if (key.name === 'q' || (key.ctrl && key.name === 'c')) {
        console.log('\n👋 Shutting down device...');
        client.end();
        process.exit();
    }
});

client.on('error', (err) => {
    console.error('❌ MQTT error:', err);
});

process.on('SIGINT', () => {
    console.log('\n👋 Shutting down device...');
    client.end();
    process.exit();
});
