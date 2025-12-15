const mqtt = require("mqtt");

const client = mqtt.connect("mqtt://localhost:1883");

const deviceState = {};
const OFFLINE_THRESHOLD_MS = 10000;
const STUCK_THRESHOLD_MS = 15000; // 15 seconds

client.on("connect", () => {
  console.log("🟢 Bridge (test) connected to MQTT broker");

  client.subscribe("devices/#", () => {
    console.log("📡 Bridge (test) subscribed to devices/#");
  });
});

client.on("message", (topic, message) => {
  const payload = JSON.parse(message.toString());
  const deviceId = payload.device_id;
  const temp = payload.sensors.temp;
  const now = Date.now();

  if (!deviceState[deviceId]) {
    deviceState[deviceId] = {
      lastSeen: now,
      status: "ONLINE",
      lastTemp: temp,
      lastTempChange: now
    };
    console.log("🟢 DEVICE ONLINE:", deviceId);
  } else {
    const device = deviceState[deviceId];
    device.lastSeen = now;

    if (device.status === "OFFLINE") {
      device.status = "ONLINE";
      console.log("🟢 DEVICE BACK ONLINE:", deviceId);
    }

    if (device.lastTemp !== temp) {
      device.lastTemp = temp;
      device.lastTempChange = now;
    }
  }

  console.log("📥 Telemetry received from:", deviceId);
});

setInterval(() => {
  const now = Date.now();

  for (const deviceId in deviceState) {
    const device = deviceState[deviceId];

    // OFFLINE detection
    if (
      device.status === "ONLINE" &&
      now - device.lastSeen > OFFLINE_THRESHOLD_MS
    ) {
      device.status = "OFFLINE";
      console.log("🔴 DEVICE OFFLINE:", deviceId);
    }

    // STUCK SENSOR detection
    if (
      device.status === "ONLINE" &&
      now - device.lastTempChange > STUCK_THRESHOLD_MS
    ) {
      console.log("🟠 STUCK SENSOR (TEMP):", deviceId);
    }
  }
}, 3000);
