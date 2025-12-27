import { GoogleGenAI, Chat, Modality } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize client
const ai = new GoogleGenAI({ apiKey });

// Cache the chat session
let chatSession: Chat | null = null;

export const startInterviewSession = async (jobTitle: string, level: string, company: string): Promise<string> => {
    try {
        // Optimistic Start: Pre-calculate the intro to avoid LLM latency on the first turn.
        // This makes the "Start" action feel instant.
        const introText = `Hello! I'm your AI interviewer for the ${level} ${jobTitle} role${company ? ` at ${company}` : ''}. Let's jump right in. Could you please tell me a little about yourself and your background?`;

        chatSession = ai.chats.create({
            model: 'gemini-3-flash-preview',
            config: {
                systemInstruction: `You are an expert technical interviewer conducting a mock interview for a ${level} ${jobTitle} position${company ? ` at ${company}` : ''}. 
                
                Your Goal: Assess the candidate's skills, experience, and cultural fit.
                
                Guidelines:
                1. Keep your responses concise (under 100 words) to allow for a natural conversation flow.
                2. Do not provide feedback yet, just conduct the interview.
                3. Dig deeper if the answer is vague (follow-up questions).
                4. Cover a mix of behavioral and technical questions relevant to the role.
                
                Current Context: You have already introduced yourself and asked the candidate to introduce themselves. The interview has begun.`,
            },
            history: [
                {
                    role: 'user',
                    parts: [{ text: "Start the interview." }]
                },
                {
                    role: 'model',
                    parts: [{ text: introText }]
                }
            ]
        });

        // Return the intro text immediately (no await sendMessage)
        return introText;
    } catch (error) {
        console.error("Error starting session:", error);
        return "System error: Could not start interview session. Please check your API key.";
    }
};

export const sendInterviewMessage = async (message: string): Promise<string> => {
    if (!chatSession) {
        return "Error: Session not started.";
    }
    try {
        const response = await chatSession.sendMessage({ message });
        return response.text || "I didn't catch that. Could you repeat?";
    } catch (error) {
        console.error("Error sending message:", error);
        return "I'm having trouble connecting to the server. Please try again.";
    }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
    if (!text || !text.trim()) return null;

    try {
        // Sanitize text: Remove markdown formatting which might confuse TTS
        // Also limit length to prevent timeout/errors on very long responses
        const cleanText = text.replace(/[*#_`]/g, '').trim().slice(0, 1000);
        
        if (!cleanText) return null;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: cleanText }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Puck' },
                    },
                },
            },
        });
        return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (error) {
        // Log specifically to help debugging
        console.error("TTS generation failed:", error);
        return null;
    }
};

