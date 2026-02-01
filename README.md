# EEZYbotARM MK2 - Virtual Control Simulator

Browser-based 3D simulation of the EEZYbotARM MK2 robotic arm with keyboard controls.

Based on the [EEZYbotARM MK2](https://www.thingiverse.com/thing:1454048) by daGHIZmo - an open-source robotic arm that replicates the ABB IRB460 kinematic linkage at 1:7 scale.

## Controls

- **W / S** — Shoulder up / down
- **Q / E** — Elbow up / down
- **R / F** — Wrist up / down
- **A / D** — Rotate left / right
- **SPACE** — Grab / Release

## Setup

```bash
python -m venv venv
venv\Scripts\activate     # Windows
pip install flask flask-cors
cd backend
python app.py
```

Open http://localhost:5000

## Tech Stack

- Three.js for 3D rendering
- Flask (Python) as local server

## License

Original EEZYbotARM MK2 hardware design by [daGHIZmo](https://www.thingiverse.com/daGHIZmo), licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
