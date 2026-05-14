# How to Run MedAI Tracker in VS Code

This project is configured with VS Code launch settings and tasks to make it easy to run.

## 1. Prerequisites
Make sure you have the following installed:
- [Python 3.9+](https://www.python.org/downloads/)
- [VS Code Python Extension](https://marketplace.visualstudio.com/items?itemName=ms-python.python)

## 2. Install Dependencies
Before running for the first time:
1. Open VS Code in the `scratch` folder.
2. Press `Ctrl + Shift + B` (or go to **Terminal -> Run Build Task**).
3. Select **Install Dependencies**. This will run `pip install -r requirements.txt`.

## 3. Configure API Keys
1. Navigate to `medicine_tracker/backend/.env`.
2. Add your **GEMINI_API_KEY**.

## 4. Run the Project
1. Go to the **Run and Debug** view in the sidebar (or press `Ctrl + Shift + D`).
2. Select **"Run Medicine Tracker (Full Stack)"** from the dropdown menu at the top.
3. Press **F5** (or click the green Play button).

### What happens?
- **Backend**: Starts at `http://localhost:5000`.
- **Frontend**: Starts at `http://localhost:3000`.

## 5. Troubleshooting
- If port 5000 is in use, you can change it in `.vscode/launch.json`.
- Ensure your Python interpreter is selected correctly in VS Code (bottom right corner or `Ctrl + Shift + P` -> `Python: Select Interpreter`).
