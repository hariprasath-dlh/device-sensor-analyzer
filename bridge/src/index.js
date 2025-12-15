const mqtt = require('mqtt');

const BROKER_URL = 'mqtt://localhost:1883';
const TELEMETRY_TOPIC = 'devices/+/telemetry';
const STATUS_TOPIC_PREFIX = 'status/';

const OFFLINE_TIMEOUT = 10000;
const STUCK_TIMEOUT = 15000;

const devices = new Map();

const client = mqtt.connect(BROKER_URL);

client.on('connect', () => {
  console.log('Bridge connected to MQTT broker');
  client.subscribe(TELEMETRY_TOPIC, (err) => {
    if (err) {
      console.error('Subscription error:', err);
    } else {
      console.log(`Subscribed to ${TELEMETRY_TOPIC}`);
    }
  });
});

client.on('message', (topic, message) => {
  const parts = topic.split('/');
  if (parts.length !== 3 || parts[0] !== 'devices' || parts[2] !== 'telemetry') {
    return;
  }

  const deviceId = parts[1];
  const now = Date.now();

  let data;
  try {
    data = JSON.parse(message.toString());
  } catch (e) {
    console.error(`Invalid JSON from ${deviceId}`);
    return;
  }

  const temp = data.temperature;

  if (!devices.has(deviceId)) {
    devices.set(deviceId, {
      lastSeen: now,
      status: null,
      lastTemp: temp,
      lastTempChange: now,
      stuckReported: false,
      offlineTimer: null,
      stuckTimer: null
    });
    publishStatus(deviceId, 'ONLINE');
  }

  const device = devices.get(deviceId);
  device.lastSeen = now;

  if (device.offlineTimer) {
    clearTimeout(device.offlineTimer);
  }

  device.offlineTimer = setTimeout(() => {
    if (device.status !== 'OFFLINE') {
      publishStatus(deviceId, 'OFFLINE');
    }
  }, OFFLINE_TIMEOUT);

  if (device.status === 'OFFLINE') {
    publishStatus(deviceId, 'ONLINE');
    device.stuckReported = false;
  }

  if (temp !== device.lastTemp) {
    device.lastTemp = temp;
    device.lastTempChange = now;
    device.stuckReported = false;

    if (device.stuckTimer) {
      clearTimeout(device.stuckTimer);
    }

    device.stuckTimer = setTimeout(() => {
      if (!device.stuckReported && device.status !== 'OFFLINE') {
        publishStatus(deviceId, 'STUCK');
        device.stuckReported = true;
      }
    }, STUCK_TIMEOUT);

    if (device.status === 'STUCK') {
      publishStatus(deviceId, 'ONLINE');
    }
  }
});

function publishStatus(deviceId, status) {
  const device = devices.get(deviceId);
  if (device.status === status) {
    return;
  }

  device.status = status;

  const payload = JSON.stringify({
    deviceId,
    status,
    ts: Date.now()
  });

  client.publish(`${STATUS_TOPIC_PREFIX}${deviceId}`, payload, { retain: true });
  console.log(`Published: ${deviceId} → ${status}`);
}

client.on('error', (err) => {
  console.error('MQTT error:', err);
});

process.on('SIGINT', () => {
  console.log('Shutting down bridge...');
  client.end();
  process.exit();
});
