from flask import Flask, send_from_directory
from flask_cors import CORS

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)


@app.route('/')
def index():
    return send_from_directory('../frontend', 'index.html')


@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('../frontend', path)


if __name__ == '__main__':
    print("=" * 50)
    print("EEZYbot ARM MK2 - Sanal Kontrol")
    print("=" * 50)
    print("\nSunucu baslatiliyor...")
    print("Tarayicida acin: http://localhost:5000")
    print("=" * 50)
    app.run(host='localhost', port=5000, debug=False)
