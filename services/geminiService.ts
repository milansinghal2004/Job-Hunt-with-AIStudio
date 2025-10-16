import { GoogleGenAI } from "@google/genai";
import { JobMatch, Job, GroundingMetadata, JobFilters } from "../types";
import { SYSTEM_INSTRUCTION_JOB_FINDER } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// FIX: Use gemini-2.5-flash for faster performance on this task.
// Using a model that supports grounding
const model = "gemini-2.5-flash";

// Helper to parse JSON from markdown
const parseJsonFromMarkdown = (markdown: string): any => {
    const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
    const match = markdown.match(jsonRegex);
    if (match && match[1]) {
        try {
            return JSON.parse(match[1]);
        } catch (e) {
            console.error("Failed to parse JSON from markdown", e);
            return null;
        }
    }
    // Fallback for cases where the model might not use markdown
    try {
        return JSON.parse(markdown);
    } catch(e) {
        // Not a JSON string
    }
    console.error("No JSON markdown block found in the response");
    return null;
}

export const findJobMatches = async (resumeText: string, filters: JobFilters): Promise<{ matches: JobMatch[], metadata: GroundingMetadata | null }> => {
  try {
    let prompt = `Here is the candidate's resume:\n\n---\n\n${resumeText}\n\n---\n\n`;

    const filterParts = [];
    if (filters.experience !== 'any') {
        filterParts.push(`experience level of "${filters.experience}"`);
    }
    if (filters.keywords) {
        filterParts.push(`keywords "${filters.keywords}"`);
    }

    if (filterParts.length > 0) {
        prompt += `Please find the top 4 real job matches from the web, prioritizing for a ${filterParts.join(' and ')}.`;
    } else {
        prompt += `Please find the top 4 real job matches from the web.`;
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_JOB_FINDER,
        tools: [{googleSearch: {}}],
      },
    });

    const jsonText = response.text.trim();
    const result = parseJsonFromMarkdown(jsonText);
    
    const metadata = response.candidates?.[0]?.groundingMetadata ?? null;

    if (result && Array.isArray(result.jobs)) {
        const matchesWithIds = (result.jobs as JobMatch[]).map(job => ({
            ...job,
            id: job.id || crypto.randomUUID(),
        }));
        return { matches: matchesWithIds, metadata };
    } else {
        console.error("Invalid JSON structure or missing jobs array from API:", result);
        return { matches: [], metadata: null };
    }
  } catch (error) {
    console.error("Error finding job matches:", error);
    return { matches: [], metadata: null };
  }
};


export const applyForJob = async (job: Job, resumeText: string): Promise<boolean> => {
    console.log(`Simulating application for ${job.title} at ${job.company}`);
    // This function remains a simulation, as real applications are not possible.

    const prompt = `Based on this resume:\n\n${resumeText}\n\nAnd this job description:\n\n${job.description}\n\nGenerate a single, compelling sentence for a cover letter.`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const coverLetterSnippet = response.text;
        console.log("Generated cover letter snippet:", coverLetterSnippet);
        
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
        
        return Math.random() < 0.9;
    } catch (error) {
        console.error("Error during simulated application:", error);
        return false;
    }
};