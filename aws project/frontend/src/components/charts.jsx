import { PillGroup } from "./ui.jsx";

export function LinearProgress({ label, score = 0, tone = "emerald" }) {
  const colorMap = {
    emerald: "from-emerald-500 to-emerald-700",
    sky: "from-sky-500 to-cyan-600",
    rose: "from-rose-500 to-rose-700",
    violet: "from-violet-500 to-teal-500",
  };
  const value = clampScore(score);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm font-bold text-zinc-800">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-lg bg-zinc-200">
        <div
          className={`h-full rounded-lg bg-gradient-to-r ${colorMap[tone]}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function MatchScoreCircle({ score = 0, label = "Match score" }) {
  const value = clampScore(score);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="grid place-items-center gap-2">
      <div className="relative h-36 w-36">
        <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            fill="none"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            className="text-zinc-200"
          />
          <circle
            cx="60"
            cy="60"
            fill="none"
            r={radius}
            stroke="url(#matchGradient)"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            strokeWidth="12"
          />
          <defs>
            <linearGradient id="matchGradient" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-3xl font-black text-zinc-950">{value}%</p>
            <p className="text-xs font-bold text-zinc-500">{label}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkillGapChart({ matched = [], missing = [] }) {
  const total = Math.max(matched.length + missing.length, 1);
  const matchedWidth = Math.round((matched.length / total) * 100);
  const missingWidth = Math.round((missing.length / total) * 100);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Metric label="Strong skills" value={matched.length} tone="strong" />
        <Metric label="Missing skills" value={missing.length} tone="missing" />
      </div>
      <div className="space-y-2">
        <div className="flex h-4 overflow-hidden rounded-lg bg-zinc-200">
          <div
            className="bg-emerald-600"
            style={{ width: `${matchedWidth}%` }}
            title="Strong skills"
          />
          <div
            className="bg-rose-500"
            style={{ width: `${missingWidth}%` }}
            title="Missing skills"
          />
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-bold text-zinc-600">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
            Strong
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            Missing
          </span>
        </div>
      </div>
      <PillGroup title="Strong skills" items={matched} tone="strong" emptyText="No overlap yet." />
      <PillGroup title="Missing skills" items={missing} tone="missing" emptyText="No missing skills found." />
    </div>
  );
}

export function ResumeScoreWidget({ health }) {
  if (!health) return null;

  return (
    <div className="grid gap-4 md:grid-cols-[10rem_1fr]">
      <MatchScoreCircle score={health.score} label="Resume score" />
      <div className="space-y-4">
        <LinearProgress label="ATS compatibility" score={health.ats_score} tone="sky" />
        <PillGroup
          title="Strong skills"
          items={health.skills_found || []}
          tone="strong"
          emptyText="Add role keywords to improve this score."
        />
        <PillGroup
          title="Missing skills"
          items={health.missing_skills || []}
          tone="missing"
          emptyText="No major missing skills found."
        />
      </div>
    </div>
  );
}

function Metric({ label, value, tone }) {
  const tones = {
    strong: "border-emerald-200 bg-emerald-50 text-emerald-800",
    missing: "border-rose-200 bg-rose-50 text-rose-800",
  };

  return (
    <div className={`rounded-lg border px-4 py-3 ${tones[tone]}`}>
      <p className="text-2xl font-black">{value}</p>
      <p className="text-xs font-bold uppercase">{label}</p>
    </div>
  );
}

function clampScore(score) {
  return Math.max(0, Math.min(Number(score) || 0, 100));
}
