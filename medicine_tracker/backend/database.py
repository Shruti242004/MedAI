from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False, default='')
    role = db.Column(db.String(20), default='patient') # 'patient' or 'doctor'
    phone_number = db.Column(db.String(20), nullable=True)
    medicines = db.relationship('Medicine', backref='user', lazy=True)

class Medicine(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    dosage = db.Column(db.String(50))
    time = db.Column(db.String(10), nullable=False) # e.g. "08:00"
    duration_days = db.Column(db.Integer, default=7) # How many days to take
    status = db.Column(db.String(20), default='approved') # 'pending' or 'approved'
    initial_quantity = db.Column(db.Integer, default=0)
    remaining_quantity = db.Column(db.Integer, default=0)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class ReminderLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    medicine_id = db.Column(db.Integer, db.ForeignKey('medicine.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True) # Optional for easier grouping
    status = db.Column(db.String(20), default='Taken') # 'Taken', 'Missed', 'Skipped'
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    # Keeping old fields as shadows for compatibility
    taken = db.Column(db.Boolean, default=True) 
    logged_at = db.Column(db.DateTime, default=datetime.utcnow)

class DoctorPatientLink(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    doctor_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    status = db.Column(db.String(20), default='pending') # 'pending', 'approved', 'rejected'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

