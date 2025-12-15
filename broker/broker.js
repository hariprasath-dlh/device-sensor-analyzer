const aedes = require('aedes')();
const { createServer } = require('net');
const { WebSocketServer } = require('ws');
const { createServer: createHttpServer } = require('http');

// MQTT over TCP (port 1883)
const tcpServer = createServer(aedes.handle);
const MQTT_PORT = 1883;

// MQTT over WebSocket (port 9001)
const httpServer = createHttpServer();
const wsServer = new WebSocketServer({ server: httpServer });
const WS_PORT = 9001;

wsServer.on('connection', (ws) => {
    const stream = require('websocket-stream')(ws);
    aedes.handle(stream);
});

tcpServer.listen(MQTT_PORT, () => {
    console.log(`✅ MQTT broker (TCP) listening on port ${MQTT_PORT}`);
});

httpServer.listen(WS_PORT, () => {
    console.log(`✅ MQTT broker (WebSocket) listening on port ${WS_PORT}`);
});

aedes.on('client', (client) => {
    console.log(`📱 Client connected: ${client.id}`);
});

aedes.on('clientDisconnect', (client) => {
    console.log(`📴 Client disconnected: ${client.id}`);
});

aedes.on('publish', (packet, client) => {
    if (client) {
        console.log(`📨 Message from ${client.id}: ${packet.topic}`);
    }
});

aedes.on('subscribe', (subscriptions, client) => {
    console.log(`📡 Client ${client.id} subscribed to: ${subscriptions.map(s => s.topic).join(', ')}`);
});

process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down broker...');
    aedes.close(() => {
        tcpServer.close();
        httpServer.close();
        process.exit();
    });
});
