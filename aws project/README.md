# TalentAI – AWS Deployment Guide (MySQL + Auto Scaling)

## Architecture Overview

```
Users
  │
  ▼
AWS Amplify (Frontend - React/Vite)
  │  VITE_API_URL
  ▼
Application Load Balancer  ◄─── Auto Scaling Group (1–4 EC2 instances)
  │                                  Elastic Beanstalk (FastAPI)
  ▼
AWS RDS MySQL 8.0  (Multi-AZ, managed database)
```

Auto Scaling adds EC2 instances when CPU > 70% and removes them when CPU < 30%.

---

## Step 1 — Create AWS RDS MySQL Database

1. Go to **AWS RDS Console** → Create database
2. Settings:
   - Engine: **MySQL 8.0**
   - Template: **Free tier** (dev) or **Production** (live)
   - DB instance identifier: `talentai-db`
   - Master username: `admin`
   - Master password: choose a strong password
   - Instance: `db.t3.micro` (free tier) or `db.t3.small` (production)
   - Multi-AZ: **Yes** (recommended for production — automatic failover)
   - Public access: **No** (backend connects from within VPC)
   - Initial database name: `talentai`

3. After creation, note the **Endpoint** (looks like `talentai-db.xxxxxxxx.ap-south-1.rds.amazonaws.com`)

4. Your `DATABASE_URL` will be:
   ```
   mysql+pymysql://admin:YOUR_PASSWORD@talentai-db.xxxxxxxx.ap-south-1.rds.amazonaws.com:3306/talentai
   ```

---

## Step 2 — Deploy Backend to Elastic Beanstalk (with Auto Scaling)

1. Zip **only the contents** of the `backend/` folder:
   ```bash
   cd backend
   zip -r ../backend_deploy.zip . \
     --exclude "env/*" --exclude "venv/*" \
     --exclude "__pycache__/*" --exclude "*.pyc" \
     --exclude "*.db" --exclude "*.log"
   ```

2. Go to **AWS Elastic Beanstalk** → Create Application
   - Application name: `talentai`
   - Platform: **Python 3.11**
   - Upload `backend_deploy.zip`
   - Environment type: **Load balanced** ← important for auto scaling

3. Set **Environment Properties** in EB Console → Configuration → Software:
   ```
   DATABASE_URL   = mysql+pymysql://admin:PASSWORD@your-rds-endpoint:3306/talentai
   SECRET_KEY     = <paste a long random string here>
   FRONTEND_ORIGIN = https://your-amplify-url.amplifyapp.com
   ```

4. The `.ebextensions/` folder in the zip automatically configures:
   - **Auto Scaling**: 1–4 instances, scales up at 70% CPU, down at 30%
   - **Load Balancer**: ALB with cross-zone load balancing
   - **Health checks**: pings `/health` endpoint every 15 seconds

5. Note your EB URL: `https://talentai-env.eba-xxxx.ap-south-1.elasticbeanstalk.com`

---

## Step 3 — Deploy Frontend to AWS Amplify

1. Push code to GitHub (`.gitignore` excludes `node_modules/`, `dist/`, `.venv/`)

2. Go to **AWS Amplify Console** → New App → Host Web App → connect your repo

3. Add **Environment Variable** in Amplify Console → App settings → Environment variables:
   ```
   VITE_API_URL = https://your-elasticbeanstalk-url.elasticbeanstalk.com
   ```

4. Deploy. Note your Amplify URL: `https://main.dXXXXXXX.amplifyapp.com`

5. Go back to **Elastic Beanstalk** → update `FRONTEND_ORIGIN` to your Amplify URL

---

## Step 4 — Set Up RDS Security Group

Allow your EB instances to reach RDS:

1. Go to **RDS → Your DB → Security Groups**
2. Add inbound rule:
   - Type: **MySQL/Aurora** (port 3306)
   - Source: **Security group of your Elastic Beanstalk environment**

---

## Auto Scaling Details

Configured in `.ebextensions/01_autoscaling.config`:

| Setting | Value |
|---|---|
| Min instances | 1 |
| Max instances | 4 |
| Scale UP trigger | CPU > 70% for 3 minutes |
| Scale DOWN trigger | CPU < 30% for 3 minutes |
| Instance type | t3.small |
| Availability Zones | 2 (high availability) |
| Health check | GET /health every 15s |

---

## Local Development

### Backend (SQLite for local dev)
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
# No DATABASE_URL set = uses SQLite automatically
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
# frontend/.env already has: VITE_API_URL=http://127.0.0.1:8000
npm run dev
```

Open http://localhost:5173

---

## Fixes Applied

| # | Problem | Fix |
|---|---------|-----|
| 1 | `axios.defaults.baseURL = "/api"` — Vite proxy not available in production | Now uses `import.meta.env.VITE_API_URL` |
| 2 | `.venv/` and `backend/env/` committed to repo | Added to `.gitignore` |
| 3 | SQLite — resets on every deploy | Switched to MySQL via `DATABASE_URL` env var |
| 4 | No connection pooling — would break under load | Added SQLAlchemy `QueuePool` (pool_size=5, max_overflow=10) |
| 5 | CORS only allowed localhost | `FRONTEND_ORIGIN` env var (comma-separated) |
| 6 | Single instance — no scaling | `.ebextensions/` adds ALB + Auto Scaling Group |
| 7 | No health check endpoint | `/health` endpoint checks DB connectivity |
