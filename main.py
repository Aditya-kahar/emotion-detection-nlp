

from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import numpy as np
import string
from fastapi.staticfiles import StaticFiles
from nltk.corpus import stopwords
from xgboost import XGBClassifier

# Create FastAPI application
app = FastAPI()


# Load saved ML files when the server starts
model = XGBClassifier()
model.load_model("model/emotion_detection_xgb.json")
vectorizer = joblib.load("model/tfidf.pkl")
emotion_mapping = joblib.load("model/emotion_mapping.pkl")

reverse_mapping = {v: k for k, v in emotion_mapping.items()}
stop_words = set(stopwords.words('english'))


def clean(text):
    # Convert to lowercase
    text = text.lower()

    # Remove punctuation
    text = text.translate(str.maketrans('', '', string.punctuation))

    # Remove digits
    text = ''.join(i for i in text if not i.isdigit())

    text = text.encode('ascii', 'ignore').decode('ascii')

    # Remove stopwords
    text = ' '.join(
        word for word in text.split()
        if word not in stop_words
    )

    return text 


class TextInput(BaseModel):
    text: str


@app.post("/predict")
def predict(input_data: TextInput):

    # 1. Clean the incoming text
    cleaned = clean(input_data.text)

    # 2. Convert text into TF-IDF features
    vectorized = vectorizer.transform([cleaned])

    # 3. Predict emotion number
    prediction = model.predict(vectorized)[0]

    # 4. Convert predicted number into emotion name
    emotion = reverse_mapping[prediction]

    # 5. Get prediction probabilities
    probs = model.predict_proba(vectorized)[0]

    # 6. Create emotion-to-probability dictionary
    probabilities = {
        reverse_mapping[i]: float(probs[i])
        for i in range(len(probs))
    }

    # 7. Get confidence of predicted emotion
    confidence = float(max(probs))

    # 8. Return response
    return {
        "emotion": emotion,
        "confidence": confidence,
        "probabilities": probabilities
    }

app.mount("/", StaticFiles(directory="static", html=True), name="static")

