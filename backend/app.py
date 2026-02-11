"""
Simple Flask server to serve static files
Hand tracking is now done in the browser using MediaPipe.js
"""

from flask import Flask, send_from_directory
from flask_cors import CORS
import os

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)


@app.route('/')
def index():
    """Serve main HTML page"""
    return send_from_directory('../frontend', 'index.html')


@app.route('/<path:path>')
def serve_static(path):
    """Serve static files"""
    return send_from_directory('../frontend', path)


if __name__ == '__main__':
    print("=" * 50)
    print("EEZYbot ARM MK2 - El Hareketleri ile Kontrol")
    print("=" * 50)
    print("\nSunucu başlatılıyor...")
    print("Tarayıcıda açın: http://localhost:5000")
    print("\nNot: El algılama tarayıcıda yapılıyor (MediaPipe.js)")
    print("Kamera izni isteyecek - izin verin!")
    print("=" * 50)
    app.run(host='localhost', port=5000, debug=False)
