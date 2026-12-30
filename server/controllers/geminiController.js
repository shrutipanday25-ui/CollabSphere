
const generateAIResponse = async (prompt) => {
  let timeoutId;

  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key is missing.');
    }

    const { GoogleGenAI } = await import('@google/genai');

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    console.log('Gemini request started...');

    const response = await Promise.race([
      ai.interactions.create({
        model: 'gemini-3.8-flash',
        input: prompt
      }),

      new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error('Gemini API request timed out after 60 seconds.'));
        }, 60000);
      })
    ]);

    if (!response || !response.output_text) {
      throw new Error('Gemini returned an empty response.');
    }

    console.log('Gemini response received successfully.');

    return response.output_text;

  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw error;

  } finally {
    clearTimeout(timeoutId);
  }
};

const explainCode = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({
        message: 'Code is required.'
      });
    }

    const prompt = `
Explain the following code in simple language.

Instructions:
1. Explain what the code does.
2. Explain it step by step.
3. Explain important functions and variables.
4. Use beginner-friendly language.
5. Do not invent anything that is not present in the code.
6. Keep the explanation clear and easy to understand.
7. Avoid emojis and decorative symbols.

Code:
${code}
`;

    const result = await generateAIResponse(prompt);

    return res.status(200).json({
      message: 'Code explained successfully.',
      explanation: result
    });

  } catch (error) {
    console.error('Explain Code Error:', error);

    return res.status(500).json({
      message: 'Error explaining code.',
      error: error.message
    });
  }
};

const generateDocs = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: 'Content is required.'
      });
    }

    const prompt = `
Generate clear and structured technical documentation
for the following content.

Instructions:
1. Explain only the information provided.
2. Do not invent functions, features or API endpoints.
3. Use simple and professional language.
4. Organize the documentation with clear headings.
5. Explain important functions and their purpose.
6. Avoid emojis, HTML tags and decorative symbols.
7. Keep the documentation concise and readable.

Content:
${content}
`;

    const result = await generateAIResponse(prompt);

    return res.status(200).json({
      message: 'Documentation generated successfully.',
      documentation: result
    });

  } catch (error) {
    console.error('Generate Docs Error:', error);

    return res.status(500).json({
      message: 'Error generating documentation.',
      error: error.message
    });
  }
};

const generateReadme = async (req, res) => {
  try {
    const {
      projectName,
      description,
      technologies
    } = req.body;

    if (!projectName || !description) {
      return res.status(400).json({
        message: 'Project name and description are required.'
      });
    }

    const prompt = `
You are a professional technical documentation writer.

Create a complete and professional README.md
for the following project.

PROJECT DETAILS:

Project Name: ${projectName}

Description: ${description}

Technologies: ${technologies || 'Not specified'}


ACTUAL PROJECT FEATURES:

1. User Authentication
- User registration and login.
- Password encryption using bcrypt.
- JWT-based authentication.

2. Project Management
- Create and view projects.
- Project owners can add team members using email.

3. Notes Management
- Create, view, edit and delete project notes.

4. AI Assistant
- Explain Code.
- Generate Technical Documentation.
- Generate README files.

5. File Management
- Upload project files.
- View and download uploaded files.

6. Project Analytics
- View notes created.
- View files uploaded.
- View team member contributions.

7. Share Project
- Generate a public project sharing link.
- View shared project information without editing.

8. Dashboard
- View project statistics.
- View recent project activities.


STRICT INSTRUCTIONS:

1. Use only the project details and features provided.
2. Do not invent additional features.
3. Do not add technologies that are not supplied.
4. Do not invent API endpoints, URLs or scripts.
5. Do not claim real-time collaboration.
6. Do not add a License section.
7. Do not use HTML tags, emojis or badges.
8. Use simple Markdown headings and bullet points.
9. Write clear and professional English.
10. Do not add an introduction outside the README.


README STRUCTURE:

# Project Name

## Description

## Features

## Technologies Used

## Project Modules

## Installation

Write installation instructions only if they are known.
Otherwise write "Installation instructions are not provided."

## Usage

Explain the main modules and their purpose.

Return only README content.
`;

    const result = await generateAIResponse(prompt);

    return res.status(200).json({
      message: 'README generated successfully.',
      readme: result
    });

  } catch (error) {
    console.error('Generate README Error:', error);

    return res.status(500).json({
      message: 'Error generating README.',
      error: error.message
    });
  }
};

module.exports = {
  explainCode,
  generateDocs,
  generateReadme
};
