import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateRoadmap(hackathon: any, userSkills: string[]) {
  const prompt = `
    Generate a 7-day hackathon preparation roadmap for:
    Hackathon: ${hackathon.title}
    Theme: ${hackathon.domain}
    Description: ${hackathon.description}
    User Skills: ${userSkills.join(', ')}
    
    Return a JSON object with the following structure:
    {
      "roadmap": [
        { "day": 1, "title": "...", "tasks": ["...", "..."] },
        ...
      ],
      "projectIdeas": ["...", "..."],
      "techStack": ["...", "..."],
      "pitchTips": ["...", "..."]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Agent Error:", error);
    return null;
  }
}

export async function analyzeTeam(teamMembers: any[], hackathon: any) {
  const memberSkills = teamMembers.flatMap(m => m.skills);
  const prompt = `
    Analyze this hackathon team:
    Hackathon: ${hackathon.title}
    Required Skills: ${hackathon.requiredSkills.join(', ')}
    Current Team Skills: ${memberSkills.join(', ')}
    
    Return a JSON object:
    {
      "missingRoles": ["...", "..."],
      "suggestions": "...",
      "teamBalanceScore": 85,
      "reasoning": "..."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Agent Error:", error);
    return null;
  }
}
