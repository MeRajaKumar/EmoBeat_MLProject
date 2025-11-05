from flask import Flask, request, jsonify
from flask_cors import CORS
from emotion_detector import EmotionDetector
from songs_data import SONGS_DATABASE
import random

app = Flask(__name__)
CORS(app)  

detector = EmotionDetector()

@app.route('/')
def home():
    return jsonify({"message": "Emotion Music Recommender API"})

@app.route('/analyze', methods=['POST'])
def analyze_emotion():
    try:
        data = request.get_json()
        user_text = data.get('text', '').strip()
        
        if not user_text:
            return jsonify({"error": "No text provided"}), 400
        
        # Detect emotion
        emotion = detector.detect_emotion(user_text)
        
        # Get songs for detected emotion
        songs = SONGS_DATABASE.get(emotion, [])
        
        # Shuffle songs for variety
        random.shuffle(songs)
        
        # Emotion emojis
        emotion_emojis = {
            "happy": "😊",
            "sad": "😢", 
            "angry": "😠",
            "chill": "😌"
        }
        
        return jsonify({
            "emotion": emotion,
            "emoji": emotion_emojis.get(emotion, "🎵"),
            "songs": songs[:6],  
            "user_input": user_text
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/songs/<emotion>', methods=['GET'])
def get_songs_by_emotion(emotion):
    songs = SONGS_DATABASE.get(emotion, [])
    random.shuffle(songs)
    return jsonify({"songs": songs[:4]})

if __name__ == '__main__':
    app.run(debug=True, port=5000)