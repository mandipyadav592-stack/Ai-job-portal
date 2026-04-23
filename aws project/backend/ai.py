import re

SKILLS_DB = [
    "python",
    "sql",
    "excel",
    "statistics",
    "power bi",
    "tableau",
    "pandas",
    "machine learning",
    "data analysis",
    "data visualization",
    "java",
    "javascript",
    "react",
    "tailwind",
    "html",
    "css",
    "api",
    "fastapi",
    "node",
    "aws",
    "ec2",
    "s3",
    "lambda",
    "linux",
    "git",
    "typing",
    "ms office",
    "communication",
    "customer support",
]

ROLE_SKILLS = {
    "data analyst": ["python", "sql", "excel", "statistics", "power bi", "tableau", "pandas", "data visualization"],
    "frontend developer": ["html", "css", "javascript", "react", "tailwind", "api", "git"],
    "cloud engineer": ["aws", "ec2", "s3", "lambda", "linux", "python", "git"],
    "data entry": ["typing", "excel", "ms office", "communication"],
    "support executive": ["communication", "customer support", "excel", "typing"],
}

ACTION_KEYWORDS = [
    "built",
    "created",
    "improved",
    "managed",
    "analyzed",
    "automated",
    "delivered",
    "optimized",
    "deployed",
    "designed",
]

WEAK_KEYWORDS = ["hardworking", "responsible", "good", "basic", "familiar", "team player"]

JOB_POSTINGS = [
    {
        "title": "Data Analyst",
        "company": "InsightWorks",
        "location": "Mumbai",
        "skills": ["python", "sql", "excel", "power bi"],
        "type": "Full time",
    },
    {
        "title": "React Frontend Developer",
        "company": "WebCraft Labs",
        "location": "Bengaluru",
        "skills": ["react", "javascript", "tailwind", "api"],
        "type": "Full time",
    },
    {
        "title": "Data Entry Operator",
        "company": "RuralConnect Services",
        "location": "Mumbai",
        "skills": ["typing", "excel", "ms office"],
        "type": "Entry level",
    },
    {
        "title": "AWS Cloud Intern",
        "company": "CloudStart India",
        "location": "Remote",
        "skills": ["aws", "ec2", "s3", "linux"],
        "type": "Internship",
    },
    {
        "title": "Customer Support Executive",
        "company": "CareDesk",
        "location": "Pune",
        "skills": ["communication", "customer support", "typing"],
        "type": "Full time",
    },
]

def extract_skills(text):
    text = (text or "").lower()
    found = []

    for skill in SKILLS_DB:
        pattern = r"\b" + re.escape(skill) + r"\b"
        if re.search(pattern, text):
            found.append(skill)

    return found

def extract_years(text):
    text = text or ""
    matches = re.findall(r"(\d+(?:\.\d+)?)\+?\s*(?:years|year|yrs|yr)", text.lower())
    if not matches:
        return 0
    return max(float(match) for match in matches)

def get_role_skills(target_role=None, job_description=None):
    role_text = (target_role or "").lower()

    for role, skills in ROLE_SKILLS.items():
        if role in role_text:
            return skills

    jd_skills = extract_skills(job_description or "")
    if jd_skills:
        return jd_skills

    return ROLE_SKILLS["data analyst"]

def match_score(resume_skills, job_skills):
    if isinstance(job_skills, str):
        job_skills = job_skills.split(",")

    job_skills = [skill.strip().lower() for skill in (job_skills or []) if skill.strip()]
    resume_skills = [skill.strip().lower() for skill in (resume_skills or [])]

    if not job_skills:
        return 0

    common = set(resume_skills).intersection(set(job_skills))
    return int((len(common) / len(job_skills)) * 100)

def ats_checklist(text):
    text = text or ""
    lower_text = text.lower()
    checks = [
        {"name": "Email present", "passed": bool(re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text))},
        {"name": "Phone present", "passed": bool(re.search(r"\b\d{10}\b", text))},
        {"name": "Skills section", "passed": "skills" in lower_text},
        {"name": "Experience section", "passed": "experience" in lower_text or "project" in lower_text},
        {"name": "Education section", "passed": "education" in lower_text or "degree" in lower_text},
        {"name": "Bullet points", "passed": any(line.strip().startswith(("-", "*")) for line in text.splitlines())},
    ]
    passed = sum(1 for check in checks if check["passed"])
    score = int((passed / len(checks)) * 100)
    return score, checks

