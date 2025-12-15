const mqtt = require("mqtt");

const client = mqtt.connect("mqtt://localhost:1883");

client.on("connect", () => {
  console.log("Connected to MQTT broker");

  setInterval(() => {
    const payload = {
      device_id: "laptop-device-1",
      ts: new Date().toISOString(),
      sensors: {
        temp: 28.5,
        accel: { x: 0.01, y: 0.02, z: 9.8 }
      }
    };

    client.publish(
      "devices/demo/laptop/laptop-device-1/telemetry",
      JSON.stringify(payload)
    );

    console.log("Telemetry sent");
  }, 2000); // every 2 seconds
});
