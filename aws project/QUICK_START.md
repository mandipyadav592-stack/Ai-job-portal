# 🚀 TalentAI - Quick Start Guide

## What's Been Fixed & Improved

### ✅ Backend Improvements
1. **Analytics Endpoints** - Added `/analytics/candidate` and `/analytics/recruiter`
2. **Simplified Job Search** - Query parameters instead of complex filters
3. **Health Check** - Added `/health` endpoint for monitoring
4. **Better Error Handling** - Consistent error responses

### ✅ Frontend Improvements
1. **Working Dashboard** - Real data from backend APIs
2. **Auto-login After Registration** - No need to login again after signup
3. **Removed Dead Code** - Cleaned up unused LoadingScreen component
4. **Better UX** - Loading states, error handling, responsive design

### ✅ AWS Deployment Ready
- Complete step-by-step deployment guide
- Two deployment options (Simple & Production)
- Cost estimates included
- Security best practices
- CI/CD pipeline template

---

## 🏃 Running Locally

### Prerequisites
- Python 3.9+
- Node.js 18+
- Git

### Step 1: Clone & Setup Backend

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run backend
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend will be available at: **http://127.0.0.1:8000**
API Docs: **http://127.0.0.1:8000/docs**

### Step 2: Setup Frontend

Open a **new terminal**:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will be available at: **http://127.0.0.1:5173**

---

## 🎯 Key Features Working

### For Candidates
- ✅ Register & Login
- ✅ Complete Profile
- ✅ Browse Jobs
- ✅ Apply to Jobs
- ✅ Save Jobs
- ✅ Track Applications
- ✅ View Analytics
- ✅ AI Resume Analysis

### For Recruiters
- ✅ Register & Login
- ✅ Post Jobs
- ✅ View Applications
- ✅ Update Application Status
- ✅ View Analytics
- ✅ AI Candidate Ranking

---

## 📊 Testing the Application

### 1. Create Test Accounts

**Candidate Account:**
- Email: candidate@test.com
- Password: test123
- Role: Job Seeker

**Recruiter Account:**
- Email: recruiter@test.com
- Password: test123
- Role: Recruiter

### 2. Test Workflow

**As Recruiter:**
1. Login → Dashboard
2. Click "Post Job"
3. Fill job details
4. Submit

**As Candidate:**
1. Login → Dashboard
2. Click "Browse Jobs"
3. Click on a job
4. Click "Apply Now"
5. Check "My Applications"

---

## 🔧 Configuration

### Backend Environment Variables

Create `backend/.env`:
```bash
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/jobportal
SECRET_KEY=your-secret-key-change-in-production
FRONTEND_ORIGIN=http://localhost:5173
```

### Frontend Environment Variables

Create `frontend/.env`:
```bash
VITE_API_URL=http://127.0.0.1:8000
```

---

## 🐛 Common Issues & Solutions

### Issue: Backend not starting
**Solution:**
```bash
# Check if port 8000 is already in use
# Windows:
netstat -ano | findstr :8000
# Mac/Linux:
lsof -i :8000

# Kill the process if needed
# Windows:
taskkill /PID <PID> /F
# Mac/Linux:
kill -9 <PID>
```

### Issue: Frontend can't connect to backend
**Solution:**
1. Check backend is running on port 8000
2. Check `frontend/.env` has correct API URL
3. Check browser console for CORS errors

### Issue: Database errors
**Solution:**
```bash
# Drop and recreate database in MySQL
mysql -u root -p -e "DROP DATABASE IF EXISTS jobportal; CREATE DATABASE jobportal;"
# Restart backend - it will apply migrations
```

---

## 📦 Building for Production

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
npm run build
# Output will be in frontend/dist/
```

---

## 🚀 Deploying to AWS

See **AWS_DEPLOYMENT_GUIDE.md** for complete instructions.

**Quick Summary:**
1. **Backend** → EC2 instance (t3.micro)
2. **Frontend** → S3 + CloudFront
3. **Database** → Local MySQL (simple) or RDS MySQL (production)
4. **Cost** → ~$5-10/month (simple) or ~$70/month (production)

---

## 📚 API Documentation

Once backend is running, visit:
**http://127.0.0.1:8000/docs**

This provides interactive API documentation with:
- All available endpoints
- Request/response schemas
- Try-it-out functionality

---

## 🎨 Customization

### Change Colors
Edit `frontend/src/index.css`:
```css
:root {
  --primary-600: #2563eb;  /* Change to your brand color */
  --primary-700: #1d4ed8;
}
```

### Change Logo/Branding
Edit `frontend/src/pages/LoginPage.jsx` and `RegisterPage.jsx`:
```jsx
<span>TalentAI</span>  // Change to your brand name
```

### Add More Features
1. Backend: Add routes in `backend/main.py`
2. Frontend: Add pages in `frontend/src/pages/`
3. Update routing in `frontend/src/App.jsx`

---

## 📞 Support & Resources

- **API Docs**: http://127.0.0.1:8000/docs
- **React Router**: https://reactrouter.com/
- **FastAPI**: https://fastapi.tiangolo.com/
- **Tailwind CSS**: https://tailwindcss.com/

---

## 🎉 Next Steps

1. ✅ Test all features locally
2. ✅ Customize branding
3. ✅ Add sample jobs and test data
4. ✅ Deploy to AWS (follow AWS_DEPLOYMENT_GUIDE.md)
5. ✅ Setup custom domain
6. ✅ Enable HTTPS
7. ✅ Add email notifications
8. ✅ Setup monitoring

---

**Made with ❤️ for your success!**

Good luck with your project! 🚀