def analyze_resume_health(content, target_role=None, job_description=None):
    found_skills = extract_skills(content)
    required_skills = get_role_skills(target_role, job_description)
    missing_skills = [skill for skill in required_skills if skill not in found_skills]
    skill_score = match_score(found_skills, required_skills)

    lower_content = (content or "").lower()
    strong_keywords = [word for word in ACTION_KEYWORDS if word in lower_content]
    weak_keywords = [word for word in WEAK_KEYWORDS if word in lower_content]
    metric_count = len(re.findall(r"\b\d+%|\b\d+\+", content or ""))
    keyword_score = min(100, len(strong_keywords) * 12 + metric_count * 12)

    ats_score, ats_checks = ats_checklist(content)
    length_score = min(100, int(len((content or "").split()) / 2))
    score = int((skill_score * 0.4) + (keyword_score * 0.2) + (ats_score * 0.3) + (length_score * 0.1))

    suggestions = []
    if missing_skills:
        suggestions.append(f"Your resume lacks {', '.join(missing_skills[:4])} keywords for this role.")
    if weak_keywords:
        suggestions.append(f"Replace weak words like {', '.join(weak_keywords[:3])} with measurable action lines.")
    if metric_count == 0:
        suggestions.append("Add numbers such as accuracy, time saved, users served, or project size.")
    if ats_score < 80:
        failed = [check["name"] for check in ats_checks if not check["passed"]]
        suggestions.append(f"Improve ATS compatibility: add {', '.join(failed[:3]).lower()}.")
    if not suggestions:
        suggestions.append("Resume is healthy. Add one role-specific project to make it stronger.")

    return {
        "score": max(0, min(score, 100)),
        "skills_found": found_skills,
        "missing_skills": missing_skills,
        "weak_keywords": weak_keywords,
        "ats_score": ats_score,
        "ats_checks": ats_checks,
        "suggestions": suggestions,
    }

def analyze_skill_gap(resume_text, job_description, target_role=None):
    resume_skills = extract_skills(resume_text)
    job_skills = get_role_skills(target_role, job_description)
    matched = [skill for skill in job_skills if skill in resume_skills]
    missing = [skill for skill in job_skills if skill not in resume_skills]
    score = match_score(resume_skills, job_skills)
    roadmap = build_roadmap(missing)

    return {
        "match_score": score,
        "matched_skills": matched,
        "missing_skills": missing,
        "roadmap": roadmap,
    }

def build_roadmap(missing_skills):
    if not missing_skills:
        return ["Day 1: Polish your best project and apply to matching jobs."]

    roadmap = []
    for index in range(7):
        skill = missing_skills[index % len(missing_skills)]
        if index in (0, 1):
            task = f"Learn basics of {skill} and write notes from one short tutorial."
        elif index in (2, 3):
            task = f"Build a mini task using {skill} and add it to your resume."
        elif index in (4, 5):
            task = f"Practice interview questions for {skill} with examples."
        else:
            task = "Update resume keywords and apply to 5 matching jobs."
        roadmap.append(f"Day {index + 1}: {task}")

    return roadmap

def mentor_reply(message, resume_text=None, target_role=None):
    message_text = (message or "").lower()
    skills = extract_skills(resume_text or message)
    role_skills = get_role_skills(target_role, message)
    missing = [skill for skill in role_skills if skill not in skills]

    if "which job" in message_text or "suits me" in message_text:
        suggested_role = best_role_for_skills(skills)
        return {
            "reply": f"Based on your skills, start with {suggested_role}. Strengthen {', '.join(missing[:3]) or 'one portfolio project'} next.",
            "next_steps": ["Pick one target role", "Add role keywords", "Apply to 5 jobs with a tailored resume"],
        }

    if "improve" in message_text or "resume" in message_text:
        return {
            "reply": "Improve your resume by adding measurable results, role keywords, and one project that proves your skill.",
            "next_steps": ["Add 3 action bullets", "Add missing skills", "Run the health score again"],
        }

    return {
        "reply": f"Focus on {', '.join(missing[:3]) or 'your strongest project'} and keep the resume simple for ATS scanning.",
        "next_steps": ["Compare with a job description", "Follow the 7 day roadmap", "Apply with a tailored resume"],
    }

def best_role_for_skills(skills):
    if not skills:
        return "Data Entry Operator"

    best_role = "Data Analyst"
    best_score = -1
    for role, role_skills in ROLE_SKILLS.items():
        score = len(set(skills).intersection(role_skills))
        if score > best_score:
            best_role = role.title()
            best_score = score
    return best_role

