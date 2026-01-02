# SmartSpend Tracker

An intelligent expense and subscription tracker that monitors due dates and drafts reminder emails using AI (Gemini).

## Features

- **Dashboard**: Visual summary of monthly spending, active subscriptions, and spending by category.
- **Expense Tracking**: Add, list, and delete expenses with details like amount, currency, frequency, and due date.
- **AI Categorization**: Automatically suggests categories for your expenses using Gemini AI.
- **Email Notifications**:
  - Automatically checks for expenses due within 3 days.
  - Uses AI to draft polite reminder emails.
  - Sends real emails via EmailJS.
- **Local Storage**: Persists data in the browser's local storage.

## Tech Stack

- React (TypeScript)
- Vite
- Tailwind CSS (via CDN)
- Recharts (Visualization)
- Google GenAI SDK (Gemini)
- EmailJS (Notifications)

## Setup

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set up Environment Variables**:
   - Create a `.env` file in the root.
   - Add your Gemini API Key:
     ```
     API_KEY=your_gemini_api_key_here
     ```
     *(Note: The EmailJS keys are currently hardcoded in `services/emailService.ts`. For production, consider moving them to environment variables as well.)*

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

5. **Build for Production**:
   ```bash
   npm run build
   ```

## Deployment

This project is configured for deployment on Vercel.
- The `vercel.json` handles client-side routing.
- The `package.json` includes the necessary build scripts.

## License

MIT
