# AI Clip Studio

An AI-assisted short video creation frontend built with React and Vite.

## Features

- Video URL input
- Spoken language selection
- Automatic language detection option
- Custom clip duration
- Six caption style presets
- Caption position customization
- Font size customization
- Text outline and shadow controls
- 9:16 preview
- Generated clip results section
- Backend API integration

## Requirements

- Node.js 20 or later
- npm

## Installation

Clone the repository:

git clone https://github.com/YOUR-USERNAME/ai-clip-studio.git

Navigate into the folder:

cd ai-clip-studio

Install dependencies:

npm install

Start development server:

npm run dev

## Build

npm run build

The production files will be generated inside the dist folder.

## Backend Configuration

Create an environment variable:

VITE_API_URL=https://YOUR-BACKEND-URL

The frontend sends a POST request to:

/api/analyze

Example request:

{
  "url": "https://example.com/video",
  "language": "auto",
  "duration": "30-60",
  "captionStyle": "viral",
  "position": "bottom",
  "fontSize": 32,
  "outline": true,
  "shadow": true
}

Expected response:

{
  "message": "Processing completed",
  "clips": [
    {
      "id": "clip-001",
      "title": "Example highlight",
      "duration": "45 seconds",
      "download_url": "https://example.com/clip.mp4"
    }
  ]
}

## Deployment

This project can be deployed using GitHub Pages.

Configure Vite's base path to match your repository name before deployment.

## Important

This repository contains the frontend only.

Actual video analysis, speech recognition, highlight detection,
caption generation and video rendering require a working backend.

Only process videos you own or are authorised to use.
