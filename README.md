# Smart Nutrition Analyzer (Next.js + Material UI)

This is a modern frontend conversion of the Health Care Chatbot, built with Next.js 14, Material UI, and Google Gemini AI.

## Features

- **Analyze Food Image**: Upload food photos to get detailed nutritional breakdowns (Calories, Macros, Vitamins).
- **Meal Planner**: Generate custom meal plans based on your calorie and macro preferences.
- **BMI Calculator**: Calculate BMI with a visual gauge and get AI-powered health advice.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI Library**: Material UI (MUI) v5
- **AI**: Google Gemini Pro & Vision (via `@google/generative-ai`)
- **Styling**: Emotion (MUI default)
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Google Gemini API Key

### Installation

1.  Navigate to the project directory:
    ```bash
    cd health-app-nextjs
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Set up environment variables:
    - Create a `.env.local` file in the root directory.
    - Add your Google API Key:
      ```env
      GOOGLE_API_KEY=your_api_key_here
      ```

4.  Run the development server:
    ```bash
    npm run dev
    ```

5.  Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploying to Vercel

1.  Push this code to a GitHub repository.
2.  Go to [Vercel](https://vercel.com) and sign in.
3.  Click "Add New..." -> "Project".
4.  Import your GitHub repository.
5.  In the "Environment Variables" section, add:
    - `GOOGLE_API_KEY`: Your Gemini API Key.
6.  Click "Deploy".

## Project Structure

- `app/`: Next.js App Router pages and API routes.
  - `api/`: Backend logic for Gemini integration (replaces Python backend).
  - `page.tsx`: Main dashboard with tabs.
- `components/`: Reusable React components (FoodAnalyzer, MealPlanner, BMICalculator).
- `lib/`: Utility functions (Gemini client).
