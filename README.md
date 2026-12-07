# MindBridge AI

### AI-Powered Mental Wellness and Support Platform

MindBridge AI is a mental wellness support platform designed to make emotional support and access to helpful resources more approachable.

The platform provides an interactive space where users can explore mental wellness tools, track their moods, and access support resources.

## Key Features

* **AI Support:** Interactive conversational support interface.
* **Mood Tracking:** Record and monitor emotional wellbeing.
* **Calm Corner:** Guided breathing exercises and grounding activities.
* **Emergency Help:** Dedicated emergency support information.
* **Emergency Contacts:** Save an emergency contact for quick reference.
* **Professional Support:** Explore options for finding professional assistance.

## WebMCP (Experimental)

When the browser provides `navigator.modelContext.registerTool`, MindBridge registers tools for navigating its pages, starting or stopping the Calm Corner breathing exercise, and drafting a message in the AI Support composer. The draft is never submitted by the tool; the user reviews and sends it through the normal interface. Emergency calling and contacting a trusted person are not exposed as agent actions.

WebMCP is an experimental browser API and is not available in every browser or configuration. Use a browser and AI agent that support WebMCP, and follow the current [Chrome WebMCP early preview guidance](https://developer.chrome.com/blog/webmcp-epp). The existing website controls continue to work when WebMCP is unavailable. These browser tools are separate from the backend's USSD endpoints and do not create an MCP server.

## Technologies Used

* React
* JavaScript
* CSS
* Vite
* Browser Local Storage

## Getting Started

### Prerequisites

* Node.js
* npm

### Installation

Clone the repository:

```bash
git clone https://github.com/Winniecodes254/mindbridge-ai.git
```

Navigate into the project:

```bash
cd mindbridge-ai
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Project Purpose

MindBridge AI explores how technology can help make mental wellness resources more accessible and approachable.

It is not a substitute for professional mental healthcare or emergency services.

## Developer

**Winnie Achieng**

Computer Science Student | Software Developer

* GitHub: https://github.com/Winniecodes254
* LinkedIn: https://www.linkedin.com/in/winnie-achieng-ab3530374
