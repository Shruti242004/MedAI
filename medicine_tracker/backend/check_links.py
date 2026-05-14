from app import app
from database import db, DoctorPatientLink, User

with app.app_context():
    links = DoctorPatientLink.query.all()
    print(f"Total Links: {len(links)}")
    for l in links:
        doc = User.query.get(l.doctor_id)
        pat = User.query.get(l.patient_id)
        print(f"Doc: {doc.username if doc else '?'}({l.doctor_id}) -> Pat: {pat.username if pat else '?'}({l.patient_id}) | Status: {l.status}")
