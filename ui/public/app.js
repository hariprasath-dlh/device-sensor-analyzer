const BROKER_URL = 'ws://localhost:9001';
const STATUS_TOPIC = 'status/#';

const devicesGrid = document.getElementById('devices-grid');
const noDevicesMsg = document.getElementById('no-devices');
const connectionStatus = document.getElementById('connection-status');

const devices = new Map();

const client = mqtt.connect(BROKER_URL);

client.on('connect', () => {
  console.log('Connected to MQTT broker');
  connectionStatus.textContent = 'Connected';
  connectionStatus.classList.remove('disconnected');
  connectionStatus.classList.add('connected');

  client.subscribe(STATUS_TOPIC, (err) => {
    if (err) {
      console.error('Subscription error:', err);
    } else {
      console.log(`Subscribed to ${STATUS_TOPIC}`);
    }
  });
});

client.on('message', (topic, message) => {
  const parts = topic.split('/');
  if (parts.length !== 2 || parts[0] !== 'status') {
    return;
  }

  let data;
  try {
    data = JSON.parse(message.toString());
  } catch (e) {
    console.error('Invalid JSON:', e);
    return;
  }

  const { deviceId, status, ts } = data;

  if (!devices.has(deviceId)) {
    devices.set(deviceId, { deviceId, status, ts });
    createDeviceCard(deviceId);
  } else {
    devices.get(deviceId).status = status;
    devices.get(deviceId).ts = ts;
  }

  updateDeviceCard(deviceId);
  updateNoDevicesMessage();
});

client.on('error', (err) => {
  console.error('MQTT error:', err);
  connectionStatus.textContent = 'Error';
  connectionStatus.classList.remove('connected');
  connectionStatus.classList.add('disconnected');
});

client.on('close', () => {
  console.log('Disconnected from MQTT broker');
  connectionStatus.textContent = 'Disconnected';
  connectionStatus.classList.remove('connected');
  connectionStatus.classList.add('disconnected');
});

function createDeviceCard(deviceId) {
  const card = document.createElement('div');
  card.className = 'device-card';
  card.id = `device-${deviceId}`;
  devicesGrid.appendChild(card);
}

function updateDeviceCard(deviceId) {
  const device = devices.get(deviceId);
  const card = document.getElementById(`device-${deviceId}`);

  if (!card) return;

  const statusClass = device.status.toLowerCase();
  card.className = `device-card ${statusClass}`;

  const timestamp = new Date(device.ts).toLocaleString();

  card.innerHTML = `
    <div class="device-header">
      <div class="device-id">${deviceId}</div>
      <div class="device-status ${statusClass}">${device.status}</div>
    </div>
    <div class="device-info">
      <p><strong>Last Update:</strong> ${timestamp}</p>
    </div>
  `;
}

function updateNoDevicesMessage() {
  if (devices.size === 0) {
    noDevicesMsg.style.display = 'block';
    devicesGrid.style.display = 'none';
  } else {
    noDevicesMsg.style.display = 'none';
    devicesGrid.style.display = 'grid';
  }
}

updateNoDevicesMessage();
