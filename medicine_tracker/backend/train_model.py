import os
import pickle
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB

def train_symptom_model():
    print("Gathering training data...")
    # Expanded dataset for better accuracy
    symptoms = [
        "chest pain, heart pounding, sweating",
        "severe bleeding, unconscious",
        "can't breathe, shortness of breath, gasping",
        "stroke, face drooping, slurred speech",
        "fainting, passed out, unresponsive",
        
        "fever, cough, runny nose, sore throat",
        "nausea, vomiting, diarrhea, stomach pain",
        "mild headache, body ache, tired",
        "rash, itchy skin, redness",
        "chills, fatigue, muscle pain",
        
        "slight headache, drank too much water, feeling full",
        "a bit tired, sleepy",
        "small cut on finger, minor bleeding",
        "hiccups, burping",
        "sore muscles from workout"
    ]
    
    labels = [
        "High", "High", "High", "High", "High",
        "Moderate", "Moderate", "Moderate", "Moderate", "Moderate",
        "Low", "Low", "Low", "Low", "Low"
    ]
    
    print("Vectorizing text data...")
    vectorizer = TfidfVectorizer(stop_words='english')
    X = vectorizer.fit_transform(symptoms)
    
    print("Training Naive Bayes model...")
    model = MultinomialNB()
    model.fit(X, labels)
    
    # Save the model and vectorizer
    models_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    with open(os.path.join(models_dir, 'vectorizer.pkl'), 'wb') as f:
        pickle.dump(vectorizer, f)
        
    with open(os.path.join(models_dir, 'symptom_model.pkl'), 'wb') as f:
        pickle.dump(model, f)
        
    print(f"Model trained and saved successfully in {models_dir}")

if __name__ == "__main__":
    train_symptom_model()
