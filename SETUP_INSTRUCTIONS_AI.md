# AI Setup Instructions for Backend & ML Environment

Hello AI! The user already has the frontend set up, but needs your help to configure the backend and ML environments for the CloudSeer project. Please follow these steps carefully to get everything running locally.

## Step 1: Initialize the Python Virtual Environment
First, create and activate a Python virtual environment to isolate the project dependencies.

**Command to run:**
```bash
python -m venv .venv
```

**Activation Commands:**
- Windows: `.\.venv\Scripts\activate`
- macOS/Linux: `source .venv/bin/activate`

## Step 2: Install Backend and ML Dependencies
Once the virtual environment is active, install the required Python packages for both the `backend` and `ml` directories.

**Commands to run:**
```bash
pip install -r backend/requirements.txt
pip install -r ml/requirements.txt
```

## Step 3: Create the Environment File (.env)
The project requires AWS credentials to fetch CloudWatch data and perform other cloud operations. Since `.env` files are not pushed to GitHub for security reasons, you need to create one.

Create a `.env` file in the root directory (or inside the `backend/` directory, depending on where the `main.py` expects it) with the following template:

```env
# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key_here
AWS_DEFAULT_REGION=us-east-1 # Change if needed

# Add any additional backend or ML configuration variables here
```
*Note for AI: Prompt the user to provide their actual AWS credentials to replace the placeholder values above, making sure they do not commit this file.*

## Step 4: Verify Project Structure (Hidden files)
Ensure any cached directories or logs that might be needed but aren't pushed to GitHub exist. Usually, the code will auto-generate `__pycache__`, but it's good practice to ensure `ml` models or DB storage paths exist if `db/timeseries_store.py` expects a local SQLite/JSON file path. 

## Step 5: Start the Backend Server
Once dependencies and environment variables are set up, run the FastAPI backend server. 

**Command to run:**
```bash
# Assuming the use of uvicorn from within the backend directory
cd backend
uvicorn api.main:app --reload --port 8000
```
*Adjust the start command if `main.py` uses a different runner.*

---
**Goal Checklist for AI:**
- [ ] Virtual environment created and activated
- [ ] Dependencies installed (`backend` & `ml`)
- [ ] `.env` file created and populated with valid user AWS credentials
- [ ] API successfully started and accessible
