# SmartWasteBinIOTSystem
Smart Waste Bin IOT System (hardware) + (software)=> (web dashboard for real monitoring)

 Smart Waste Bin IoT System
 -----------------------------
 A smart waste bin system using ESP32, ultrasonic sensors, and a servo motor to automate lid
 control and monitor fill levels in real time. The data is sent to a Node.js backend and displayed on a
 web dashboard.
 Features
 - Automatic lid opening when user’s hand is detected- Fill level measurement using ultrasonic sensor
 - - Real-time data sending to a Node.js server- Web dashboard to view bin status and location- Status indication (Empty, Medium, Full)- Low-cost and scalable for smart city applications
  -------------------------------------------------------
 Components
- ESP32- Servo motor (for lid control)
- - 2x Ultrasonic sensors (lid detection & fill level)
- - Wi-Fi connection
- - Node.js + Express backend- Frontend dashboard (HTML/CSS/JavaScript or React)
 How It Works
-------------------------------------------------
 1. ESP32 reads distance from:
   - Lid sensor → Detects hand to open/close lid
   - Fill level sensor → Calculates % fullness
 2. Data is formatted as JSON and sent via HTTP POST to the Node.js backend.
 3. The backend stores and processes the data.
 4. The frontend fetches the data and displays it on a dashboard.
-----------------------------------------------------------------------
 Project Structure
 smart-waste-bin/
 backend/          # Node.js server
    server.js
    routes/
    models/
    .env.example
    package.json
 frontend/         # Web dashboard
     App/
       public/
        src/
       .env.example
       package.json
 esp32/            # Firmware for ESP32
    smart_bin.ino
 README.md
 .gitignore
 -------------------------------------------------------------------------
 Installation & Setup
 1 Clone Repository
 git clone https://github.com/yourusername/smart-waste-bin.git
 cd smart-waste-bin
 2 Backend Setup
 cd backend
 npm install
cp .env.example .env   # Fill in your DB and server configs
 npm start
 3
 Frontend Setup
 cd ../frontend/App
 npm install
 cp .env.example .env   # Set API base URL to your backend
 npm run dev
 4
 ESP32 Setup- Open esp32/smart_bin.ino in Arduino IDE- Install required libraries: WiFi.h, HTTPClient.h, ESP32Servo.h- Update Wi-Fi and server URL in the .ino file- Upload to ESP32
