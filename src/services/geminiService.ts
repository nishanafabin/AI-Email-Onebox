import { EmailDocument } from '../models/EmailDocument';

interface GeminiResponse {
  category: 'Interested' | 'Meeting Booked' | 'Not Interested' | 'Spam' | 'Out of Office';
}

export class GeminiService {
  private apiKey: string;
  private apiUrl: string;

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY!;
    this.apiUrl = process.env.GEMINI_API_URL || 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
  }

  async categorizeEmail(email: EmailDocument): Promise<string> {
    const systemInstruction = "You are an expert email classifier. Your task is to analyze the provided email text and categorize it into one of the following labels: Interested, Meeting Booked, Not Interested, Spam, or Out of Office.";
    
    const emailText = `Subject: ${email.subject}\nFrom: ${email.from}\nBody: ${email.body}`;
    
    const requestBody = {
      contents: [{
        parts: [{
          text: `${systemInstruction}\n\nEmail to classify:\n${emailText}`
        }]
      }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            category: {
              type: "STRING",
              enum: ["Interested", "Meeting Booked", "Not Interested", "Spam", "Out of Office"]
            }
          },
          required: ["category"]
        }
      }
    };

    try {
      const response = await this.makeRequestWithRetry(requestBody);
      const result: GeminiResponse = JSON.parse(response.candidates[0].content.parts[0].text);
      return result.category;
    } catch (error) {
      console.error('Gemini API error:', error);
      return 'Uncategorized';
    }
  }

  private async makeRequestWithRetry(requestBody: any, maxRetries = 3): Promise<any> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
      } catch (error) {
        console.error(`Attempt ${attempt} failed:`, error);
        
        if (attempt === maxRetries) {
          throw error;
        }

        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}