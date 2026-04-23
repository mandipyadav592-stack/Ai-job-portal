import random
from datetime import datetime, timedelta
from database import SessionLocal, Base, engine
import models
import auth

print("Initializing database generation...")

# Connect to DB
db = SessionLocal()

# List of sample data points
first_names = ["John", "Jane", "Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah", "Ian", "Julia", "Kevin", "Laura", "Michael", "Nina", "Oliver", "Paula", "Quinn", "Rachel", "Samuel", "Tina", "Ulysses", "Victoria", "William", "Xena", "Yusuf", "Zara", "Aiden", "Bella", "Caleb", "Daisy", "Elijah", "Faith", "Gabriel", "Hope", "Isaac", "Joy", "Jacob", "Kara", "Liam", "Luna", "Mason", "Mia", "Noah", "Nora"]
last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall"]
companies = ["TechCorp", "Innova", "CloudNet", "DataFlow", "CyberShield", "QuantumDev", "AI Solutions", "GlobalTech", "FinTech Group", "HealthPlus", "EduTech", "GreenEnergy", "Nexus Systems", "Apex Software", "Vertex Dynamics"]
job_titles = ["Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer", "Data Scientist", "Machine Learning Engineer", "DevOps Engineer", "Cloud Architect", "Product Manager", "UX Designer", "UI Designer", "System Analyst", "Database Administrator", "QA Engineer", "Security Analyst"]
skills_pool = ["Python", "JavaScript", "React", "Node.js", "SQL", "AWS", "Docker", "Kubernetes", "HTML", "CSS", "TypeScript", "Java", "C++", "Go", "Rust", "TensorFlow", "PyTorch", "Git", "Linux", "MongoDB", "PostgreSQL", "Redis", "GraphQL", "REST API", "Agile"]
locations = ["New York, NY", "San Francisco, CA", "Seattle, WA", "Austin, TX", "London, UK", "Berlin, Germany", "Toronto, Canada", "Remote", "Boston, MA", "Chicago, IL"]

def random_date(start_days_ago=60):
    now = datetime.utcnow()
    delta = timedelta(days=random.randint(0, start_days_ago), hours=random.randint(0, 23), minutes=random.randint(0, 59))
    return now - delta

def generate_skills():
    return random.sample(skills_pool, k=random.randint(3, 8))

# 1. Create Users
print("Generating Users...")
password_hash = auth.hash_password("password123")

users = []
# Create 20 Recruiters
for i in range(20):
    user = models.User(
        email=f"recruiter{i+1}@example.com",
        password=password_hash,
        role="recruiter",
        first_name=random.choice(first_names),
        last_name=random.choice(last_names),
        company=random.choice(companies),
        created_at=random_date()
    )
    users.append(user)

# Create 80 Candidates
for i in range(80):
    user = models.User(
        email=f"candidate{i+1}@example.com",
        password=password_hash,
        role="candidate",
        first_name=random.choice(first_names),
        last_name=random.choice(last_names),
        created_at=random_date()
    )
    users.append(user)

for u in users:
    db.add(u)
db.commit()

# Retrieve users with IDs
all_users = db.query(models.User).all()
recruiters = [u for u in all_users if u.role == "recruiter"]
candidates = [u for u in all_users if u.role == "candidate"]

# 2. Create Profiles for candidates
print("Generating Profiles...")
profiles = []
for c in candidates:
    profile = models.Profile(
        user_id=c.id,
        skills=generate_skills(),
        experience_years=round(random.uniform(0.5, 15.0), 1),
        education=[{"degree": "BS Computer Science", "institution": "State University", "year": "2020"}],
        location=random.choice(locations),
        phone=f"+1-555-01{random.randint(10,99)}",
        linkedin=f"https://linkedin.com/in/{c.first_name.lower()}{c.last_name.lower()}",
        github=f"https://github.com/{c.first_name.lower()}{c.last_name.lower()}",
        summary=f"Enthusiastic professional with a passion for building robust software applications. Experienced in various modern technologies.",
        created_at=random_date()
    )
    profiles.append(profile)

for p in profiles:
    db.add(p)
db.commit()

# 3. Create Jobs
print("Generating Jobs...")
jobs = []
for i in range(60):
    rec = random.choice(recruiters)
    salary_base = random.randint(50, 150) * 1000
    job = models.Job(
        recruiter_id=rec.id,
        title=random.choice(job_titles),
        description=f"We are looking for a passionate and skilled professional to join our team at {rec.company}. You will be working on exciting projects with a modern tech stack.",
        requirements="Bachelor's degree in CS or related field. Strong problem-solving skills. Ability to work in a fast-paced environment.",
        skills=generate_skills(),
        location=random.choice(locations),
        salary_min=salary_base,
        salary_max=salary_base + random.randint(10, 40) * 1000,
        experience_min=random.randint(0, 5),
        experience_max=random.randint(6, 12),
        job_type=random.choice(["full-time", "full-time", "contract", "part-time"]),
        company=rec.company,
        is_active=random.choice([True, True, True, False]),
        created_at=random_date()
    )
    jobs.append(job)

for j in jobs:
    db.add(j)
db.commit()

all_jobs = db.query(models.Job).all()

# 4. Create Applications
print("Generating Applications...")
applications = []
for i in range(150):
    cand = random.choice(candidates)
    job = random.choice(all_jobs)
    
    # ensure no duplicate applications
    exists = any(a.candidate_id == cand.id and a.job_id == job.id for a in applications)
    if exists:
        continue

    status = random.choice(["applied", "applied", "shortlisted", "rejected", "hired"])
    app = models.Application(
        candidate_id=cand.id,
        job_id=job.id,
        status=status,
        applied_at=random_date(),
        match_score=round(random.uniform(50, 99), 1)
    )
    applications.append(app)

for a in applications:
    db.add(a)
db.commit()

# 5. Create Notifications (some read, some unread)
print("Generating Notifications...")
notifications = []
# Give each user some notifications
for user in all_users:
    # 1-5 notifications per user
    for _ in range(random.randint(1, 4)):
        is_read = random.choice([True, False, False])
        notif = models.Notification(
            user_id=user.id,
            title=random.choice(["Profile Viewed", "Job Match Found", "Application Update", "New message"]),
            message="You have a new update regarding your activity on the platform. Please check your dashboard for more details.",
            type=random.choice(["system", "application_status", "message", "job_alert"]),
            is_read=is_read,
            created_at=random_date(10)
        )
        notifications.append(notif)

for n in notifications:
    db.add(n)
db.commit()

print(f"Successfully inserted fake data!")
print(f"- {len(users)} Users (20 Recruiters, 80 Candidates)")
print(f"- {len(profiles)} Profiles")
print(f"- {len(jobs)} Jobs")
print(f"- {len(applications)} Applications")
print(f"- {len(notifications)} Notifications")
print("\nAll users have the password 'password123'.")
print("Try logging in as 'candidate1@example.com' or 'recruiter1@example.com' with 'password123'.")

db.close()
