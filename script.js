// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// --- START: YOUR FIREBASE CONFIGURATION ---
// Replace the placeholder values with your actual Firebase project configuration
const firebaseConfig = {
    apiKey: "AIzaSyDOTbQnmSTy-RK_wLiR45Orn5mDcgU9tBo",
    authDomain: "detector-5dce9.firebaseapp.com",
    databaseURL: "https://detector-5dce9-default-rtdb.firebaseio.com",
    projectId: "detector-5dce9",
    storageBucket: "detector-5dce9.firebasestorage.app",
    messagingSenderId: "519736340739",
    appId: "1:519736340739:web:5c334f623bf3834d167936"
};
// --- END: YOUR FIREBASE CONFIGURATION ---

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// DOM Elements
const tempValue = document.getElementById('temp-value');
const humidityValue = document.getElementById('humidity-value');
const gasValue = document.getElementById('gas-value');
const statusIndicator = document.getElementById('status-indicator');
const statusMessage = document.getElementById('status-message');
const lastUpdated = document.getElementById('last-updated');

// Thresholds for status indicator
const THRESHOLDS = {
    temp: 35, // °C
    gas: 400  // ppm (example threshold)
};

/**
 * Updates the dashboard status (SAFE or DANGER)
 */
function updateStatus(temp, gas) {
    let isDanger = false;
    let message = "All parameters are within normal range.";

    if (temp > THRESHOLDS.temp) {
        isDanger = true;
        message = "High Temperature Detected! ";
    }
    
    if (gas > THRESHOLDS.gas) {
        isDanger = true;
        message = (isDanger ? message + "And " : "") + "Hazardous Gas Levels Detected!";
    }

    if (isDanger) {
        statusIndicator.textContent = "SPOILED RISK";
        statusIndicator.className = "status-badge danger";
        statusMessage.textContent = "TRAE Alert:"+ message;
    } else {
        statusIndicator.textContent = "TRAE VERIFIED";
        statusIndicator.className = "status-badge safe";
        statusMessage.textContent = "Environment is optimized for storage.";
    }
}

/**
 * Listen for real-time updates from Firebase
 * Assumes the ESP32 sends data to a path like "sensor_data"
 */
const sensorRef = ref(database, 'sensor_data');

onValue(sensorRef, (snapshot) => {
    const data = snapshot.val();
    
    if (data) {
        // Update UI with new data
        const temp = data.temperature || 0;
        const humidity = data.humidity || 0;
        const gas = data.gas_level || 0;

        tempValue.textContent = temp.toFixed(1);
        humidityValue.textContent = humidity.toFixed(1);
        gasValue.textContent = gas;

        // Update status indicator
        updateStatus(temp, gas);

        // Update last updated time
        const now = new Date();
        lastUpdated.textContent = now.toLocaleTimeString();

        console.log("Data updated from Firebase:", data);
    } else {
        console.warn("No data found at 'sensor_data' path.");
    }
}, (error) => {
    console.error("Firebase Read Error:", error);
    statusMessage.textContent = "Error connecting to Firebase: " + error.message;
    statusIndicator.textContent = "ERROR";
    statusIndicator.className = "status-badge danger";
});
