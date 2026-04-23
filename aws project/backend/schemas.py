from typing import List, Optional, Dict, Any
from pydantic import BaseModel, EmailStr
from datetime import datetime

# ─── User schemas ────────────────────────────────────────────────────────────

class UserBase(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str
    role: str  # 'candidate' or 'recruiter'

class UserCreate(UserBase):
    password: str
    company: Optional[str] = None

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    company: Optional[str] = None

class User(UserBase):
    id: int
    company: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# ✅ FIX: Login now returns token + full user so the frontend can store role,
#         first_name, last_name etc. Without this the frontend had no way to
#         know the user's role after login.
class TokenWithUser(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

class TokenData(BaseModel):
    email: Optional[str] = None

class CheckEmailRequest(BaseModel):
    email: EmailStr

class PasswordResetRequest(BaseModel):
    email: EmailStr
    new_password: str

# ─── Profile schemas ─────────────────────────────────────────────────────────

class Education(BaseModel):
    degree: str = ""
    institution: str = ""
    year: Optional[Any] = None
    grade: Optional[str] = None

class ProfileBase(BaseModel):
    skills: List[str] = []
    experience_years: float = 0
    education: List[Education] = []
    location: str = ""
    phone: str = ""
    linkedin: Optional[str] = None
    github: Optional[str] = None
    summary: Optional[str] = None

class ProfileCreate(ProfileBase):
    pass

class ProfileUpdate(ProfileBase):
    skills: Optional[List[str]] = None
    experience_years: Optional[float] = None
    education: Optional[List[Education]] = None
    location: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    summary: Optional[str] = None

class Profile(ProfileBase):
    id: int
    user_id: int
    resume_url: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# ─── Job schemas ─────────────────────────────────────────────────────────────

class JobBase(BaseModel):
    title: str
    description: str
    requirements: str = ""
    skills: List[str] = []
    location: str
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    experience_min: float = 0
    experience_max: Optional[float] = None
    job_type: str = "full-time"
    company: str

class JobCreate(JobBase):
    pass

class JobUpdate(JobBase):
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    skills: Optional[List[str]] = None
    location: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    experience_min: Optional[float] = None
    experience_max: Optional[float] = None
    job_type: Optional[str] = None
    company: Optional[str] = None
    is_active: Optional[bool] = None

class Job(JobBase):
    id: int
    recruiter_id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class JobWithRecruiter(Job):
    recruiter: User

# ─── Application schemas ─────────────────────────────────────────────────────

class ApplicationBase(BaseModel):
    job_id: int
    notes: Optional[str] = None

class ApplicationCreate(ApplicationBase):
    pass

class ApplicationUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None
    match_score: Optional[float] = None

class ApplicationCandidate(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    role: str
    company: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    profile: Optional['Profile'] = None

    class Config:
        from_attributes = True

class Application(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    status: str
    applied_at: datetime
    notes: Optional[str] = None
    match_score: Optional[float] = None
    candidate: Optional[ApplicationCandidate] = None
    job: Optional[Job] = None
    candidate_profile: Optional['Profile'] = None

    class Config:
        from_attributes = True

# ─── Message schemas ─────────────────────────────────────────────────────────

class MessageBase(BaseModel):
    receiver_id: int
    content: str

class MessageCreate(MessageBase):
    pass

class Message(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    content: str
    sent_at: datetime
    is_read: bool
    sender: User
    receiver: User

    class Config:
        from_attributes = True

# ─── Notification schemas ─────────────────────────────────────────────────────

class NotificationBase(BaseModel):
    title: str
    message: str
    type: str

class Notification(NotificationBase):
    id: int
    user_id: int
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

# ─── Saved Job schemas ────────────────────────────────────────────────────────

class SavedJobBase(BaseModel):
    job_id: int

class SavedJobCreate(SavedJobBase):
    pass

class SavedJob(BaseModel):
    id: int
    user_id: int
    job_id: int
    saved_at: datetime
    job: Job

    class Config:
        from_attributes = True

# ─── Search / filter schemas ──────────────────────────────────────────────────

class JobSearchFilters(BaseModel):
    query: Optional[str] = None
    location: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    experience_min: Optional[float] = None
    experience_max: Optional[float] = None
    skills: Optional[List[str]] = None
    job_type: Optional[str] = None

class CandidateSearchFilters(BaseModel):
    query: Optional[str] = None
    skills: Optional[List[str]] = None
    experience_min: Optional[float] = None
    experience_max: Optional[float] = None
    location: Optional[str] = None

# ─── Analytics schemas ────────────────────────────────────────────────────────

class CandidateAnalytics(BaseModel):
    profile_views: int
    applications_sent: int
    interviews_scheduled: int
    match_score_avg: float

class RecruiterAnalytics(BaseModel):
    jobs_posted: int
    total_applications: int
    shortlisted_candidates: int
    hired_candidates: int

# ─── AI schemas ───────────────────────────────────────────────────────────────

class ResumeAnalyzeRequest(BaseModel):
    content: str

class ResumeMatchRequest(BaseModel):
    resume_text: str
    job_id: int

class ResumeHealthRequest(BaseModel):
    content: str
    target_role: Optional[str] = None
    job_description: Optional[str] = None

class SkillGapRequest(BaseModel):
    resume_text: str
    job_description: str
    target_role: Optional[str] = None

class MentorChatRequest(BaseModel):
    message: str
    resume_text: Optional[str] = None
    target_role: Optional[str] = None

class OptimizeResumeRequest(BaseModel):
    content: str
    target_role: Optional[str] = None

class CandidateProfile(BaseModel):
    name: str
    resume_text: str
    experience_years: float = 0

class RecruiterRankRequest(BaseModel):
    job_description: str
    candidates: List[CandidateProfile]

class JobSearchRequest(BaseModel):
    query: str

class JobDescriptionMatchRequest(BaseModel):
    resume_text: str
    job_description: str

class JobRecommendationRequest(BaseModel):
    user_id: Optional[int] = None
    limit: int = 10

class JobRecommendation(BaseModel):
    job: Job
    match_score: float
    reasons: List[str]

class ResumeHealthScore(BaseModel):
    score: float
    max_score: float = 100
    feedback: List[str]
    suggestions: List[str]

class SkillGapAnalysis(BaseModel):
    missing_skills: List[str]
    recommended_courses: List[Dict[str, Any]]
    timeline_months: int

class InterviewScheduleRequest(BaseModel):
    application_id: int
    proposed_date: datetime
    message: str

class InterviewSchedule(BaseModel):
    id: int
    application_id: int
    scheduled_date: datetime
    status: str
    notes: Optional[str] = None