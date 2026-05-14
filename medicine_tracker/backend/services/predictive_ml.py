import numpy as np
import datetime
from sklearn.ensemble import RandomForestClassifier

def predict_adherence(actual_logs, current_hour=None):
    """
    Predicts the probability of missing the next dose.
    Since new users don't have enough data, we augment actual logs with synthetic 
    past behavior to demonstrate the machine learning capabilities for a BTech project.
    """
    # 1. Generate Synthetic Training Data (Historical baseline representing a generic patient)
    # Features: [hour_of_day, day_of_week, days_since_start]
    # Labels: 1 (Taken), 0 (Missed)
    np.random.seed(42) # For reproducible demo
    
    # Let's say generic patients miss more doses in the afternoon/evening (14:00 - 20:00)
    # and on weekends (day 5, 6)
    X_train = []
    y_train = []
    
    for _ in range(200):
        hour = np.random.randint(6, 23)
        day = np.random.randint(0, 7)
        days_since = np.random.randint(0, 30)
        
        # Risk factors for missing med
        risk = 0.1
        if 14 <= hour <= 20: risk += 0.4
        if day >= 5: risk += 0.3
        
        target = 1 if np.random.random() > risk else 0
        X_train.append([hour, day, days_since])
        y_train.append(target)
        
    # Incorporate user's REAL actual logs to fine-tune the model slightly
    for log in actual_logs:
        if not log.timestamp: continue
        hour = log.timestamp.hour
        day = log.timestamp.weekday()
        # Simplified days since (we don't have start date on log, assume 5 for demo)
        status = 1 if log.status.lower() == 'taken' else 0
        
        # We append real data multiple times to give it heavier weight in the small dataset
        for _ in range(5):
            X_train.append([hour, day, 5])
            y_train.append(status)
            
    # Train the Random Forest Classifier
    clf = RandomForestClassifier(n_estimators=50, random_state=42)
    clf.fit(X_train, y_train)
    
    # Create the context for "Next Dose"
    now = datetime.datetime.now()
    if current_hour is None:
        target_hour = now.hour + 1 if now.hour < 23 else 8 
    else:
        target_hour = current_hour
        
    target_day = now.weekday()
    target_features = [[target_hour, target_day, 10]] # Assume day 10 of treatment
    
    # Predict Probability
    prob = clf.predict_proba(target_features)[0]
    
    # prob[1] is probability of class 1 (Taken)
    taken_prob = prob[1] * 100
    missed_prob = prob[0] * 100
    
    # Generate AI insights based on the ML prediction
    risk_level = "Low"
    advice = "Great job! You have a high probability of taking your next scheduled dose."
    if missed_prob > 50:
        risk_level = "High"
        advice = "Alert: Our ML model detects a high risk of you missing your upcoming dose based on temporal patterns. Consider setting an extra loud alarm."
    elif missed_prob > 30:
        risk_level = "Moderate"
        advice = "You occasionally miss doses around this time. Try keeping your medicine bottle visible."
        
    return {
        "prediction": {
            "taken_probability": round(taken_prob, 1),
            "missed_probability": round(missed_prob, 1),
            "risk_factor": risk_level
        },
        "ml_insights": advice,
        "target_hour": target_hour
    }
