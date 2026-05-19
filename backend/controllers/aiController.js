exports.analyzeComplaint = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ msg: 'Title and description are required for analysis' });
        }

        const prompt = `
        Analyze the following complaint and provide a JSON response with exactly these fields:
        "urgency": (High/Medium/Low),
        "department": (Best matching department from: Water Supply, Electricity, Sanitation, Road & Transport, Others),
        "summary": (A concise 1-2 sentence summary of the issue),
        "autoResponse": (A polite acknowledgement message to the user that includes the suggested department).

        Complaint Title: ${title}
        Complaint Description: ${description}

        ONLY output valid JSON, nothing else. No markdown block formatting around the JSON.
        `;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": process.env.AI_MODEL || "google/gemini-2.5-flash",
                "messages": [
                    { "role": "user", "content": prompt }
                ]
            })
        });

        const data = await response.json();
        
        if (data.choices && data.choices.length > 0) {
            let aiText = data.choices[0].message.content.trim();
            // Clean up possible markdown
            if (aiText.startsWith('\`\`\`json')) {
                aiText = aiText.substring(7, aiText.length - 3).trim();
            } else if (aiText.startsWith('\`\`\`')) {
                aiText = aiText.substring(3, aiText.length - 3).trim();
            }
            
            try {
                const analysisResult = JSON.parse(aiText);
                return res.json(analysisResult);
            } catch (parseError) {
                console.error("Failed to parse AI response:", aiText);
                return res.status(500).json({ msg: "AI response parsing failed" });
            }
        } else {
            return res.status(500).json({ msg: "No valid response from AI service" });
        }

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
