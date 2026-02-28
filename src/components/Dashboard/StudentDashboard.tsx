import { useState, useEffect, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { TrendingUp, ShieldAlert, IndianRupee, Calendar, Target, Award, ChevronRight, Zap, CheckCircle2, Circle, BookOpen, FileSearch, Send, Sparkles } from "lucide-react";
import { geminiService } from "../../services/gemini";
import { motion, AnimatePresence } from "motion/react";
import { User as UserType, Skill, SkillPrediction, AutomationRisk, LearningPlan, Course, ResumeAnalysis } from "../../types";

interface StudentDashboardProps {
  user: UserType;
}

export default function StudentDashboard({ user }: StudentDashboardProps) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [prediction, setPrediction] = useState<SkillPrediction | null>(null);
  const [risk, setRisk] = useState<AutomationRisk | null>(null);
  const [plan, setPlan] = useState<LearningPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState(false);

  // Resume Analysis State
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeAnalysis, setResumeAnalysis] = useState<ResumeAnalysis | null>(null);
  const [analyzingResume, setAnalyzingResume] = useState(false);

  useEffect(() => {
    fetch("/api/skills/market")
      .then(res => res.json())
      .then(data => {
        setSkills(data);
        if (data.length > 0) setSelectedSkill(data[0]);
      });
    
    fetch("/api/courses")
      .then(res => res.json())
      .then(data => setCourses(data));
    
    // Initial mock plan for demo
    setPlan({
      weekly_schedule: [
        {
          day: "Monday",
          activities: [
            { id: "1", time: "18:00 - 20:00", task: "Advanced Neural Networks", completed: true },
            { id: "2", time: "20:00 - 21:00", task: "Math for ML Review", completed: false }
          ]
        },
        {
          day: "Tuesday",
          activities: [
            { id: "3", time: "19:00 - 20:30", task: "System Design Patterns", completed: false }
          ]
        }
      ],
      intensity_level: "Moderate",
      monthly_milestones: ["Complete ML Basics", "Build first project"],
      estimated_completion_time: "3 months"
    });
  }, []);

  useEffect(() => {
    if (selectedSkill) {
      handleAnalyze(selectedSkill);
    }
  }, [selectedSkill]);

  const handleAnalyze = async (skill: Skill) => {
    setLoading(true);
    try {
      const [pred, rsk] = await Promise.all([
        geminiService.predictSkillEvolution(skill.name, skill.historical_data),
        geminiService.analyzeAutomationRisk(skill.name)
      ]);
      setPrediction(pred);
      setRisk(rsk);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    setPlanLoading(true);
    try {
      const goals = selectedCourse 
        ? [`Master the course: ${selectedCourse.name}`]
        : [selectedSkill?.name || "AI"];
      
      const newPlan = await geminiService.generateLearningPlan(
        10, 
        goals, 
        selectedCourse?.syllabus
      );
      setPlan(newPlan);
    } catch (err) {
      console.error(err);
    } finally {
      setPlanLoading(false);
    }
  };

  const toggleTask = (dayIndex: number, activityIndex: number) => {
    if (!plan || !plan.weekly_schedule) return;
    const day = plan.weekly_schedule[dayIndex];
    if (!day || !day.activities) return;
    const activity = day.activities[activityIndex];
    if (!activity) return;

    const newPlan = JSON.parse(JSON.stringify(plan)); // Deep clone to avoid mutation issues
    newPlan.weekly_schedule[dayIndex].activities[activityIndex].completed = !activity.completed;
    setPlan(newPlan);
  };

  const progress = useMemo(() => {
    if (!plan || !plan.weekly_schedule) return 0;
    const allActivities = plan.weekly_schedule.flatMap(d => d?.activities || []);
    const validActivities = allActivities.filter(a => a !== undefined && a !== null);
    if (validActivities.length === 0) return 0;
    const completed = validActivities.filter(a => a.completed).length;
    return Math.round((completed / validActivities.length) * 100);
  }, [plan]);

  const handleAnalyzeResume = async () => {
    if (!resumeText || !jobDescription) return;
    setAnalyzingResume(true);
    try {
      const result = await geminiService.analyzeResumeGap(resumeText, jobDescription);
      setResumeAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzingResume(false);
    }
  };

  const employabilityScore = 82; // Mock score for demo

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black">
            {user.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-sm text-slate-500 flex items-center gap-1">
                <Target className="w-3 h-3" />
                Student
              </span>
              {user.district && (
                <span className="text-sm text-slate-500 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {user.district}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-2xl font-black text-indigo-600">{employabilityScore}%</div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Employability</div>
          </div>
          <div className="h-10 w-px bg-slate-100"></div>
          <div className="text-center">
            <div className="text-2xl font-black text-emerald-600">{progress}%</div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Plan Progress</div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Skill Selector & Forecast */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <TrendingUp className="text-indigo-600" />
                Skill Demand Forecast
              </h2>
              <select 
                className="bg-slate-50 border-none rounded-lg px-3 py-1.5 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                value={selectedSkill?.id}
                onChange={(e) => setSelectedSkill(skills.find(s => s.id === Number(e.target.value)) || null)}
              >
                {skills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div className="h-[300px] w-full">
              {loading ? (
                <div className="h-full flex items-center justify-center text-slate-400 italic">Analyzing market trends...</div>
              ) : prediction ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={prediction.predictions}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                    />
                    <Area type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : null}
            </div>

            {prediction && (
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Growth Rate</div>
                  <div className="text-xl font-bold text-indigo-600">+{prediction.growth_rate}%</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Confidence</div>
                  <div className="text-xl font-bold text-slate-900">{prediction.confidence_score * 100}%</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Status</div>
                  <div className="text-sm font-bold text-slate-900 flex items-center gap-1">
                    {prediction.emerging_status ? (
                      <span className="text-emerald-600 flex items-center gap-1"><Zap className="w-3 h-3" /> Emerging</span>
                    ) : (
                      <span className="text-slate-600">Established</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Salary & Risk Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-emerald-600" />
                Salary Projection (3yr)
              </h3>
              <div className="flex items-end gap-2 mb-2">
                <span className="text-3xl font-bold text-slate-900">
                  ₹{selectedSkill ? Math.round((selectedSkill.demand_score / 100) * 4 + 3) : 7} LPA 
                </span>
                <span className="text-emerald-600 text-sm font-bold mb-1">
                  +{selectedSkill ? Math.round(selectedSkill.growth_rate * 0.8) : 15}% growth
                </span>
              </div>
              <p className="text-xs text-slate-400">Estimated annual package for {selectedSkill?.name || "this role"} in India.</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-orange-600" />
                Automation Risk
              </h3>
              {loading ? (
                <div className="animate-pulse h-8 bg-slate-100 rounded w-full"></div>
              ) : risk ? (
                <div>
                  <div className="w-full bg-slate-100 h-2 rounded-full mb-2">
                    <div 
                      className={`h-full rounded-full ${risk.automation_risk > 50 ? 'bg-red-500' : 'bg-emerald-500'}`}
                      style={{width: `${risk.automation_risk}%`}}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs font-bold">
                    <span className={risk.automation_risk > 50 ? 'text-red-600' : 'text-emerald-600'}>
                      {risk.automation_risk}% Risk
                    </span>
                    <span className="text-slate-400">{risk.obsolete_trend ? 'Trending Obsolete' : 'Stable'}</span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Sidebar: Learning Plan & Recommendations */}
        <div className="space-y-6">
          <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Weekly Learning Plan
              </h3>
              <div className="text-xs font-bold bg-white/20 px-2 py-1 rounded">
                {progress}% Done
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-[10px] uppercase tracking-widest font-black text-white/50 mb-2">Select Course for Plan</label>
              <select 
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-white/40 text-white"
                value={selectedCourse?.id || ""}
                onChange={(e) => {
                  const courseId = Number(e.target.value);
                  setSelectedCourse(courses.find(c => c.id === courseId) || null);
                }}
              >
                <option value="" className="text-slate-900">General Skill Path</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id} className="text-slate-900">{c.name}</option>
                ))}
              </select>
              {selectedCourse && (
                <div className="mt-2 flex items-center gap-2 text-[10px] text-white/70">
                  <BookOpen className="w-3 h-3" />
                  <span>Syllabus-based generation active</span>
                </div>
              )}
            </div>
            
            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {plan?.weekly_schedule?.map((day, dIdx) => (
                <div key={day?.day} className="space-y-3">
                  <div className="text-[10px] uppercase tracking-widest font-black text-white/50">{day?.day}</div>
                  {day?.activities?.map((activity, aIdx) => (
                    <div 
                      key={activity?.id || aIdx} 
                      onClick={() => toggleTask(dIdx, aIdx)}
                      className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all ${activity?.completed ? 'bg-white/10 opacity-60' : 'bg-white/20 hover:bg-white/30'}`}
                    >
                      <div className="mt-0.5">
                        {activity?.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5 text-white/40" />
                        )}
                      </div>
                      <div className="text-sm">
                        <div className={`font-bold ${activity?.completed ? 'line-through text-white/50' : ''}`}>
                          {activity?.task}
                        </div>
                        <div className="text-white/70 text-xs">{activity?.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <button 
              onClick={handleGeneratePlan}
              disabled={planLoading}
              className="w-full mt-6 bg-white text-indigo-600 py-2 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors disabled:opacity-50"
            >
              {planLoading ? "Generating..." : "Regenerate AI Plan"}
            </button>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Target className="text-indigo-600 w-5 h-5" />
              Transition Skills
            </h3>
            <div className="space-y-2">
              {risk?.transition_recommendations.map((skill, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group cursor-pointer hover:bg-slate-100 transition-colors">
                  <span className="text-sm font-medium text-slate-700">{skill}</span>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Award className="text-amber-500 w-5 h-5" />
              Survival Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {risk?.survival_skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-100">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Resume Gap Analysis Section */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <FileSearch className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">AI Resume Gap Analysis</h2>
            <p className="text-slate-500 text-sm">Compare your resume against a specific job description to find missing skills.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Your Resume (Text)</label>
              <textarea 
                className="w-full h-48 px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
                placeholder="Paste your resume text here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Job Description</label>
              <textarea 
                className="w-full h-48 px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
                placeholder="Paste the job description you're applying for..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              ></textarea>
            </div>
            <button 
              onClick={handleAnalyzeResume}
              disabled={analyzingResume || !resumeText || !jobDescription}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-200"
            >
              {analyzingResume ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Analyzing Gap...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Analyze Job Match
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 min-h-[400px]">
            <AnimatePresence mode="wait">
              {resumeAnalysis ? (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg text-slate-900">Analysis Results</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-500">Match Score:</span>
                      <span className={`text-2xl font-black ${resumeAnalysis.match_score > 70 ? 'text-emerald-600' : resumeAnalysis.match_score > 40 ? 'text-amber-600' : 'text-red-600'}`}>
                        {resumeAnalysis.match_score}%
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Target className="w-3 h-3 text-red-500" />
                        Missing Skills (The Gap)
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {resumeAnalysis.missing_skills.map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-red-50 text-red-700 text-xs font-bold rounded-lg border border-red-100">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {resumeAnalysis.suggested_courses && resumeAnalysis.suggested_courses.length > 0 && (
                      <div>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <BookOpen className="w-3 h-3 text-indigo-500" />
                          Personalized Learning Roadmap
                        </h4>
                        <div className="relative space-y-4 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                          {resumeAnalysis.suggested_courses.map((course, i) => (
                            <div key={i} className="relative pl-8 group">
                              <div className="absolute left-0 top-1.5 w-6 h-6 bg-white border-2 border-indigo-500 rounded-full flex items-center justify-center z-10 group-hover:bg-indigo-500 transition-colors">
                                <div className="w-2 h-2 bg-indigo-500 rounded-full group-hover:bg-white"></div>
                              </div>
                              <div className="p-4 bg-white rounded-2xl border border-slate-200 group-hover:border-indigo-200 transition-all shadow-sm hover:shadow-md">
                                <div className="flex items-start justify-between gap-4">
                                  <div>
                                    <div className="text-xs font-black text-indigo-600 uppercase tracking-wider mb-1">Step {i + 1}: {course.skill}</div>
                                    <h5 className="text-sm font-bold text-slate-900 mb-1">{course.course_name}</h5>
                                    <div className="text-[10px] text-slate-500 font-medium flex items-center gap-2">
                                      <span className="bg-slate-100 px-1.5 py-0.5 rounded">{course.platform}</span>
                                      <span>•</span>
                                      <span>Highly Recommended</span>
                                    </div>
                                  </div>
                                  <button className="shrink-0 p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all">
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        Strengths
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {resumeAnalysis.strengths.map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-100">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-slate-200">
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Tailored Summary</h4>
                      <p className="text-sm text-slate-600 leading-relaxed italic">
                        "{resumeAnalysis.tailored_summary}"
                      </p>
                    </div>

                    <div>
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Improvement Suggestions</h4>
                      <ul className="space-y-2">
                        {resumeAnalysis.improvement_suggestions.map((suggestion, i) => (
                          <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                            <div className="mt-1.5 w-1.5 h-1.5 bg-indigo-400 rounded-full shrink-0"></div>
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                    <Sparkles className="w-8 h-8 text-indigo-300" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">Ready to Analyze</h3>
                  <p className="text-sm text-slate-500 max-w-[280px]">
                    Paste your resume and a job description to see how well you match and what's missing.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
