# 🦾 EEZYbotARM MK2 - Virtual Control Simulator

A browser-based 3D simulation of the **EEZYbotARM MK2** robotic arm, controllable via keyboard.

## 🎮 Controls

| Key | Action |
|-----|--------|
| **W / S** | Shoulder up / down |
| **Q / E** | Elbow up / down |
| **R / F** | Wrist up / down |
| **A / D** | Rotate left / right |
| **SPACE** | Grab / Release object |

## 🚀 Getting Started

### Prerequisites
- Python 3.x
- pip

### Installation

```bash
# Clone the repository
git clone https://github.com/umutardatansever/EEZYbotARM-MK2-Simulator.git
cd EEZYbotARM-MK2-Simulator

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# Install dependencies
pip install flask

# Run the server
cd backend
python app.py
```

Then open **http://localhost:5000** in your browser.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript, [Three.js](https://threejs.org/)
- **Backend:** Python, [Flask](https://flask.palletsprojects.com/)
- **3D Rendering:** WebGL via Three.js

## 📁 Project Structure

```
RobotikKol/
├── backend/
│   └── app.py              # Flask server
├── frontend/
│   ├── index.html           # Main page
│   ├── css/
│   │   └── style.css        # Styling
│   └── js/
│       ├── scene-setup.js   # 3D scene & arm model
│       └── browser-hand-tracking.js  # Keyboard controls
├── .gitignore
└── README.md
```

## 🤖 About EEZYbotARM MK2

This project is a **virtual simulation** inspired by the [EEZYbotARM MK2](https://www.thingiverse.com/thing:1454048) by **daGHIZmo**.

The original EEZYbotARM MK2 is an open-source 3D-printed robotic arm that shares the kinematic linkage of the **ABB IRB460**, scaled down at a ratio of **1:7**.

Key features of the real arm:
- 3x 995/946 servo motors
- 1x SG90 micro servo (gripper)
- Parallel linkage mechanism (4-bar)
- Ball bearing turntable
- Quick coupler gripper system

> **Credit:** Original hardware design by [daGHIZmo](https://www.thingiverse.com/daGHIZmo) - Licensed under CC BY-SA 3.0

## 📄 License

This simulation project is open source. The original EEZYbotARM MK2 hardware design is by daGHIZmo and is licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
