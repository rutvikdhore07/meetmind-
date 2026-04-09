// // server/src/config/gemini.js
// // Google Gemini is FREE — get your key at aistudio.google.com/app/apikey
// import { GoogleGenerativeAI } from '@google/generative-ai';

// if (!process.env.GEMINI_API_KEY) {
//   console.warn('⚠️  GEMINI_API_KEY not set — AI analysis will fail. Get a free key at aistudio.google.com');
// }

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// // gemini-1.5-flash is FREE and very fast
// // export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
// export const geminiModel = genAI.getGenerativeModel({
//   model: "gemini-2.5-flash" 
// });

// export default genAI;

import { GoogleGenerativeAI } from '@google/generative-ai';

if (!process.env.GEMINI_API_KEY) {
  console.warn('⚠️ GEMINI_API_KEY not set');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ✅ THIS MODEL WORKS WITH YOUR ACCOUNT
export const geminiModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash'
});

export default genAI;