# PhysicsAI Validate

PhysicsAI Validate is an AI-powered web application that helps physics researchers validate findings by analyzing papers and simulating experiments.

## Features

- **Automated Paper Analysis**: Upload a physics research paper (PDF) and receive an AI-generated summary highlighting key methodologies, experimental setups, and results.
- **Simulated Experiment Reproduction**: Based on the analyzed paper's methodology, the platform will offer to run a simulation to independently verify reported experimental outcomes.
- **Automated Validation Reporting**: Generates comprehensive reports detailing the paper analysis findings and the results of the simulated experiment reproduction.

## Tech Stack

- **Frontend**: React, Tailwind CSS
- **Backend**: Supabase (Auth, Database)
- **AI**: OpenAI API
- **Storage**: Pinata IPFS
- **PDF Processing**: PDF.js

## Getting Started

### Prerequisites

- Node.js (v16+)
- npm or yarn
- Supabase account
- OpenAI API key
- Pinata API key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/physicsai-validate.git
   cd physicsai-validate
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env` file based on `.env.example` and fill in your API keys:
   ```bash
   cp .env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
physicsai-validate/
├── public/              # Static assets
├── src/
│   ├── components/      # React components
│   │   ├── auth/        # Authentication components
│   │   ├── common/      # Common UI components
│   │   ├── dashboard/   # Dashboard components
│   │   └── subscription/# Subscription components
│   ├── contexts/        # React contexts
│   ├── lib/             # Library integrations
│   ├── routes/          # Application routes
│   ├── services/        # API services
│   ├── utils/           # Utility functions
│   ├── App.jsx          # Main application component
│   ├── index.css        # Global styles
│   └── main.jsx         # Application entry point
├── .env.example         # Example environment variables
├── index.html           # HTML template
├── package.json         # Project dependencies
├── tailwind.config.js   # Tailwind CSS configuration
└── vite.config.js       # Vite configuration
```

## Data Model

### User
- userId
- email
- subscriptionTier
- createdAt

### Paper
- paperId
- userId
- title
- url
- uploadDate
- analysisResult

### ValidationRun
- validationRunId
- paperId
- simulationParameters
- simulationResult
- reportUrl
- runDate
- status

## API Integrations

### OpenAI
Used for Natural Language Processing (NLP) to analyze research papers, extract methodologies, key results, and generate summaries.

### Pinata
Used for storing uploaded research papers (PDFs) and generated validation reports in a decentralized manner.

### Supabase
Used for user authentication and database operations.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- [OpenAI](https://openai.com/) for providing the AI capabilities
- [Supabase](https://supabase.io/) for the backend infrastructure
- [Pinata](https://pinata.cloud/) for IPFS storage
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Lucide Icons](https://lucide.dev/) for icons

