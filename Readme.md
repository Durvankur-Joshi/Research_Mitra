⚙️ Setup Instructions
Backend Setup
Navigate to backend folder: cd backend

Create Virtual Environment: python -m venv venv

Activate Environment:

Windows: venv\\Scripts\\activate

Mac/Linux: source venv/bin/activate

Install Dependencies: pip install -r requirements.txt

Environment Variables: Create a .env file based on .env.example with your GEMINI_API_KEY, TAVILY_API_KEY, and Supabase credentials.

Database Migration: Run the SQL schema provided in backend/app/db/models.py in your Supabase SQL Editor.

Run Server: uvicorn app.main:app --reload

Frontend Setup
Navigate to frontend folder: cd frontend

Install Packages: npm install

Run Development Server: npm run dev

Access App: Open http://localhost:5173 in your browser.