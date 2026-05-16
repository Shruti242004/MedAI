# MedAI Tracker 🏥✨

MedAI Tracker is a comprehensive, full-stack application designed to bridge the gap between patients and medical professionals using advanced AI and Machine Learning technologies. The platform helps patients track their medications, ensures they take them on time, and allows doctors to remotely manage their patients' medical regimens.

## 🚀 Features

### 👤 User Roles
- **Patient Dashboard:** Patients can add medications, log doses, view their daily schedules, and check for drug interactions.
- **Medical Professor (Doctor) Portal:** Doctors can request access to patients, monitor their adherence, and prescribe medications remotely.

### 🤖 AI-Powered Capabilities
- **Advanced AI Prescription Scanner:** Upload an image of a handwritten prescription, and our deep learning model will automatically extract the medicines and their details.
- **AI Symptom Checker:** Input symptoms to receive immediate AI-driven evaluations of urgency and preliminary advice.
- **RAG Medical Document Analyzer:** Upload lab reports or medical documents. The AI analyzes the findings against current medications to highlight abnormalities and risks.
- **Find Similar Medicines:** Discover generic salt alternatives to find cost-effective substitutes for expensive drugs.

### 🧠 Machine Learning & Analytics
- **Predictive Adherence Engine:** A live machine learning model that analyzes patient logging behavior to predict the probability of a patient taking their next scheduled dose.
- **Drug Interaction Panel:** Analyzes the patient's active prescriptions to detect and warn against potential severe or moderate drug-drug interactions.
- **Comprehensive PDF Reporting:** Generates and exports beautiful PDF health reports summarizing adherence metrics, schedules, and AI insights.

### 🔔 Accessibility & Reminders
- **Elderly Mode:** A streamlined, high-contrast UI mode designed specifically for accessibility.
- **Automated Scheduling:** The backend continuously monitors schedules and flags due reminders.

## 🛠️ Technology Stack
- **Frontend:** HTML, CSS (Glassmorphism UI), Vanilla JavaScript (served statically by Flask)
- **Backend:** Python, Flask, SQLite (SQLAlchemy)
- **AI Integration:** Google Gemini API integration (with auto-key rotation)
- **Machine Learning:** Scikit-Learn (Predictive ML engine)

## 💻 How to Run Locally

1. **Install Dependencies:**
   Ensure you have Python installed. Then, install the required packages:
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Environment Variables:**
   Create a `.env` file in the `backend` directory and add your AI API keys:
   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_API_KEY_2=optional_backup_key
   ```

3. **Start the Application:**
   Run the backend script. (The backend is configured to automatically serve the frontend).
   ```bash
   python backend/app.py
   ```

4. **Access the App:**
   Open your browser and navigate to: [http://127.0.0.1:5000](http://127.0.0.1:5000)

## 🌍 Getting a Live URL
If you are using Visual Studio Code, you can easily share your local server with the world:
1. Run the app using the command above.
2. Go to the **Ports** tab in your VS Code terminal panel.
3. Click **Forward a Port** and enter `5000`.
4. Right-click the forwarded port and set its visibility to **Public**.
5. Share the generated URL!

---
*Built with ❤️ for modern healthcare tracking.*
