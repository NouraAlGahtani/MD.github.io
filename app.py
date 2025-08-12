from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import re
import io
from PIL import Image
import numpy as np

# Optional: import DeepFace only when needed to speed up first load
try:
    from deepface import DeepFace
except Exception as e:
    DeepFace = None

app = Flask(__name__)
CORS(app)

EMOTION_TO_COFFEE = {
    "happy": [
        {"name": "Iced Spanish Latte", "desc": "sweet, creamy, celebratory", "vibe": "sweet"},
        {"name": "Vanilla Cold Brew", "desc": "smooth energy w/ mellow vibes", "vibe": "chill"},
        {"name": "Hazelnut Cappuccino", "desc": "cozy foam + nutty notes", "vibe": "comfort"},
    ],
    "sad": [
        {"name": "Hot Mocha", "desc": "chocolate hug in a mug", "vibe": "comfort"},
        {"name": "Caramel Macchiato", "desc": "sweet lift + creamy finish", "vibe": "sweet"},
        {"name": "Flat White", "desc": "silky microfoam, gentle espresso", "vibe": "soft"},
    ],
    "angry": [
        {"name": "Americano", "desc": "clean, bold, focused", "vibe": "focus"},
        {"name": "Espresso Doppio", "desc": "short, strong reset", "vibe": "power"},
        {"name": "Iced Americano", "desc": "cool down + clarity", "vibe": "cool"},
    ],
    "surprise": [
        {"name": "Affogato", "desc": "espresso over ice cream = wow", "vibe": "treat"},
        {"name": "Cortado", "desc": "balanced punch + milk", "vibe": "balanced"},
        {"name": "Spanish Latte", "desc": "sweet twist on classics", "vibe": "sweet"},
    ],
    "fear": [
        {"name": "Latte", "desc": "gentle, steadying, milky calm", "vibe": "calm"},
        {"name": "Chai Latte", "desc": "spiced warmth, grounding", "vibe": "warm"},
        {"name": "Cappuccino", "desc": "airy foam, soft lift", "vibe": "soft"},
    ],
    "neutral": [
        {"name": "Cappuccino", "desc": "classic, reliable pick", "vibe": "classic"},
        {"name": "Cold Brew", "desc": "clean caffeine, low acid", "vibe": "clean"},
        {"name": "Latte", "desc": "smooth default, never wrong", "vibe": "safe"},
    ],
    "disgust": [
        {"name": "Honey Latte", "desc": "soft sweetness to reset", "vibe": "reset"},
        {"name": "Mocha", "desc": "choc therapy, mood lift", "vibe": "comfort"},
        {"name": "Cortado", "desc": "balanced, no-nonsense", "vibe": "balanced"},
    ],
    "sadness": [
        {"name": "Hot Mocha", "desc": "chocolate hug in a mug", "vibe": "comfort"},
        {"name": "Caramel Macchiato", "desc": "sweet lift + creamy finish", "vibe": "sweet"},
        {"name": "Flat White", "desc": "silky microfoam, gentle espresso", "vibe": "soft"},
    ]
}

data_url_pattern = re.compile(r'^data:image/(png|jpeg);base64,(.*)$')

def decode_image_from_dataurl(data_url: str) -> Image.Image:
    m = data_url_pattern.match(data_url)
    if not m:
        raise ValueError('invalid image data')
    b64 = m.group(2)
    binary = base64.b64decode(b64)
    img = Image.open(io.BytesIO(binary)).convert('RGB')
    return img

def analyze_emotion(img: Image.Image) -> str:
    # Lazy import to avoid import error if DeepFace not installed yet
    global DeepFace
    if DeepFace is None:
        from deepface import DeepFace as DF
        DeepFace = DF
    arr = np.array(img)
    try:
        res = DeepFace.analyze(arr, actions=['emotion'], enforce_detection=False)
        # DeepFace may return list or dict depending on version
        if isinstance(res, list):
            res = res[0]
        emotion_scores = res.get('emotion') or res.get('emotions') or {}
        if not emotion_scores:
            return 'neutral'
        dominant = max(emotion_scores, key=emotion_scores.get)
        return dominant.lower()
    except Exception:
        return 'neutral'

@app.route('/detect-mood', methods=['POST'])
def detect_mood():
    try:
        payload = request.get_json(force=True) or {}
        data_url = payload.get('image')
        if not data_url:
            return jsonify(error='no image provided'), 400
        img = decode_image_from_dataurl(data_url)
        emotion = analyze_emotion(img)

        recs = EMOTION_TO_COFFEE.get(emotion, EMOTION_TO_COFFEE['neutral'])
        return jsonify(emotion=emotion, recommendations=recs)
    except Exception as e:
        return jsonify(error=str(e)), 500

@app.get('/health')
def health():
    return jsonify(ok=True)

if __name__ == '__main__':
    # Run on 127.0.0.1 so the front-end default works
    app.run(host='127.0.0.1', port=5000, debug=True)