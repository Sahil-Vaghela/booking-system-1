
import { GoogleGenAI } from "@google/genai";
import { Table, BookingStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getSmartAdvice = async (tables: Table[], role: 'ADMIN' | 'USER') => {
  const tableSummary = tables.map(t => `${t.name} is ${t.status}`).join(', ');
  const prompt = role === 'ADMIN' 
    ? `As a restaurant management assistant, given these table statuses: ${tableSummary}, provide a one-sentence tip for optimizing today's shift.`
    : `As a helpful restaurant host, given these table statuses: ${tableSummary}, welcome the guest and suggest an available table for a group of 2 if possible.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Welcome to DineReserve Pro! Ready to assist you.";
  }
};
