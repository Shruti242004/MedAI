from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
import json

def start_scheduler(app, db, Medicine, ReminderLog):
    scheduler = BackgroundScheduler()

    def check_reminders():
        with app.app_context():
            now = datetime.utcnow()
            # Assuming time is stored in HH:MM format like "08:00"
            current_time_str = now.strftime("%H:%M")
            
            medicines = Medicine.query.filter_by(time=current_time_str).all()
            for med in medicines:
                # Log reminder
                log = ReminderLog(medicine_id=med.id, taken=False)
                db.session.add(log)
                db.session.commit()
                # Print to terminal to simulate a push notification
                print(f"\n=========================================")
                print(f"🚨 REMINDER: Time to take your medicine:")
                print(f"💊 {med.name} ({med.dosage}) at {current_time_str}")
                print(f"=========================================\n")

    # Run check every 60 seconds
    scheduler.add_job(func=check_reminders, trigger="interval", seconds=60)
    scheduler.start()
