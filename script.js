let map;
let mqttClient;
let lastHeartbeat = Date.now();

/* ---------------- MAP ---------------- */
function initMap() {
    const defaultLoc = { lat: 13.6288, lng: 79.4192 };

    map = new google.maps.Map(document.getElementById("map"), {
        zoom: 13,
        center: defaultLoc
    });

    connectMQTT();
}

/* ---------------- MQTT CONNECT ---------------- */
function connectMQTT() {
    mqttClient = new Paho.MQTT.Client(
        "broker.hivemq.com",
        8884,
        "client_" + Math.random()
    );

    mqttClient.onConnectionLost = onDisconnected;
    mqttClient.onMessageArrived = onMessageArrived;

    mqttClient.connect({
        useSSL: true,
        onSuccess: onConnected,
        onFailure: onDisconnected
    });
}

/* ---------------- CONNECTED ---------------- */
function onConnected() {
    updateStatus(true);

    mqttClient.subscribe("vehicle/heartbeat");
    mqttClient.subscribe("accident/alert");
}

/* ---------------- DISCONNECTED ---------------- */
function onDisconnected() {
    updateStatus(false);

    // auto reconnect
    setTimeout(connectMQTT, 3000);
}

/* ---------------- MESSAGE ---------------- */
function onMessageArrived(message) {

    if (message.destinationName === "vehicle/heartbeat") {
        lastHeartbeat = Date.now();
        updateStatus(true);
        return;
    }

    const data = JSON.parse(message.payloadString);

    document.getElementById("vehicleId").innerText = data.vehicle_id || "---";
    document.getElementById("severity").innerText = data.severity || "---";
    document.getElementById("lat").innerText = data.lat || "---";
    document.getElementById("lon").innerText = data.lon || "---";
}

/* ---------------- STATUS UI ---------------- */
function updateStatus(isConnected) {
    const el = document.getElementById("espStatus");

    if (isConnected) {
        el.innerText = "● Connected";
        el.className = "status connected";
    } else {
        el.innerText = "● Disconnected";
        el.className = "status disconnected";
    }
}

/* ---------------- HEARTBEAT CHECK ---------------- */
setInterval(() => {
    if (Date.now() - lastHeartbeat > 10000) {
        updateStatus(false);
    }
}, 3000);