from app import app
from database import db, User
from werkzeug.security import generate_password_hash

with app.app_context():
    db.create_all()
    users = User.query.all()
    print(f"Total Users: {len(users)}")
    for u in users:
        print(f"User: {u.username}, Role: {u.role}")
    
    # If no demo user, create it (safety check)
    if not User.query.filter_by(username='demo_user').first():
        print("Creating demo_user...")
        u = User(username='demo_user', password_hash=generate_password_hash('password123'), role='patient')
        db.session.add(u)
        db.session.commit()
        print("Done.")
