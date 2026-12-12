# MindBridge AI 🧠💚
### A Mental Wellness & Emotional Support Platform

MindBridge AI is a mental wellness platform designed to make emotional support, self-care tools, and access to professional resources more approachable.

The platform combines an AI-powered wellness companion, calming activities, mood tracking, emergency resources, and professional support features in one accessible application.

> **Our mission:** Make emotional wellness support easier to access, more welcoming, and less intimidating.

---

## ✨ Features

### 🤖 AI Wellness Companion
- Conversational emotional wellness support.
- AI-powered responses using Google's Gemini API.
- Support for stress management, relationships, personal growth, motivation, and everyday challenges.
- Responses designed to encourage users without diagnosing medical conditions.

### 🌈 Mood Tracking
- Record and monitor emotional check-ins.
- View mood statistics.
- Explore emotional patterns over time.

**Note:** The current `/mood-stats` endpoint uses temporary in-memory data. Statistics reset when the backend restarts.

### 🧘 Calm Corner
A collection of self-care activities designed to encourage relaxation and mindfulness.

- Guided breathing exercises.
- Grounding activities.
- The 5-4-3-2-1 technique.
- Short mental breaks.

### 🚨 Emergency Support
- Emergency assistance information.
- Emergency contact features.
- Access to professional support resources.

For emergencies in Kenya, users are directed to call **999 or 112**.

### 👥 Professional Support
A space designed to help users explore professional mental health support and available resources.

### 📱 USSD Wellness Support
The backend includes a USSD endpoint that provides a menu-based wellness experience.

Users can access options for:
- Mood selection.
- Stress support.
- Wellness tips.
- Professional help.
- Emergency support.

### 🌐 WebMCP Integration (Experimental)
MindBridge AI includes experimental WebMCP functionality for compatible browsers.

Registered browser tools support selected interactions, including:
- Navigating application pages.
- Starting and stopping Calm Corner breathing exercises.
- Drafting messages in the AI Support composer.

Messages are not automatically submitted. Users review and send them themselves.

Emergency calls and contacting trusted people are not exposed as agent actions.

---

## 🛠️ Technologies Used

### Frontend
- React
- JavaScript
- CSS
- Vite
- Recharts
- Browser Local Storage
- WebMCP integration

### Backend
- Node.js
- Express.js
- MySQL
- MySQL2
- JSON Web Tokens (JWT)
- bcryptjs
- Helmet
- Express Rate Limit
- Google Gemini API

---

## 🏗️ Project Structure

```text
mindbridge-ai/
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── assets/
│   └── ...
│
├── backend/
│   ├── routes/
│   │   ├── auth.js
│   │   └── mood.js
│   ├── server.js
│   └── package.json
│
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MySQL Server
- Git
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Winniecodes254/mindbridge-ai.git
```

### 2. Navigate to the Project

```bash
cd mindbridge-ai
```

### 3. Install Frontend Dependencies

```bash
npm install
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Configure Environment Variables

Create or configure the backend `.env` file using the environment variable names required by the backend configuration.

Configure the necessary database connection, authentication, and Gemini API credentials.

**Important:** Never commit `.env` files, API keys, database passwords, or authentication secrets to GitHub.

### 6. Start the Backend

From the `backend` directory:

```bash
node server.js
```

The backend uses port `3001` by default unless another port is configured.

### 7. Start the Frontend

Open another terminal, navigate to the project root, and run:

```bash
npm run dev
```

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

---

## 🔌 Backend API

The backend provides several application endpoints, including:

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth` | Various | Authentication routes |
| `/api/moods` | Various | Mood-related routes |
| `/chat` | POST | AI wellness conversation |
| `/mood-stats` | GET | Mood statistics |
| `/ussd` | POST | USSD wellness menu |

The chat endpoint processes recent conversation messages and uses Google's Gemini API to generate wellness-focused responses.

---

## 🔐 Security & Responsible AI

MindBridge AI is designed as a supportive wellness companion, not a replacement for professional healthcare.

The application incorporates:
- Password hashing.
- JWT-based authentication.
- Security middleware.
- Request rate limiting.
- Restricted AI response instructions.
- Environment-based secret management.

The AI companion does not provide medical diagnoses or claim to replace professional therapy.

---

## 🎯 Project Goals

MindBridge AI aims to:

- Make emotional wellness support more accessible.
- Encourage healthy self-care habits.
- Provide approachable digital wellness resources.
- Explore responsible AI applications in mental wellness.
- Support access to professional and emergency resources.

---

## 👩🏽‍💻 Developer

**Winnie Achieng**  
Computer Science Student | Software Developer

- GitHub: https://github.com/Winniecodes254
- LinkedIn: https://www.linkedin.com/in/winnie-achieng-ab3530374

---

## 💚 A Note

Mental wellness matters. Everyone deserves a safe space to seek support, learn about themselves, and take small steps toward feeling better.

**MindBridge AI — Bridging the gap between technology and emotional wellness.**