export const getCopilotHint = async (fullTranscript: string, recentContext: string, resume: string = "", jobDescription: string = ""): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Act as a highly specific Real-time Interview Copilot.
            
            INPUT CONTEXT:
            RESUME: ${resume ? `"${resume.slice(0, 15000)}"` : "Not provided"}
            JOB DESCRIPTION (JD): ${jobDescription ? `"${jobDescription.slice(0, 5000)}"` : "Not provided"}
            
            TRANSCRIPT HISTORY: "${fullTranscript.slice(-2000)}"
            LATEST SPEECH: "${recentContext}"

            YOUR MISSION:
            Analyze the "LATEST SPEECH" immediately to determine the interviewer's intent.

            CRITICAL INSTRUCTION:
            You MUST explicitly reference exact phrases or keywords from BOTH the "RESUME" and "JOB DESCRIPTION" to create a bridge between the candidate's experience and the role requirements.

            IF INTERVIEWER IS ASKING A QUESTION:
            Generate 3 strategic talking points.
            1. IDENTIFY: A key requirement/skill from the JD related to the question.
            2. MATCH: An exact project, metric, or skill from the Resume.
            3. SYNTHESIZE: Create a bullet point linking them using the exact keywords.

            Examples:
            - Question: "Do you have experience with high traffic?"
            - Hint: "• Discuss your '50k daily users' scaling project to address the JD's 'High Volume Systems' requirement."
            
            - Question: "Tell me about a challenge."
            - Hint: "• Mention the 'Database Migration' timeout issue to demonstrate 'Problem Solving' (JD Keyword)."

            IF CANDIDATE IS SPEAKING:
            Real-time fact check. Suggest a specific number, metric, or technology from the resume they should mention to strengthen their point.

            IF SILENCE/IRRELEVANT/GREETING:
            Output "Listening for questions..."

            FORMAT:
            Plain text. Bullets only. Max 50 words total. Concise. NO MARKDOWN.
            `,
        });
        return response.text || "Listening...";
    } catch (error) {
        console.error("Copilot error:", error);
        return "Listening...";
    }
};

export const optimizeResume = async (
    resumeText: string, 
    jobDescription: string,
    resumeFile?: { mimeType: string; data: string }
): Promise<string> => {
    try {
        const parts: any[] = [];

        // Add resume content (either file or text)
        if (resumeFile) {
            parts.push({
                inlineData: {
                    mimeType: resumeFile.mimeType,
                    data: resumeFile.data
                }
            });
            parts.push({
                text: "Above is the candidate's resume file."
            });
        } else {
            parts.push({
                text: `Here is the candidate's resume text:\n${resumeText}`
            });
        }

        // Add instructions and JD
        parts.push({
            text: `
            Act as an expert Resume Writer and ATS Optimizer.
            
            Here is the target job description:
            ${jobDescription}

            Please provide:
            1. An overall match score (0-100).
            2. A list of missing keywords.
            3. A rewritten version of the Professional Summary that targets this job.
            4. 3 specific bullet points from experience that should be improved, with suggestions.
            
            Output in Markdown format.`
        });

        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview', // Using Pro for deep reasoning and document understanding
            contents: { parts },
        });
        return response.text || "Could not generate analysis.";
    } catch (error) {
        console.error("Resume analysis failed", error);
        return "Error analyzing resume. Please ensure the input is valid.";
    }
};

export const generateInterviewQuestions = async (role: string, topic: string, difficulty: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Generate a list of 10 interview questions for a ${role} position.
            Focus topic: ${topic}
            Difficulty Level: ${difficulty}
            
            Format the output as a clear Markdown list. For each question, provide a brief (1 sentence) "What to look for" tip for the answer.`,
        });
        return response.text || "Could not generate questions.";
    } catch (error) {
        console.error("Question generation failed", error);
        return "Error generating questions. Please try again.";
    }
};

export const estimateSalary = async (
    role: string, 
    location: string, 
    experience: string,
    industry: string,
    education: string
): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Act as a Compensation Expert. Estimate the salary for a ${role} in ${location} with ${experience} experience.
            
            Detailed Context:
            - Industry: ${industry}
            - Education Level: ${education}
            
            Please provide:
            1. Estimated Base Salary Range.
            2. Potential Total Compensation (including bonus/equity).
            3. Market Demand rating (Low/Medium/High).
            4. Impact Analysis: How the specific Industry and Education level affects this estimate.
            5. 3 Negotiation Tips specific to this profile.
            
            Format as structured Markdown.`,
        });
        return response.text || "Could not generate salary estimate.";
    } catch (error) {
        console.error("Salary estimation failed", error);
        return "Error estimating salary. Please try again.";
    }
};

export const optimizeLinkedIn = async (currentProfile: string, targetRole: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Act as a LinkedIn Profile Expert. The user wants to optimize their profile for a ${targetRole} position.
            
            Current Profile Content:
            "${currentProfile}"
            
            Please provide:
            1. A punchy, keyword-rich Headline.
            2. A rewritten 'About' section (first person, engaging, professional).
            3. 5 Key Skills to add to the profile.
            4. Specific suggestions to improve the Experience descriptions.
            
            Format as Markdown.`,
        });
        return response.text || "Could not optimize profile.";
    } catch (error) {
        console.error("LinkedIn optimization failed", error);
        return "Error optimizing profile. Please try again.";
    }
};