def optimize_resume(content, target_role=None):
    required_skills = get_role_skills(target_role, content)
    lines = [line.strip(" -*") for line in (content or "").splitlines() if line.strip()]
    if not lines:
        lines = ["Completed projects and learned job-ready skills"]

    optimized = []
    for index, line in enumerate(lines[:8]):
        action = ACTION_KEYWORDS[index % len(ACTION_KEYWORDS)].title()
        action_pattern = r"^(" + "|".join(ACTION_KEYWORDS) + r")\s+"
        clean_line = re.sub(action_pattern, "", line.rstrip("."), flags=re.IGNORECASE)
        optimized.append(f"- {action} {clean_line} with focus on {required_skills[index % len(required_skills)]}.")

    return {
        "optimized_resume": "\n".join(optimized),
        "improvements": [
            "Changed weak lines into action-first bullet points.",
            "Added role keywords for better ATS matching.",
            "Kept wording short for low-bandwidth mobile reading.",
        ],
    }

def rank_candidates(job_description, candidates):
    job_skills = extract_skills(job_description)
    if not job_skills:
        job_skills = get_role_skills(job_description=job_description)

    ranked = []
    for candidate in candidates:
        resume_skills = extract_skills(candidate.resume_text)
        skill_match = match_score(resume_skills, job_skills)
        detected_years = max(float(candidate.experience_years or 0), extract_years(candidate.resume_text))
        experience_relevance = min(100, int((detected_years / 3) * 100)) if detected_years else 25
        overall = int((skill_match * 0.75) + (experience_relevance * 0.25))
        ranked.append(
            {
                "name": candidate.name,
                "skill_match": skill_match,
                "experience_relevance": experience_relevance,
                "overall_score": overall,
                "matched_skills": [skill for skill in job_skills if skill in resume_skills],
                "missing_skills": [skill for skill in job_skills if skill not in resume_skills],
            }
        )

    return sorted(ranked, key=lambda item: item["overall_score"], reverse=True)

def search_jobs(query):
    query_text = (query or "").lower()
    query_tokens = set(re.findall(r"[a-z0-9]+", query_text))
    query_skills = set(extract_skills(query_text))
    results = []

    for job in JOB_POSTINGS:
        searchable = " ".join([job["title"], job["company"], job["location"], " ".join(job["skills"])]).lower()
        token_hits = sum(1 for token in query_tokens if token in searchable)
        skill_hits = len(query_skills.intersection(job["skills"]))
        score = token_hits + (skill_hits * 2)
        if score > 0 or not query_tokens:
            item = dict(job)
            item["score"] = score
            results.append(item)

    return sorted(results, key=lambda item: item["score"], reverse=True)[:6]

def calculate_job_match(resume_text, job_description):
    """Calculate match score between resume and job description"""
    resume_skills = extract_skills(resume_text)
    job_skills = extract_skills(job_description)

    if not job_skills:
        return {"match_score": 0, "matched_skills": [], "missing_skills": []}

    matched = [skill for skill in job_skills if skill in resume_skills]
    missing = [skill for skill in job_skills if skill not in resume_skills]
    score = int((len(matched) / len(job_skills)) * 100)

    return {
        "match_score": score,
        "matched_skills": matched,
        "missing_skills": missing
    }

def calculate_job_match_score(profile, job):
    """Calculate match score between user profile and job posting"""
    if not profile or not job:
        return 0

    profile_skills = set(profile.skills or [])
    job_skills = set(job.skills or [])

    if not job_skills:
        return 0

    matched_skills = profile_skills.intersection(job_skills)
    score = (len(matched_skills) / len(job_skills)) * 100

    # Factor in experience
    experience_match = 0
    if job.experience_min and profile.experience_years >= job.experience_min:
        experience_match = 20
    elif job.experience_max and profile.experience_years <= job.experience_max:
        experience_match = 10

    # Factor in location (simple match)
    location_match = 10 if profile.location and job.location and profile.location.lower() in job.location.lower() else 0

    total_score = min(100, score + experience_match + location_match)
    return round(total_score, 1)

def get_match_reasons(profile, job):
    """Get reasons why a job matches a profile"""
    reasons = []

    if not profile or not job:
        return ["Unable to analyze match"]

    profile_skills = set(profile.skills or [])
    job_skills = set(job.skills or [])

    matched_skills = profile_skills.intersection(job_skills)
    if matched_skills:
        reasons.append(f"Skills match: {', '.join(list(matched_skills)[:3])}")

    if job.experience_min and profile.experience_years >= job.experience_min:
        reasons.append(f"Experience meets requirement ({profile.experience_years} years)")

    if profile.location and job.location and profile.location.lower() in job.location.lower():
        reasons.append(f"Location match: {profile.location}")

    if not reasons:
        reasons.append("Basic qualifications met")

    return reasons[:3]  # Return top 3 reasons
