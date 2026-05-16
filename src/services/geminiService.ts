import { GoogleGenAI, Type } from "@google/genai";
import Papa from "papaparse";
import axios from "axios";
import { NewsReport, NewsStory } from "../types";

const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vToRyXxHLzJb7vVwmIT1sX-6qVm95UnA38AheN0nsJXy73skTRv4nLsoAq9dun2smEJTvf5lM2rU7TC/pub?gid=0&single=true&output=csv";

export async function fetchSheetSources(): Promise<string[]> {
  try {
    const response = await axios.get(SHEET_URL);
    const results = Papa.parse(response.data, { header: true });
    // Assuming Column B is named 'URL' or similar. Let's look for a column that looks like a URL.
    const urls = results.data
      .map((row: any) => row.URL || row.url || Object.values(row)[1]) // Try common names or 2nd column
      .filter((url: any) => typeof url === 'string' && url.startsWith('http'));
    return urls as string[];
  } catch (error) {
    console.error("Error fetching sheet sources:", error);
    return [];
  }
}

export async function generateNewsReport(): Promise<NewsReport> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing");

  const ai = new GoogleGenAI({ apiKey });
  const sources = await fetchSheetSources();
  
  const prompt = `
    You are an expert news aggregator. Generate a comprehensive news report based on the following topics:
    1. Global Conflicts (War: Iran-US, Ukraine-Russia, Pakistan-Afghanistan, Israel-Gaza, China-Taiwan, etc.)
    2. Market Pulse (Fed meetings, policy changes, Currency, Crypto, Metals, Oil, Commodities, Bonds, Equity, Property)
    3. Tech & Innovation (AI, Software Development, Science, Technology, Social Media, Trending Dev News)

    Use the following sources as context if possible: ${sources.join(", ")}. 
    Also use Google Search to find the absolute latest breaking news from today.
    
    Requirements:
    - Select the top 15-20 most impactful stories.
    - Deduplicate information.
    - Categorize each story.
    - For each story, provide: Title, a 2-3 sentence summary, source name, valid original URL (prefer direct links from search results), a list of 3-4 key bullet points, a timestamp, and a highly relevant high-quality image URL (imageUrl).
    - If a direct image URL from the source isn't available, search for a high-quality relevant image that represents the story (e.g. from professional news sources or public repositories).
    - Ensure that the 'url' and 'imageUrl' provided for each story are complete, valid, and functional web links.
    - Also provide a 'marketSentiment' array with 3-5 items (e.g., "Crypto", "Equity", "Oil") and a value from -1 (bearish) to 1 (bullish).

    Return the data in a structured JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          stories: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                category: { type: Type.STRING, enum: ['Global Conflicts', 'Market Pulse', 'Tech & Innovation'] },
                source: { type: Type.STRING },
                url: { type: Type.STRING },
                imageUrl: { type: Type.STRING },
                timestamp: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['id', 'title', 'summary', 'category', 'source', 'url', 'imageUrl', 'timestamp', 'bullets']
            }
          },
          marketSentiment: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.NUMBER }
              },
              required: ['label', 'value']
            }
          }
        },
        required: ['stories', 'marketSentiment']
      }
    }
  });

  const report = JSON.parse(response.text);
  return {
    ...report,
    lastUpdated: new Date().toLocaleString()
  };
}
