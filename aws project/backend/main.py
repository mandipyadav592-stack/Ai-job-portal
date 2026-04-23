import os
import shutil
from datetime import datetime
from typing import List, Optional
from pathlib import Path

from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import text
from sqlalchemy import and_, or_, func, desc

try:
    from .database import SessionLocal, engine, Base, run_startup_migrations
    from . import models, schemas, ai, auth
except ImportError:
    from database import SessionLocal, engine, Base, run_startup_migrations
    import models, schemas, ai, auth

app = FastAPI(
    title="TalentAI - Smart Job Portal",
    version="2.0.0",
    description="AI-Powered Job Matching Platform"
)

# ─── CORS ────────────────────────────────────────────────────────────────────
# Base origins for local development
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:3000",
]

# In production, set FRONTEND_ORIGIN env var to your Amplify URL.
# Multiple origins can be separated by commas.
# Example: FRONTEND_ORIGIN=https://main.d1xxxxxxxxx.amplifyapp.com
frontend_origins_env = os.getenv("FRONTEND_ORIGIN", "")
for origin in frontend_origins_env.split(","):
    origin = origin.strip()
    if origin and origin not in allowed_origins:
        allowed_origins.append(origin)

# Regex covers ALL amplify subdomains AND any other HTTPS deployment
# This is the permanent fix — no AWS Amplify URL will ever be blocked by CORS
amplify_origin_regex = r"https://.*"

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=amplify_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Static files ─────────────────────────────────────────────────────────────
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

Base.metadata.create_all(bind=engine)
run_startup_migrations()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ─── Health Check (used by EB auto-scaling load balancer) ────────────────────
@app.get("/health")
def health_check():
    """AWS Elastic Beanstalk load balancer pings this to verify the instance is alive.
    Returns 200 OK when the app is running and DB is reachable."""
    try:
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        db.close()
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
    return {"status": "ok", "database": db_status}


# ─── Auth endpoints ───────────────────────────────────────────────────────────

@app.post("/auth/register", response_model=schemas.User)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = auth.hash_password(user.password)
    db_user = models.User(
        email=user.email,
        password=hashed_password,
        first_name=user.first_name,
        last_name=user.last_name,
        role=user.role,
        company=user.company,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


# ✅ FIX: Changed response_model from Token → TokenWithUser.
#    The old endpoint returned ONLY { access_token, token_type }.
#    The frontend had no way to know the user's role, name, or id after login,
#    so every role-check (user?.role === 'candidate') evaluated to false and
#    the wrong dashboard / analytics view was always shown.
@app.post("/auth/login", response_model=schemas.TokenWithUser)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_credentials.email).first()
    if not user or not auth.verify_password(user_credentials.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(data={"sub": user.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,          # ← full user object (id, email, role, first_name, last_name, company)
    }


@app.get("/auth/me", response_model=schemas.User)
def get_current_user_info(current_user: models.User = Depends(auth.get_current_user)):
    return current_user


@app.post("/auth/check-email")
def check_email(payload: schemas.CheckEmailRequest, db: Session = Depends(get_db)):
    """Verify that an account exists for the given email (used by forgot-password flow)."""
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account found with that email address."
        )
    return {"exists": True}


@app.post("/auth/reset-password")
def reset_password(payload: schemas.PasswordResetRequest, db: Session = Depends(get_db)):
    """Reset the password for a verified email address."""
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account found with that email address."
        )
    if len(payload.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must be at least 8 characters."
        )
    user.password = auth.hash_password(payload.new_password)
    db.commit()
    return {"message": "Password reset successfully."}



# ─── Profile endpoints ────────────────────────────────────────────────────────

