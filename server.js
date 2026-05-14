const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenAI } = require('@google/genai');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'YOUR_KEY_HERE' });

app.post('/api/generate', async (req, res) => {
    const { name, role, company, skills } = req.body;

    if (!name || !role || !company || !skills) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // Phase 1 Data Simulation fallback if API Key is not configured
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_KEY_HERE') {
        console.log('API Key not configured. Using Phase 1 Data Simulation.');

        // Simulate latency
        await new Promise(resolve => setTimeout(resolve, 2000));

        const simulatedResponse = `Dear Hiring Manager at ${company},\n\n` +
            `I am writing to express my strong interest in the ${role} position. ` +
            `As a professional named ${name}, I have developed a robust skill set including ${skills}. ` +
            `I am confident that my background aligns perfectly with the requirements of this role and that I can make an immediate positive impact at ${company}.\n\n` +
            `Thank you for your time and consideration.\n\n` +
            `Sincerely,\n${name}`;

        return res.json({ coverLetter: simulatedResponse });
    }

    // Phase 2 LLM Integration
    try {
        const prompt = `You are an expert career coach and professional copywriter. 
Write a tailored, professional, and compelling cover letter for the following scenario:
Candidate Name: ${name}
Target Job Role: ${role}
Target Company: ${company}
Key Skills: ${skills}

The cover letter should be well-structured, engaging, and highlight how the candidate's skills make them a perfect fit for the role. Do not include any placeholder brackets like [Date] or [Company Address], just output the letter content directly so it's ready to use.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        res.json({ coverLetter: response.text });
    } catch (error) {
        console.error('Error generating cover letter:', error);
        res.status(500).json({ error: 'Failed to generate cover letter. Ensure your API key is valid.' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
