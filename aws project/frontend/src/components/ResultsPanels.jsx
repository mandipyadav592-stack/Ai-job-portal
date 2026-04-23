import {
  LinearProgress,
  MatchScoreCircle,
  ResumeScoreWidget,
  SkillGapChart,
} from "./charts.jsx";
import { Card, EmptyState, PillGroup, Skeleton } from "./ui.jsx";

export function InsightsGrid({ results, loading }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Card eyebrow="Resume Health" title="AI score and ATS feedback" id="resume-health">
        {loading ? (
          <Skeleton lines={5} />
        ) : results.health ? (
          <div className="space-y-5">
            <ResumeScoreWidget health={results.health} />
            <AISuggestionsPanel suggestions={results.health.suggestions} />
          </div>
        ) : (
          <EmptyState>Run the complete check to get a resume score out of 100.</EmptyState>
        )}
      </Card>

      <Card eyebrow="Skill Gap" title="Resume vs job description" id="skill-gap">
        {loading ? (
          <Skeleton lines={5} />
        ) : results.gap ? (
          <div className="space-y-5">
            <LinearProgress
              label="Skill coverage"
              score={results.gap.match_score}
              tone="violet"
            />
            <SkillGapChart
              matched={results.gap.matched_skills}
              missing={results.gap.missing_skills}
            />
            <LearningPath roadmap={results.gap.roadmap} />
          </div>
        ) : (
          <EmptyState>Compare a resume with a job description to see gaps.</EmptyState>
        )}
      </Card>

      <Card eyebrow="Smart Match" title="Job match score">
        {results.match ? (
          <div className="grid gap-5 md:grid-cols-[10rem_1fr]">
            <MatchScoreCircle score={results.match.match_score} />
            <div className="space-y-4">
              <PillGroup
                title="Strong skills"
                items={results.match.matched_skills}
                tone="strong"
              />
              <PillGroup
                title="Missing skills"
                items={results.match.missing_skills}
                tone="missing"
                emptyText="No missing skills found."
              />
            </div>
          </div>
        ) : (
          <EmptyState>Every job can show a match score for the active resume.</EmptyState>
        )}
      </Card>

      <Card eyebrow="Mentor" title="Personalized career answer" id="mentor">
        {results.mentor ? (
          <div className="space-y-4">
            <p className="rounded-lg bg-zinc-50 p-4 text-sm font-semibold leading-6 text-zinc-700">
              {results.mentor.reply}
            </p>
            <LearningPath roadmap={results.mentor.next_steps} title="Next steps" />
          </div>
        ) : (
          <EmptyState>Ask which job suits you or how to improve your resume.</EmptyState>
        )}
      </Card>

      <Card eyebrow="Optimizer" title="ATS-friendly resume bullets">
        {results.optimized ? (
          <div className="space-y-4">
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-zinc-50 p-4 text-sm leading-6 text-zinc-800">
              {results.optimized.optimized_resume}
            </pre>
            <LearningPath roadmap={results.optimized.improvements} title="Changes made" />
          </div>
        ) : (
          <EmptyState>Rewrite weak lines into stronger bullet points.</EmptyState>
        )}
      </Card>

      <Card eyebrow="Voice Search" title="Job results" id="voice-search">
        {results.jobs.length ? (
          <div className="grid gap-3">
            {results.jobs.map((job) => (
              <article className="border-b border-zinc-200 pb-3 last:border-b-0 last:pb-0" key={`${job.title}-${job.company}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-black text-zinc-950">{job.title}</h3>
                    <p className="text-sm leading-6 text-zinc-600">
                      {job.company} - {job.type}
                    </p>
                  </div>
                  <span className="rounded-lg bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
                    {job.location}
                  </span>
                </div>
                <div className="mt-3">
                  <PillGroup items={job.skills} tone="teal" />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState>Speak or type a job search to see matching jobs.</EmptyState>
        )}
      </Card>

      <Card eyebrow="Recruiter AI" title="Candidate ranking" id="recruiter-rank" className="xl:col-span-2">
        {results.ranked.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {results.ranked.map((candidate) => (
              <article className="rounded-lg bg-zinc-50 p-4" key={candidate.name}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-black text-zinc-950">{candidate.name}</h3>
                  <span className="text-sm font-black text-emerald-700">
                    {candidate.overall_score}% overall
                  </span>
                </div>
                <div className="space-y-3">
                  <LinearProgress label="Skill match" score={candidate.skill_match} />
                  <LinearProgress
                    label="Experience relevance"
                    score={candidate.experience_relevance}
                    tone="sky"
                  />
                  <PillGroup items={candidate.matched_skills} tone="strong" />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState>Rank candidates by skill match and experience relevance.</EmptyState>
        )}
      </Card>
    </div>
  );
}

export function AISuggestionsPanel({ suggestions = [] }) {
  if (!suggestions.length) {
    return <EmptyState>Add a job description to unlock targeted feedback.</EmptyState>;
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-black text-zinc-950">What to improve</h3>
      <ul className="grid gap-3">
        {suggestions.map((suggestion) => (
          <li
            className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold leading-6 text-amber-900"
            key={suggestion}
          >
            {suggestion}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LearningPath({ roadmap = [], title = "Suggested learning path" }) {
  if (!roadmap.length) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-black text-zinc-950">{title}</h3>
      <ol className="grid gap-3">
        {roadmap.map((item, index) => (
          <li className="grid grid-cols-[2rem_1fr] gap-3 text-sm leading-6 text-zinc-700" key={item}>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-sky-500 text-xs font-black text-white">
              {index + 1}
            </span>
            <span className="pt-1 font-semibold">{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
