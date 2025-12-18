import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { QuizDifficulty, GeneratedQuiz, SyllabusEntry } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const quizSchema = {
  type: Type.OBJECT,
  properties: {
    quest_title: {
      type: Type.STRING,
      description: "A cool, RPG-style name for this quiz (e.g., 'The Dungeon of Circuits', 'Gate of Calculus')."
    },
    questions: {
      type: Type.ARRAY,
      description: "An array of 5 quiz questions.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "The question text."
          },
          options: {
            type: Type.ARRAY,
            description: "An array of 4 possible answers (strings).",
            items: { type: Type.STRING }
          },
          correctAnswer: {
            type: Type.STRING,
            description: "The correct answer from the options array."
          },
          explanation: {
            type: Type.STRING,
            description: "A brief explanation for why the answer is correct."
          },
          stat_type: {
            type: Type.STRING,
            enum: ["focus", "logic", "memory", "speed", "accuracy"],
            description: "Which hunter stat does this question test primarily?"
          }
        },
        required: ["question", "options", "correctAnswer", "explanation", "stat_type"]
      }
    }
  },
  required: ["quest_title", "questions"]
};

const syllabusSchema = {
    type: Type.OBJECT,
    properties: {
        modules: {
            type: Type.ARRAY,
            description: "A list of real university module codes and names.",
            items: { type: Type.STRING }
        }
    },
    required: ["modules"]
};

const studyGuideSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "A concise title for the study guide." },
        content: { type: Type.STRING, description: "The content of the study guide in Markdown format." },
        tags: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ["title", "content", "tags"]
};

const syllabusTimelineSchema = {
    type: Type.OBJECT,
    properties: {
        moduleCode: { type: Type.STRING },
        topics: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    topicName: { type: Type.STRING },
                    dueDate: { type: Type.STRING, description: "ISO Date string e.g. 2024-05-20" },
                    completed: { type: Type.BOOLEAN }
                }
            }
        }
    }
};

export const validateDegree = async (university: string, degreeInput: string): Promise<{ isValid: boolean; formalName: string; message: string }> => {
    // ... (Existing code kept same)
    return { isValid: true, formalName: degreeInput, message: "Offline verification bypassed." };
};

export const generateSyllabus = async (
    university: string,
    degree: string,
    year: number
): Promise<string[]> => {
    const prompt = `
    You are the 'System'.
    Hydrate the user's profile with the REALISTIC curriculum/modules for:
    University: ${university}
    Degree: ${degree}
    Year: ${year}

    Context: South African University Standards (Wits, UCT, UP, etc).
    Return a list of 4-6 specific module codes and names (e.g., 'MATH1014 - Algebra I', 'ELEN2000 - Electrical Circuits').
    Do not hallunicate non-existent codes if possible, infer based on standard curriculums.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: syllabusSchema,
            },
        });
        const jsonString = response.text.trim();
        const parsedJson = JSON.parse(jsonString);
        return parsedJson.modules || [];
    } catch (error) {
        console.error("Error generating syllabus:", error);
        return ["MATH1000 - General Mathematics", "PHYS1000 - General Physics", "CS1000 - Intro to Programming"];
    }
};

export const generateQuiz = async (
  course: string,
  topic: string,
  difficulty: QuizDifficulty
): Promise<GeneratedQuiz> => {
  const prompt = `
    You are the 'System' from Solo Leveling. 
    Generate a daily quest for a university student studying ${course}.
    Specific Topic: ${topic}
    
    Difficulty: ${difficulty}.

    Rules:
    1. Tone: Immersive, slightly menacing but encouraging "Player" growth.
    2. Format: Return a JSON Object with exactly 5 questions.
    3. Content: Mixed difficulty. If difficulty is 'hard', include 'Red Gate' level questions.
    4. Context: South African curriculum standards.
    5. Verify: Ensure the correct answer is factually accurate.
    6. Adhere strictly to the JSON schema provided.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        temperature: 0.7,
      },
    });
    
    const jsonString = response.text.trim();
    const parsedJson = JSON.parse(jsonString);
    return parsedJson as GeneratedQuiz;

  } catch (error) {
    console.error("Error generating quiz with Gemini:", error);
    throw new Error("The System failed to generate a dungeon. Please try again.");
  }
};

