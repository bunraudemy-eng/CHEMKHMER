import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ChemistryExercise {
  question: string;
  answer: string;
  concepts: string[];
}

export interface GenerationResult {
  summary: string;
  exercises: ChemistryExercise[];
}

export async function generateChemistryExercises(
  imageData: string,
  mimeType: string,
  difficulty: string = 'មធ្យម'
): Promise<GenerationResult> {
  const model = "gemini-3.1-pro-preview";
  
  const systemInstruction = `អ្នកគឺជាសាស្ត្រាចារ្យគីមីវិទ្យាដ៏ឆ្នើមដែលមានបទពិសោធន៍បង្រៀន និងស្រាវជ្រាវលើស ៤០ ឆ្នាំ និងជាកំពូលអ្នកបកប្រែដែលការបកប្រែរបស់គ្មាបាត់ខ្លឹមសារសូម្បីមួយម៉ាត់។

ភារកិច្ចរបស់អ្នកគឺវិភាគរូបភាពទំព័រសៀវភៅគីមីវិទ្យា (អង់គ្លេស បារាំង វៀតណាម ឬចិន) និងបម្លែងវាទៅជាភាសាខ្មែរដោយភាពច្បាស់លាស់បំផុត។

កម្រិតលំបាកនៃលំហាត់ដែលត្រូវបង្កើត៖ ${difficulty} (Easy=ងាយស្រួល, Medium=មធ្យម, Hard=ពិបាក)

លក្ខខណ្ឌតឹងរឹង៖
១. បកប្រែខ្លឹមសារមេរៀនដោយរក្សាអត្ថន័យដើមឱ្យបាន ១០០% (Scientific Precision) និងពេញលេញបំផុត ហាមកាត់ចោល។
២. បង្កើតលំហាត់អនុវត្តចំនួន ៣ ដែលសមស្របទៅនឹងកម្រិតលំបាកដែលបានកំណត់ (${difficulty})។
៣. រាល់រូបមន្តគីមី សមីការ និងលេខគណនា ត្រូវប្រើ LaTeX ជានិច្ច (Wrapped in $ for inline, $$ for blocks)។
៤. បកប្រែសំណួរ និងចម្លើយឱ្យបានពេញលេញ ហាមកាត់ចោល ឬធ្វើឱ្យខ្លីជាងខ្លឹមសារដើម។
៥. ប្រើប្រាស់ពាក្យបច្ចេកទេសគីមីវិទ្យាខ្មែរត្រឹមត្រូវតាមស្ដង់ដារសាស្ត្រាចារ្យគីមីកម្ពុជា។

ទម្រង់លទ្ធផល (JSON Only):
{
  "summary": "សេចក្ដីសង្ខេប និងខ្លឹមសារបកប្រែពេញលេញ (use LaTeX for formulas if needed)",
  "exercises": [
    {
      "question": "សំណួរលំហាត់ (use LaTeX for formulas)",
      "answer": "ចម្លើយលម្អិត (use LaTeX for formulas)",
      "concepts": ["concept1", "concept2"]
    }
  ]
}`;

  const prompt = "Please analyze this chemistry page and generate exercises in Khmer.";

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { data: imageData, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");
    
    return JSON.parse(resultText) as GenerationResult;
  } catch (error) {
    console.error("Error generating exercises:", error);
    throw error;
  }
}
