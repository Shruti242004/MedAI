import os
from app import app, db

with app.app_context():
    print("Dropping existing tables...")
    db.drop_all()
    print("Recreating tables with new schema...")
    db.create_all()
    print("Database reset successful!")
