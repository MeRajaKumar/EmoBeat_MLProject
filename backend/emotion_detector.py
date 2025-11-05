import re
from textblob import TextBlob

class EmotionDetector:
    def __init__(self):
        self.emotion_keywords = {
            'happy': ['happy', 'joy', 'excited', 'amazing', 'good', 'great', 'wonderful', 'fantastic', 'awesome', 'yay'],
            'sad': ['sad', 'depressed', 'unhappy', 'cry', 'crying', 'hurt', 'broken', 'alone', 'lonely'],
            'angry': ['angry', 'mad', 'frustrated', 'annoyed', 'hate', 'rage', 'irritated', 'pissed'],
            'chill': ['calm', 'relaxed', 'peaceful', 'chill', 'cool', 'tired', 'sleepy', 'bored']
        }
    
    def detect_emotion(self, text):
        text = text.lower().strip()
        
        # Count keyword matches for each emotion
        emotion_scores = {emotion: 0 for emotion in self.emotion_keywords}
        
        for emotion, keywords in self.emotion_keywords.items():
            for keyword in keywords:
                if re.search(r'\b' + re.escape(keyword) + r'\b', text):
                    emotion_scores[emotion] += 1
        
        # Get emotion with highest score
        detected_emotion = max(emotion_scores, key=emotion_scores.get)
        
        # If no keywords found, use sentiment analysis
        if emotion_scores[detected_emotion] == 0:
            return self._analyze_sentiment(text)
        
        return detected_emotion
    
    def _analyze_sentiment(self, text):
        analysis = TextBlob(text)
        
        if analysis.sentiment.polarity > 0.3:
            return 'happy'
        elif analysis.sentiment.polarity < -0.3:
            return 'sad'
        else:
            return 'chill'