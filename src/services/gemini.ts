import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "AIzaSyAi59-vISnN9sc1bRRq75Phh2FPXiQBkfg" });

const safeJsonParse = (text: string | undefined) => {
  if (!text) return {};
  try {
    // Remove potential markdown code blocks
    const cleanText = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("JSON Parse Error:", e, "Original Text:", text);
    
    // Attempt simple recovery for truncated JSON if it ends abruptly
    try {
      let recovered = text.trim();
      if (recovered.endsWith(",")) recovered = recovered.slice(0, -1);
      
      // Count braces
      const openBraces = (recovered.match(/\{/g) || []).length;
      const closeBraces = (recovered.match(/\}/g) || []).length;
      const openBrackets = (recovered.match(/\[/g) || []).length;
      const closeBrackets = (recovered.match(/\]/g) || []).length;
      
      for (let i = 0; i < openBraces - closeBraces; i++) recovered += "}";
      for (let i = 0; i < openBrackets - closeBrackets; i++) recovered += "]";
      
      return JSON.parse(recovered);
    } catch (innerError) {
      return {};
    }
  }
};

export const geminiService = {
  async predictSkillEvolution(skillName: string, historicalData: any[]) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the evolution of the skill "${skillName}" based on historical data: ${JSON.stringify(historicalData)}. 
      Predict its demand for the next 5 years (2026-2030). 
      Return JSON format with: skill, predictions (array of {year, value}), growth_rate, confidence_score, and emerging_status (boolean).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            skill: { type: Type.STRING },
            predictions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  year: { type: Type.INTEGER },
                  value: { type: Type.NUMBER }
                }
              }
            },
            growth_rate: { type: Type.NUMBER },
            confidence_score: { type: Type.NUMBER },
            emerging_status: { type: Type.BOOLEAN }
          }
        }
      }
    });
    return safeJsonParse(response.text);
  },

  async analyzeAutomationRisk(skillName: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the automation replacement risk for the skill: "${skillName}". 
      Return JSON with: automation_risk (percentage), obsolete_trend (boolean), transition_recommendations (array of strings), and survival_skills (array of strings).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            automation_risk: { type: Type.NUMBER },
            obsolete_trend: { type: Type.BOOLEAN },
            transition_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            survival_skills: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    return safeJsonParse(response.text);
  },

  async analyzeCurriculum(syllabus: string, domain: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following syllabus for a course in the "${domain}" domain:
      "${syllabus.substring(0, 5000)}" 
      Compare it with current and predicted industry high-demand skills.
      Return JSON with: alignment_score (0-100), skill_gap_percentage, missing_skills (array), recommended_additions (array).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            alignment_score: { type: Type.NUMBER },
            skill_gap_percentage: { type: Type.NUMBER },
            missing_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommended_additions: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    return safeJsonParse(response.text);
  },

  async generateLearningPlan(freeHours: number, goals: string[], syllabus?: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create an adaptive learning plan for a student with ${freeHours} free hours per week, aiming for these goals: ${goals.join(", ")}.
      ${syllabus ? `The plan should be strictly based on this course syllabus: "${syllabus.substring(0, 5000)}"` : ""}
      Return JSON with: weekly_schedule (array of {day, activities: [{id, time, task, completed}]}), intensity_level, monthly_milestones (array), and estimated_completion_time.
      Ensure each activity has a unique string ID.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weekly_schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  activities: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        time: { type: Type.STRING },
                        task: { type: Type.STRING },
                        completed: { type: Type.BOOLEAN }
                      }
                    }
                  }
                }
              }
            },
            intensity_level: { type: Type.STRING },
            monthly_milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimated_completion_time: { type: Type.STRING }
          }
        }
      }
    });
    return safeJsonParse(response.text);
  },

  async analyzeResumeGap(resumeText: string, jobDescription: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the gap between this resume and the job description.
      Resume: "${resumeText.substring(0, 5000)}"
      Job Description: "${jobDescription.substring(0, 5000)}"
      Return JSON with: match_score (0-100), missing_skills (array), suggested_courses (array of {skill, course_name, platform}), strengths (array), improvement_suggestions (array), and tailored_summary (string).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            match_score: { type: Type.NUMBER },
            missing_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggested_courses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skill: { type: Type.STRING },
                  course_name: { type: Type.STRING },
                  platform: { type: Type.STRING }
                }
              }
            },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvement_suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            tailored_summary: { type: Type.STRING }
          }
        }
      }
    });
    return safeJsonParse(response.text);
  }
};