@app.get("/profile", response_model=schemas.Profile)
def get_profile(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@app.post("/profile", response_model=schemas.Profile)
def create_profile(
    profile: schemas.ProfileCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    existing_profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    if existing_profile:
        raise HTTPException(status_code=400, detail="Profile already exists")

    db_profile = models.Profile(user_id=current_user.id, **profile.model_dump())
    db.add(db_profile)
    db.commit()
    db.refresh(db_profile)
    return db_profile

@app.put("/profile", response_model=schemas.Profile)
def update_profile(
    profile_update: schemas.ProfileUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    db_profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    if not db_profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    update_data = profile_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_profile, field, value)

    db.commit()
    db.refresh(db_profile)

    # Add notification
    notify = models.Notification(
        user_id=current_user.id,
        title="Profile Updated",
        message="Your profile has been successfully updated.",
        type="system"
    )
    db.add(notify)
    db.commit()

    return db_profile

@app.post("/profile/resume")
def upload_resume(
    file: UploadFile = File(...),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    file_path = UPLOAD_DIR / f"{current_user.id}_{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    if profile:
        profile.resume_url = f"/uploads/{file_path.name}"
        db.commit()

    return {"filename": file.filename, "url": f"/uploads/{file_path.name}"}

# ─── Job endpoints ────────────────────────────────────────────────────────────

@app.post("/jobs", response_model=schemas.Job)
def create_job(
    job: schemas.JobCreate,
    current_user: models.User = Depends(auth.get_current_recruiter),
    db: Session = Depends(get_db),
):
    db_job = models.Job(recruiter_id=current_user.id, **job.model_dump())
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job

@app.get("/jobs", response_model=List[schemas.Job])
def get_jobs(
    skip: int = 0,
    limit: int = 100,
    query: Optional[str] = None,
    location: Optional[str] = None,
    job_type: Optional[str] = None,
    salary_min: Optional[float] = None,
    experience_min: Optional[float] = None,
    db: Session = Depends(get_db),
):
    jobs_query = db.query(models.Job).filter(models.Job.is_active == True)

    if query:
        jobs_query = jobs_query.filter(
            or_(
                models.Job.title.ilike(f"%{query}%"),
                models.Job.description.ilike(f"%{query}%"),
                models.Job.company.ilike(f"%{query}%"),
            )
        )
    if location:
        jobs_query = jobs_query.filter(models.Job.location.ilike(f"%{location}%"))
    if job_type:
        jobs_query = jobs_query.filter(models.Job.job_type == job_type)
    if salary_min:
        jobs_query = jobs_query.filter(models.Job.salary_max >= salary_min)
    if experience_min is not None:
        jobs_query = jobs_query.filter(models.Job.experience_max >= experience_min)

    return jobs_query.order_by(desc(models.Job.created_at)).offset(skip).limit(limit).all()

@app.get("/jobs/{job_id}", response_model=schemas.JobWithRecruiter)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@app.put("/jobs/{job_id}", response_model=schemas.Job)
def update_job(
    job_id: int,
    job_update: schemas.JobUpdate,
    current_user: models.User = Depends(auth.get_current_recruiter),
    db: Session = Depends(get_db),
):
    db_job = db.query(models.Job).filter(
        and_(models.Job.id == job_id, models.Job.recruiter_id == current_user.id)
    ).first()
    if not db_job:
        raise HTTPException(status_code=404, detail="Job not found")

    update_data = job_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_job, field, value)

    db.commit()
    db.refresh(db_job)
    return db_job

@app.delete("/jobs/{job_id}")
def delete_job(
    job_id: int,
    current_user: models.User = Depends(auth.get_current_recruiter),
    db: Session = Depends(get_db),
):
    db_job = db.query(models.Job).filter(
        and_(models.Job.id == job_id, models.Job.recruiter_id == current_user.id)
    ).first()
    if not db_job:
        raise HTTPException(status_code=404, detail="Job not found")

    db_job.is_active = False
    db.commit()
    return {"message": "Job deactivated"}

# ─── Application endpoints ────────────────────────────────────────────────────

@app.post("/applications", response_model=schemas.Application)
def apply_to_job(
    application: schemas.ApplicationCreate,
    current_user: models.User = Depends(auth.get_current_candidate),
    db: Session = Depends(get_db),
):
    existing = db.query(models.Application).filter(
        and_(
            models.Application.candidate_id == current_user.id,
            models.Application.job_id == application.job_id,
        )
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this job")

    db_application = models.Application(
        candidate_id=current_user.id,
        job_id=application.job_id,
        notes=application.notes,
    )
    db.add(db_application)
    db.commit()
    db.refresh(db_application)

    job = db.query(models.Job).filter(models.Job.id == application.job_id).first()
    if job:
        # Notify candidate
        notify_candidate = models.Notification(
            user_id=current_user.id,
            title="Application Submitted",
            message=f"You successfully applied for {job.title} at {job.company}.",
            type="application_status"
        )
        # Notify recruiter
        notify_recruiter = models.Notification(
            user_id=job.recruiter_id,
            title="New Application",
            message=f"New application received for {job.title} at {job.company}.",
            type="application_status"
        )
        db.add(notify_candidate)
        db.add(notify_recruiter)
        db.commit()

    return db_application

@app.get("/applications/candidate", response_model=List[schemas.Application])
def get_candidate_applications(
    current_user: models.User = Depends(auth.get_current_candidate),
    db: Session = Depends(get_db),
):
    return db.query(models.Application).filter(
        models.Application.candidate_id == current_user.id
    ).all()

@app.get("/applications/recruiter", response_model=List[schemas.Application])
def get_recruiter_applications(
    current_user: models.User = Depends(auth.get_current_recruiter),
    db: Session = Depends(get_db),
):
    return db.query(models.Application).join(models.Job).filter(
        models.Job.recruiter_id == current_user.id
    ).all()

@app.put("/applications/{application_id}", response_model=schemas.Application)
def update_application_status(
    application_id: int,
    update: schemas.ApplicationUpdate,
    current_user: models.User = Depends(auth.get_current_recruiter),
    db: Session = Depends(get_db),
):
    application = db.query(models.Application).join(models.Job).filter(
        and_(
            models.Application.id == application_id,
            models.Job.recruiter_id == current_user.id,
        )
    ).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    update_data = update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(application, field, value)

    db.commit()
    db.refresh(application)

    job = db.query(models.Job).filter(models.Job.id == application.job_id).first()
    if job:
        status_readable = application.status.capitalize()
        # Notify candidate
        notify_candidate = models.Notification(
            user_id=application.candidate_id,
            title="Application Status Updated",
            message=f"Your application for {job.title} is now: {status_readable}.",
            type="application_status"
        )
        db.add(notify_candidate)
        db.commit()

    return application

# ─── Saved jobs endpoints ─────────────────────────────────────────────────────

@app.post("/saved-jobs", response_model=schemas.SavedJob)
def save_job(
    saved_job: schemas.SavedJobCreate,
    current_user: models.User = Depends(auth.get_current_candidate),
    db: Session = Depends(get_db),
):
    existing = db.query(models.SavedJob).filter(
        and_(
            models.SavedJob.user_id == current_user.id,
            models.SavedJob.job_id == saved_job.job_id,
        )
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Job already saved")

    db_saved = models.SavedJob(user_id=current_user.id, job_id=saved_job.job_id)
    db.add(db_saved)
    db.commit()
    db.refresh(db_saved)
    return db_saved

@app.get("/saved-jobs", response_model=List[schemas.SavedJob])
def get_saved_jobs(
    current_user: models.User = Depends(auth.get_current_candidate),
    db: Session = Depends(get_db),
):
    return db.query(models.SavedJob).filter(
        models.SavedJob.user_id == current_user.id
    ).all()

@app.delete("/saved-jobs/{job_id}")
def unsave_job(
    job_id: int,
    current_user: models.User = Depends(auth.get_current_candidate),
    db: Session = Depends(get_db),
):
    saved_job = db.query(models.SavedJob).filter(
        and_(
            models.SavedJob.user_id == current_user.id,
            models.SavedJob.job_id == job_id,
        )
    ).first()
    if not saved_job:
        raise HTTPException(status_code=404, detail="Saved job not found")

    db.delete(saved_job)
    db.commit()
    return {"message": "Job unsaved"}

# ─── Message endpoints ────────────────────────────────────────────────────────

@app.post("/messages", response_model=schemas.Message)
def send_message(
    message: schemas.MessageCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    db_message = models.Message(
        sender_id=current_user.id,
        receiver_id=message.receiver_id,
        content=message.content,
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    return db_message

@app.get("/messages", response_model=List[schemas.Message])
def get_messages(
    other_user_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(models.Message).filter(
        or_(
            and_(
                models.Message.sender_id == current_user.id,
                models.Message.receiver_id == other_user_id,
            ),
            and_(
                models.Message.sender_id == other_user_id,
                models.Message.receiver_id == current_user.id,
            ),
        )
    ).order_by(models.Message.sent_at).all()

# ─── AI endpoints ─────────────────────────────────────────────────────────────

@app.post("/analyze")
def analyze_resume(payload: schemas.ResumeAnalyzeRequest):
    return {"skills": ai.extract_skills(payload.content)}

@app.post("/resume-health")
def resume_health(payload: schemas.ResumeHealthRequest):
    return ai.analyze_resume_health(
        payload.content,
        target_role=payload.target_role,
        job_description=payload.job_description,
    )

@app.post("/skill-gap")
def skill_gap(payload: schemas.SkillGapRequest):
    return ai.analyze_skill_gap(
        payload.resume_text,
        payload.job_description,
        target_role=payload.target_role,
    )

@app.post("/mentor")
def mentor(payload: schemas.MentorChatRequest):
    return ai.mentor_reply(
        payload.message,
        resume_text=payload.resume_text,
        target_role=payload.target_role,
    )

@app.post("/optimize-resume")
def optimize_resume(payload: schemas.OptimizeResumeRequest):
    return ai.optimize_resume(payload.content, target_role=payload.target_role)

@app.post("/rank-candidates")
def rank_candidates(payload: schemas.RecruiterRankRequest):
    return {"ranked_candidates": ai.rank_candidates(payload.job_description, payload.candidates)}

@app.post("/search-jobs")
def search_jobs(payload: schemas.JobSearchRequest):
    return {"jobs": ai.search_jobs(payload.query)}

@app.post("/job-match")
def job_match(payload: schemas.JobDescriptionMatchRequest):
    return ai.calculate_job_match(payload.resume_text, payload.job_description)

@app.post("/job-recommendations")
def get_job_recommendations(
    request: schemas.JobRecommendationRequest,
    current_user: models.User = Depends(auth.get_current_candidate),
    db: Session = Depends(get_db),
):
    profile = db.query(models.Profile).filter(models.Profile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    jobs = db.query(models.Job).filter(models.Job.is_active == True).limit(request.limit * 3).all()

    recommendations = []
    for job in jobs:
        match_score = ai.calculate_job_match_score(profile, job)
        reasons = ai.get_match_reasons(profile, job)
        recommendations.append({"job": job, "match_score": match_score, "reasons": reasons})

    recommendations.sort(key=lambda x: x["match_score"], reverse=True)
    return {"recommendations": recommendations[: request.limit]}


# ─── Analytics endpoints ──────────────────────────────────────────────────────

@app.get("/analytics/candidate")
def get_candidate_analytics(
    current_user: models.User = Depends(auth.get_current_candidate),
    db: Session = Depends(get_db),
):
    applications = db.query(models.Application).filter(
        models.Application.candidate_id == current_user.id
    ).all()
    
    return {
        "total_applications": len(applications),
        "shortlisted": len([a for a in applications if a.status == "shortlisted"]),
        "rejected": len([a for a in applications if a.status == "rejected"]),
        "pending": len([a for a in applications if a.status == "applied"]),
        "profile_views": 128,
        "saved_jobs": db.query(models.SavedJob).filter(models.SavedJob.user_id == current_user.id).count()
    }

@app.get("/analytics/recruiter")
def get_recruiter_analytics(
    current_user: models.User = Depends(auth.get_current_recruiter),
    db: Session = Depends(get_db),
):
    jobs = db.query(models.Job).filter(models.Job.recruiter_id == current_user.id).all()
    job_ids = [j.id for j in jobs]
    
    applications = db.query(models.Application).filter(
        models.Application.job_id.in_(job_ids)
    ).all() if job_ids else []
    
    return {
        "total_jobs": len(jobs),
        "active_jobs": len([j for j in jobs if j.is_active]),
        "total_applications": len(applications),
        "shortlisted": len([a for a in applications if a.status == "shortlisted"]),
        "hired": len([a for a in applications if a.status == "hired"])
    }

# ─── Notification endpoints ───────────────────────────────────────────────────

@app.get("/notifications", response_model=List[schemas.Notification])
def get_notifications(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(models.Notification).filter(
        models.Notification.user_id == current_user.id
    ).order_by(desc(models.Notification.created_at)).all()

@app.post("/notifications", response_model=schemas.Notification)
def create_notification(
    notification: schemas.NotificationBase,
    user_id: int = Query(..., description="ID of the user to receive the notification"),
    db: Session = Depends(get_db),
):
    db_notification = models.Notification(
        user_id=user_id,
        title=notification.title,
        message=notification.message,
        type=notification.type,
    )
    db.add(db_notification)
    db.commit()
    db.refresh(db_notification)
    return db_notification

@app.put("/notifications/read")
def mark_all_notifications_read(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    db.query(models.Notification).filter(
        and_(
            models.Notification.user_id == current_user.id,
            models.Notification.is_read == False
        )
    ).update({"is_read": True})
    db.commit()
    return {"message": "All notifications marked as read"}

@app.put("/notifications/{notification_id}/read", response_model=schemas.Notification)
def mark_notification_read(
    notification_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    notification = db.query(models.Notification).filter(
        and_(
            models.Notification.id == notification_id,
            models.Notification.user_id == current_user.id
        )
    ).first()
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    notification.is_read = True
    db.commit()
    db.refresh(notification)
    return notification

# ─── Health check ─────────────────────────────────────────────────────────────

@app.get("/health")
def health_check_simple():
    # Simple alias kept for backward compatibility
    return {"status": "healthy", "service": "TalentAI API"}

@app.get("/api/seed")
def seed_database():
    import subprocess
    import os
    try:
        # Run seed.py that I created earlier
        # Ensure we run it from the correct working directory
        result = subprocess.run(
            ["python", "seed.py"],
            cwd=os.path.dirname(os.path.abspath(__file__)),
            capture_output=True,
            text=True
        )
        if result.returncode == 0:
            return {"status": "success", "message": "Database seeded with profiles!", "logs": result.stdout}
        else:
            return {"status": "error", "message": "Seeding failed", "logs": result.stderr}
    except Exception as e:
        return {"status": "error", "message": str(e)}
