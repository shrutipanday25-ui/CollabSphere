
const AIChat = require("../models/AIChat");
const Project = require("../models/Project");

const generateAIResponse = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing.");
  }

  const { GoogleGenAI } = await import("@google/genai");

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });

  const response = await ai.interactions.create({
    model: "gemini-3.8-flash",
    input: prompt
  });

  if (!response.output_text) {
    throw new Error("Gemini returned an empty response.");
  }

  return response.output_text;
};


// Check project membership
const checkProjectAccess = async (projectId, userId) => {
  return await Project.findOne({
    _id: projectId,
    "members.user": userId
  });
};


// Get project AI chat history
const getProjectAIChat = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await checkProjectAccess(
      projectId,
      req.user.id
    );

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied."
      });
    }

    const chat = await AIChat.findOne({
      project: projectId
    }).populate("messages.createdBy", "name email");

    res.status(200).json({
      message: "AI chat history fetched successfully.",
      messages: chat ? chat.messages : []
    });

  } catch (error) {
    console.error("Get AI Chat Error:", error);

    res.status(500).json({
      message: "Error fetching AI chat history.",
      error: error.message
    });
  }
};


// Generate AI response and save chat
const generateProjectAIResponse = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { type, input, projectName, description, technologies } = req.body;

    const project = await checkProjectAccess(
      projectId,
      req.user.id
    );

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied."
      });
    }

    if (!["explain", "docs", "readme"].includes(type)) {
      return res.status(400).json({
        message: "Invalid AI feature type."
      });
    }

    let prompt = "";
    let savedInput = "";

    if (type === "explain") {
      if (!input || !input.trim()) {
        return res.status(400).json({
          message: "Code is required."
        });
      }

      savedInput = input;

      prompt = `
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
${input}
`;
    }

    if (type === "docs") {
      if (!input || !input.trim()) {
        return res.status(400).json({
          message: "Content is required."
        });
      }

      savedInput = input;

      prompt = `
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
${input}
`;
    }

    if (type === "readme") {
      if (!projectName || !description) {
        return res.status(400).json({
          message: "Project name and description are required."
        });
      }

      savedInput = JSON.stringify({
        projectName,
        description,
        technologies: technologies || "Not specified"
      });

      prompt = `
You are a professional technical documentation writer.

Create a complete and professional README.md
for the following project.

PROJECT DETAILS:

Project Name: ${projectName}

Description: ${description}

Technologies: ${technologies || "Not specified"}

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
    }

    const result = await generateAIResponse(prompt);

    let chat = await AIChat.findOne({
      project: projectId
    });

    if (!chat) {
      chat = new AIChat({
        project: projectId,
        messages: []
      });
    }

    chat.messages.push({
      type,
      input: savedInput,
      response: result,
      createdBy: req.user.id
    });

    await chat.save();

    res.status(200).json({
      message: "AI response generated and saved successfully.",
      response: result
    });

  } catch (error) {
    console.error("Generate Project AI Error:", error);

    res.status(500).json({
      message: "Error generating AI response.",
      error: error.message
    });
  }
};

module.exports = {
  getProjectAIChat,
  generateProjectAIResponse
};