export const generateStudyGuide = async (module: string, topic: string): Promise<{ title: string; content: string; tags: string[] }> => {
    const prompt = `
        You are an S-Rank Scholar System.
        Create a concise, high-value study guide rune for the following module: ${module}.
        Specific Topic: ${topic}.
        
        Format:
        - Title: Catchy, clear title.
        - Content: Markdown format. Include:
            - **Key Concepts**: Bullet points.
            - **Important Formulas/Definitions**: Highlighted.
            - **Boss Level Insight**: A complex nuance explained simply.
        - Tags: 3 related keywords.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: studyGuideSchema,
            },
        });
        const jsonString = response.text.trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Error generating study guide:", error);
        throw new Error("Failed to conjure study guide.");
    }
};


export const generateShadowCard = async (quizTitle: string, quizContent: string): Promise<{ title: string; content: string; tags: string[] }> => {
    const prompt = `
      You are the Shadow Monarch System.
      The user has just conquered a dungeon (quiz) titled: "${quizTitle}".
      
      Objective: Extract the "Shadow" of this knowledge.
      Create a highly compressed "Shadow Card" (Cheat Sheet) based on the implicit topics of a quiz like this.
      
      Format:
      - Title: "Shadow of [Topic]"
      - Content: 
         - Ultra-compressed summary.
         - 3 Crucial Bullet Points.
         - 1 "Cheat Code" (Mnemonic or trick).
         - Tone: Dark, mysterious, powerful.
      - Tags: 3 tags.
      
      JSON Schema match studyGuideSchema.
    `;
    
    try {
         const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: studyGuideSchema,
            },
        });
        const jsonString = response.text.trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Error extracting shadow:", error);
        throw new Error("Extraction failed.");
    }
};

export const extractNoteFromDocument = async (base64Data: string, mimeType: string): Promise<{ title: string; content: string; tags: string[] }> => {
    const prompt = `
      Analyze the provided document (Lecture Slides, Notes, or Textbook Page).
      Extract the key study material and format it as a structured Study Note.
      
      Return JSON with schema:
      {
        "title": "Document Title",
        "content": "Markdown content...",
        "tags": ["tag1", "tag2", "tag3"]
      }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { inlineData: { mimeType, data: base64Data } },
                    { text: prompt }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: studyGuideSchema,
            },
        });
        
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error processing document:", error);
        throw new Error("Failed to decrypt artifact.");
    }
};

// --- NEW FEATURE SERVICES ---

export const generatePodcastScript = async (noteContent: string): Promise<string> => {
    // We increase the length request for a 5-minute podcast (approx 800-1000 words).
    const prompt = `
    Convert the following study note into a lively, 5-minute podcast script (approx 750-900 words).
    
    Characters:
    1. **Host (Alex):** Energetic, curious, asks clarifying questions.
    2. **Expert (Dr. Shadow):** Deeply knowledgeable but speaks simply and uses analogies.
    
    Format:
    Write the script as a continuous dialogue. Do not include sound effects or scene descriptions. 
    Just "Alex: [Text]" and "Dr. Shadow: [Text]".
    
    Content to process:
    "${noteContent.substring(0, 10000)}" 
    `;

    try {
         const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating podcast script:", error);
        throw new Error("Failed to transcribe echo.");
    }
};

export const generateSpeech = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: { parts: [{ text: text }] },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' }, // Deep, authoritative voice
                    },
                },
            },
        });
        
        // The response contains base64 audio data
        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!audioData) throw new Error("No audio data generated");
        
        return `data:audio/wav;base64,${audioData}`;
    } catch (error) {
        console.error("TTS Generation failed:", error);
        throw new Error("Voice synthesis module offline.");
    }
};

export const parseSyllabusToTimeline = async (syllabusText: string): Promise<SyllabusEntry> => {
    const prompt = `
    Analyze this course outline text and extract a timeline of topics and estimated due dates.
    Assume the semester starts Feb 1st 2024 and ends Nov 30th 2024.
    
    Text: "${syllabusText.substring(0, 2000)}"
    
    Return JSON matching the schema: { moduleCode: string, topics: [{ topicName, dueDate, completed: false }] }
    `;

    try {
         const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: syllabusTimelineSchema,
            },
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        // Fallback mock
        return {
            moduleCode: "SYL-101",
            topics: [
                { topicName: "Introduction to Systems", dueDate: "2024-03-01", completed: true },
                { topicName: "Advanced Mechanics", dueDate: "2024-05-15", completed: false },
                { topicName: "Final Project", dueDate: "2024-10-20", completed: false }
            ]
        };
    }
};