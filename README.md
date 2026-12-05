# 😄 Emotion Detector

A web app that reads a sentence and predicts the emotion behind it — **joy, sadness, anger, fear, love, or surprise** — along with a confidence score and a probability breakdown for every emotion.

The model is a **TF-IDF + XGBoost** text classifier trained on a labelled emotion dataset, served through a **FastAPI** backend with a lightweight **HTML/CSS/JavaScript** frontend.

        ![alt text](<Screenshot 2026-11-26 211347.png>)

---

## ✨ Features

- Predicts one of 6 emotions from free-form English text
- Shows the confidence of the prediction and probabilities for all emotions as animated bars
- Clickable example sentences for quick testing
- Press **Enter** to analyze (Shift + Enter for a new line)
- Responsive layout with automatic light/dark mode
- REST API with auto-generated docs at `/docs`

---

## 🧠 How It Works

1. **Preprocessing** – the text is lowercased, punctuation, digits and non-ASCII characters are removed, and English stopwords are dropped (NLTK).
2. **Vectorization** – text is converted to features using a TF-IDF vectorizer with unigrams and bigrams.
3. **Classification** – an XGBoost classifier predicts the emotion and the class probabilities.
4. **Response** – the API returns the predicted emotion, its confidence, and all probabilities as JSON.

### Model comparison

Several models were trained and compared on an 80/20 train–test split (12,800 train / 3,200 test samples). The full workflow is in [`NLP.ipynb`](NLP.ipynb).

| Model | Features | Accuracy |
|---|---|---|
| Multinomial Naive Bayes | Bag of Words | 76.8% |
| Multinomial Naive Bayes | TF-IDF | 64.2% |
| SVC | TF-IDF | 82.1% |
| Logistic Regression | TF-IDF | 84.3% |
| **XGBoost** | **TF-IDF** | **88.8%** |
| XGBoost (RandomizedSearchCV tuned) | TF-IDF | 88.7% |

XGBoost performed best and is the model used in the app. Hyperparameter tuning gave no meaningful improvement over the default settings.

---

## 🛠️ Tech Stack

| Layer | Tools |
|---|---|
| ML | Python, scikit-learn, XGBoost, NLTK, pandas, NumPy |
| Backend | FastAPI, Uvicorn, Pydantic, joblib |
| Frontend | HTML, CSS, vanilla JavaScript |

---

## 📁 Project Structure

```
emotion-detection/
├── main.py                          # FastAPI app (API + static file serving)
├── requirements.txt                 # Python dependencies
├── ML workflow and training data/
|   ├──NLP.ipynb                     # Data cleaning, model training & evaluation
|   └──train.txt          
├── model/
│   ├── emotion_detection_xgb.json   # Trained XGBoost model
│   ├── tfidf.pkl                    # Fitted TF-IDF vectorizer
│   └── emotion_mapping.pkl          # Emotion name -> class number mapping
└── static/
    ├── index.html
    ├── script.js
    └── style.css
```

---

## 📊 Dataset

The model is trained on the **Emotions dataset for NLP** (`train.txt`, ~16,000 short English sentences labelled with 6 emotions: sadness, anger, love, surprise, fear, joy).

---

