import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { BookOpen, Target, Users, TrendingUp, FileText, CheckCircle2, AlertCircle, GraduationCap, Search } from "lucide-react";
import { geminiService } from "../../services/gemini";
import { User as UserType, CurriculumAnalysis } from "../../types";

interface CollegeDashboardProps {
  user: UserType;
}

export default function CollegeDashboard({ user }: CollegeDashboardProps) {
  const [courseName, setCourseName] = useState("");
  const [syllabus, setSyllabus] = useState("");
  const [domain, setDomain] = useState("Computer Science");
  const [analysis, setAnalysis] = useState<CurriculumAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [studentSearch, setStudentSearch] = useState("");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (user.id) {
      fetch(`/api/college/students?collegeId=${user.id}`)
        .then(res => res.json())
        .then(data => setStudents(data));
    }
  }, []);

 

  const handleAnalyze = async () => {
    if (!syllabus) return;
    setLoading(true);
    try {
      const result = await geminiService.analyzeCurriculum(syllabus, domain);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCourse = async () => {
    if (!courseName || !syllabus || !analysis) return;
    setSaving(true);
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          college_id: user.id,
          name: courseName,
          domain,
          syllabus,
          alignment_score: analysis.alignment_score
        })
      });
      if (res.ok) {
        alert("Course published successfully!");
        setCourseName("");
        setSyllabus("");
        setAnalysis(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const departmentData = [
    { name: "AI/ML", score: 88, students: 120 },
    { name: "Cloud", score: 75, students: 200 },
    { name: "Cybersecurity", score: 62, students: 85 },
    { name: "Web Dev", score: 92, students: 310 },
    { name: "Data Science", score: 81, students: 150 },
  ];


  const filteredStudents = [
    {
      id: 1,
      name: "Arun Prasath",
      email: "arun@marine.edu",
      plan_data: {
        weekly_schedule: {
          Monday: ["Marine Engine Systems"],
          Tuesday: ["Ship Propulsion"]
        },
        intensity_level: "High",
        monthly_milestones: [
          "Complete Engine Fundamentals",
          "Finish Propulsion Module"
        ]
      }
    },
    {
      id: 2,
      name: "Anbuselvam K",
      email: "anbu@marine.edu",
      plan_data: {
        weekly_schedule: {
          Monday: ["Thermododynamics"],
          Wednesday: ["Naval Architecture"]
        },
        intensity_level: "Medium",
        monthly_milestones: [
          "Submit Thermodynamics Assignment",
          "Complete Stability Case Study"
        ]
      }
    },
    {
      id: 3,
      name: "Rahul Verma",
      email: "rahul@marine.edu",
      plan_data: {
        weekly_schedule: null,
        intensity_level: null,
        monthly_milestones: []
      }
    }
  ];

 
      {/* Your table code stays exactly the same */}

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
                <GraduationCap className="w-3 h-3" />
                Academic Institution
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
            <div className="text-2xl font-black text-indigo-600">{students.length}</div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Total Students</div>
          </div>
          <div className="h-10 w-px bg-slate-100"></div>
          <div className="text-center">
            <div className="text-2xl font-black text-emerald-600">82%</div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Avg Alignment</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Curriculum Analyzer Tool */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <FileText className="text-indigo-600" />
              AI Curriculum Analyzer
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Course Name</label>
                <input 
                  type="text"
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Advanced Machine Learning"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Domain / Department</label>
                <select 
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                >
                  <option>Computer Science</option>
                  <option>Information Technology</option>
                  <option>Data Science</option>
                  <option>Business Analytics</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Paste Syllabus / Course Content</label>
                <textarea 
                  className="w-full h-40 px-4 py-3 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="Paste the course description, modules, and learning outcomes here..."
                  value={syllabus}
                  onChange={(e) => setSyllabus(e.target.value)}
                ></textarea>
              </div>
              <button 
                onClick={handleAnalyze}
                disabled={loading || !syllabus}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {loading ? "Analyzing Alignment..." : "Analyze Alignment Score"}
              </button>
            </div>

            {analysis && (
              <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Alignment Score</div>
                    <div className={`text-4xl font-black ${analysis.alignment_score > 70 ? 'text-emerald-600' : 'text-orange-600'}`}>
                      {analysis.alignment_score}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Skill Gap</div>
                    <div className="text-4xl font-black text-slate-900">{analysis.skill_gap_percentage}%</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-orange-500" />
                      Missing Industry Skills
                    </h4>
                    <ul className="space-y-2">
                      {analysis.missing_skills.map((skill, i) => (
                        <li key={i} className="text-sm text-slate-600 flex items-center gap-2">
                          <div className="w-1 h-1 bg-orange-400 rounded-full"></div>
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Recommended Additions
                    </h4>
                    <ul className="space-y-2">
                      {analysis.recommended_additions.map((skill, i) => (
                        <li key={i} className="text-sm text-slate-600 flex items-center gap-2">
                          <div className="w-1 h-1 bg-emerald-400 rounded-full"></div>
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button 
                  onClick={handleSaveCourse}
                  disabled={saving || !courseName}
                  className="w-full mt-8 bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  {saving ? "Publishing..." : "Publish as Official Course"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Department Heatmap & Stats */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
              <TrendingUp className="text-indigo-600 w-5 h-5" />
              Department Heatmap
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} width={100} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none'}} />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.score > 80 ? '#4f46e5' : entry.score > 70 ? '#6366f1' : '#94a3b8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Users className="text-indigo-600 w-5 h-5" />
              Batch Employability
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Class of 2026</span>
                <span className="text-sm font-bold text-emerald-600">92% Ready</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full">
                <div className="bg-emerald-500 h-full rounded-full w-[92%]"></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Class of 2027</span>
                <span className="text-sm font-bold text-indigo-600">78% Ready</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full">
                <div className="bg-indigo-500 h-full rounded-full w-[78%]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Student Skills Overview */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <GraduationCap className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Student Skills Directory</h2>
              <p className="text-slate-500 text-sm">Monitor the skill development of students in your institution.</p>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search students..."
              className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm w-full md:w-64"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 px-4 text-xs font-black text-slate-400 uppercase tracking-widest">Student</th>
                <th className="py-4 px-4 text-xs font-black text-slate-400 uppercase tracking-widest">Learning Focus</th>
                <th className="py-4 px-4 text-xs font-black text-slate-400 uppercase tracking-widest">Intensity</th>
                <th className="py-4 px-4 text-xs font-black text-slate-400 uppercase tracking-widest">Milestones</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? filteredStudents.map((student) => {
                const plan = student.plan_data;
                return (
                  <tr key={student.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900">{student.name}</div>
                      <div className="text-xs text-slate-500">{student.email}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1">
                        {plan.weekly_schedule ? (
                          <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded uppercase">
                            Active Learning Plan
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">No plan generated</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {plan.intensity_level ? (
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          plan.intensity_level === 'High' ? 'bg-red-100 text-red-700' : 
                          plan.intensity_level === 'Medium' ? 'bg-amber-100 text-amber-700' : 
                          'bg-emerald-100 text-emerald-700'
                        }`}>
                          {plan.intensity_level}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-xs text-slate-600">
                        {plan.monthly_milestones?.length > 0 ? (
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            {plan.monthly_milestones[0]}
                          </div>
                        ) : '-'}
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-500 italic">
                    No students found associated with this institution.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
