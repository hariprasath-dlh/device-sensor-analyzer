const { spawn, exec } = require('child_process');
const path = require('path');

// User mentioned "No manual multi-terminal".
// Let's rely on standard 'npm start' or similar. 
// For "open browser", uses 'start' command on windows.

const SERVICES = [
    { name: 'Bridge', cmd: 'node', args: ['bridge/src/index.js'] },
    { name: 'UI', cmd: 'node', args: ['ui/server.js'] },
    { name: 'Simulator', cmd: 'node', args: ['simulator/scripts/publish_test.js'] }
];

const START_WAIT_TIME = 3000;
const BROWSER_URL = 'http://localhost:3001';

console.log('🚀 Starting PhoneBridge System...');
console.log('--------------------------------');

// 1. Start Mosquitto (Docker)
// We assume it's either running or needs to be started via docker-compose or docker start
console.log('📦 Checking/Starting Mosquitto Broker...');

// Try to start container directly first (fastest)
exec('docker start phonebridge_mosquitto', (err, stdout, stderr) => {
    if (err) {
        // If start fails, maybe it doesn't exist? Try docker-compose up -d
        console.log('   Docker container not found or start failed. Trying docker-compose...');
        exec('docker-compose up -d mosquitto', { cwd: __dirname }, (err2, stdout2, stderr2) => {
            if (err2) {
                console.error('❌ Failed to start Mosquitto. Is Docker Desktop running?');
                console.error(stderr2);
                process.exit(1);
            } else {
                console.log('✅ Mosquitto started (via compose).');
                startServices();
            }
        });
    } else {
        console.log('✅ Mosquitto started.');
        startServices();
    }
});

function startServices() {
    const processes = [];

    SERVICES.forEach(svc => {
        console.log(`🔌 Starting ${svc.name}...`);
        const p = spawn(svc.cmd, svc.args, {
            stdio: 'pipe', // Keep output to parsing if needed, or inherit
            shell: true,
            cwd: __dirname
        });

        p.stdout.on('data', (data) => {
            // Optional: Filter logs to keep it clean, or just show them
            // console.log(`[${svc.name}] ${data.toString().trim()}`); 
        });

        p.stderr.on('data', (data) => {
            console.error(`[${svc.name} ERROR] ${data.toString().trim()}`);
        });

        processes.push(p);
    });

    console.log('--------------------------------');
    console.log(`⏳ Waiting ${START_WAIT_TIME / 1000}s for services to stabilize...`);

    setTimeout(() => {
        console.log(`🌍 Opening Dashboard at ${BROWSER_URL}`);
        // Windows specific open
        exec(`start ${BROWSER_URL}`);

        console.log('--------------------------------');
        console.log('✅ SYSTEM RUNNING');
        console.log('   Press Ctrl+C to stop all services.');
    }, START_WAIT_TIME);

    // Cleanup on exit
    process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down services...');
        processes.forEach(p => p.kill());
        // Force kill node processes to be sure
        exec('taskkill /F /IM node.exe', (err) => {
            process.exit();
        });
    });
}
