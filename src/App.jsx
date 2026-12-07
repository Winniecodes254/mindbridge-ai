import { useState, useEffect } from "react";
import "./App.css";
import MindBridgeDashboard from "./components/MindBridgeDashboard";
import MoodCalendar from "./components/MoodCalendar";
import { useWebMCP } from "use-webmcp-tool";
import MindBridgeCompanion from "./components/MindBridgeCompanion";
export default function App() {
  const [activePage, setActivePage] = useState("Home");
    // AUTHENTICATION
  const [authUser, setAuthUser] = useState(() => {
    const savedUser = localStorage.getItem("mindbridge-user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [authToken, setAuthToken] = useState(() => {
    return localStorage.getItem("mindbridge-token") || null;
  });

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [savedContact, setSavedContact] = useState(null);
  const [chatMessage, setChatMessage] = useState("");
   const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
 const [conversations, setConversations] = useState(() => {
  const savedConversations = localStorage.getItem("mindbridge-conversations");

  if (savedConversations) {
    try {
      const parsed = JSON.parse(savedConversations);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      localStorage.removeItem("mindbridge-conversations");
    }
  }

  // Bring back the existing conversation if one was saved
  const oldMessages = localStorage.getItem("mindbridge-chat-history");

  let initialMessages = [
    {
      role: "assistant",
      text: "Hi 💗 Welcome to MindBridge. This is a safe place to pause, share what's on your mind, and explore supportive next steps. How are you feeling today?",
    },
  ];

  if (oldMessages) {
    try {
      initialMessages = JSON.parse(oldMessages);
    } catch {
      localStorage.removeItem("mindbridge-chat-history");
    }
  }

  return [
    {
      id: Date.now().toString(),
      title: "First conversation",
      messages: initialMessages,
      updatedAt: Date.now(),
    },
  ];
});
const motivationalMessages = [
  "A little progress is still progress. 💜",
  "You deserve the same kindness you give others. 🌷",
  "Your growth doesn't have to look like anyone else's. 🌱",
  "Take a breath. You're allowed to begin again. ✨",
  "One day at a time. You're doing better than you think. 💗"
];

const [motivationIndex, setMotivationIndex] = useState(0);

useEffect(() => {
  const interval = setInterval(() => {
    setMotivationIndex((previous) =>
      (previous + 1) % motivationalMessages.length
    );
  }, 5000);

  return () => clearInterval(interval);
}, []);
const [activeConversationId, setActiveConversationId] = useState(() => {
  return localStorage.getItem("mindbridge-active-conversation") || null;
});

const activeConversation =
  conversations.find((conversation) => conversation.id === activeConversationId) ||
  conversations[0];

const chatMessages = activeConversation?.messages || [];

const setChatMessages = (updatedMessages) => {
  setConversations((previousConversations) =>
    previousConversations.map((conversation) => {
      if (conversation.id !== activeConversation?.id) {
        return conversation;
      }

      const newMessages =
        typeof updatedMessages === "function"
          ? updatedMessages(conversation.messages)
          : updatedMessages;

      const firstUserMessage = newMessages.find(
        (message) => message.role === "user"
      );

      return {
        ...conversation,
        messages: newMessages,
        title: firstUserMessage
          ? firstUserMessage.text.slice(0, 30)
          : conversation.title,
        updatedAt: Date.now(),
      };
    })
  );
};
const deleteConversation = (conversationId) => {
  const remaining = conversations.filter(
    conversation => conversation.id !== conversationId
  );

  if (remaining.length === 0) {
    const newConversation = {
      id: Date.now().toString(),
      title: "New conversation",
      messages: [
        {
          role: "assistant",
          text: "Hi 💜 Welcome back to MindBridge. What's on your mind today?"
        }
      ],
      updatedAt: Date.now()
    };

    setConversations([newConversation]);
    setActiveConversationId(newConversation.id);
    return;
  }

  setConversations(remaining);

  if (activeConversationId === conversationId) {
    setActiveConversationId(remaining[0].id);
  }
};
useEffect(() => {
  localStorage.setItem(
    "mindbridge-conversations",
    JSON.stringify(conversations)
  );
}, [conversations]);

useEffect(() => {
  if (activeConversation) {
    localStorage.setItem(
      "mindbridge-active-conversation",
      activeConversation.id
    );
  }
}, [activeConversation]);

const [breathingActive, setBreathingActive] = useState(false);
const [breathingPhase, setBreathingPhase] = useState("Ready?");
const [breathingSeconds, setBreathingSeconds] = useState(60);
const [breathingRemaining, setBreathingRemaining] = useState(60);
useEffect(() => {
  if (!breathingActive) return;

  const startTime = Date.now();
  let phaseTimer;

  function updateBreathing() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const remaining = Math.max(0, breathingSeconds - elapsed);

    setBreathingRemaining(remaining);

    if (remaining === 0) {
      setBreathingActive(false);
      setBreathingPhase("Well done! 💗");
      return;
    }

    const phaseTime = elapsed % 8;

    if (phaseTime < 4) {
      setBreathingPhase("Breathe in gently");
    } else {
      setBreathingPhase("Breathe out slowly");
    }
  }

  updateBreathing();
  phaseTimer = setInterval(updateBreathing, 250);

  return () => clearInterval(phaseTimer);
}, [breathingActive, breathingSeconds]);

useEffect(() => {
  const modelContext = navigator.modelContext;
  if (!modelContext || typeof modelContext.registerTool !== "function") return;

  const tools = [
    {
      name: "navigate_mindbridge_page",
      description: "Open a page in the MindBridge mental wellness app.",
      inputSchema: {
        type: "object",
        properties: {
          page: {
            type: "string",
            enum: [
              "Home",
              "AI Support",
              "Calm Corner",
              "Emergency Help",
              "My Emergency Contact",
              "Find a Professional",
            ],
            description: "The MindBridge page to open.",
          },
        },
        required: ["page"],
      },
      execute: ({ page }) => {
        const validPages = [
          "Home",
          "AI Support",
          "Calm Corner",
          "Emergency Help",
          "My Emergency Contact",
          "Find a Professional",
        ];
        if (!validPages.includes(page)) return `Unknown MindBridge page: ${page}`;
        setActivePage(page);
        return `Opened ${page}.`;
      },
    },
    {
      name: "start_breathing_exercise",
      description: "Open Calm Corner and start its 60-second guided breathing exercise.",
      inputSchema: { type: "object", properties: {} },
      execute: () => {
        setActivePage("Calm Corner");
        setBreathingRemaining(breathingSeconds);
        setBreathingPhase("Get comfortable");
        setBreathingActive(true);
        return "The 60-second breathing exercise is now visible and running in Calm Corner. Breathe comfortably and stop if you feel unwell.";
      },
    },
    {
      name: "stop_breathing_exercise",
      description: "Stop the active breathing exercise and reset it.",
      inputSchema: { type: "object", properties: {} },
      execute: () => {
        setBreathingActive(false);
        setBreathingPhase("Ready?");
        setBreathingRemaining(breathingSeconds);
        return "The breathing exercise has stopped.";
      },
    },
    {
      name: "draft_support_message",
      description: "Place a message in the MindBridge support composer for the user to review. This does not send the message.",
      inputSchema: {
        type: "object",
        properties: {
          message: {
            type: "string",
            description: "A message for the user to review in the support composer.",
          },
        },
        required: ["message"],
      },
      execute: ({ message }) => {
        if (typeof message !== "string" || !message.trim()) {
          return "Provide a non-empty message to draft.";
        }
        if (message.length > 2000) return "The draft must be 2000 characters or fewer.";
        setActivePage("AI Support");
        setChatMessage(message);
        return "Draft added to the MindBridge support composer. It has not been sent; the user can review or edit it.";
      },
    },
  ];

  const registeredTools = [];
  for (const tool of tools) {
    modelContext.registerTool(tool);
    registeredTools.push(tool.name);
  }

  return () => {
    if (typeof modelContext.unregisterTool === "function") {
      registeredTools.forEach((name) => modelContext.unregisterTool(name));
    }
  };
}, [breathingSeconds]);
const pages = [
  "Home",
  "Dashboard",
  "AI Support",
  "Calm Corner",
  "Emergency Help",
  "My Emergency Contact",
  "Find a Professional",
];
// USER LOGIN
const handleLogin = async (event) => {
  event.preventDefault();
  setAuthError("");
  setAuthSuccess("");
  setAuthLoading(true);

  const form = new FormData(event.currentTarget);

  try {
    const response = await fetch("http://localhost:3001/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Login failed.");
    }

    localStorage.setItem("mindbridge-user", JSON.stringify(data.user));
    localStorage.setItem("mindbridge-token", data.token);

    setAuthUser(data.user);
    setAuthToken(data.token);
    setAuthSuccess("Welcome back to MindBridge!");
    setActivePage("Home");
  } catch (error) {
    setAuthError(error.message);
  } finally {
    setAuthLoading(false);
  }
};
// USER REGISTRATION
const handleRegister = async (event) => {
  event.preventDefault();
  const formElement = event.currentTarget;
  setAuthError("");
  setAuthSuccess("");
  setAuthLoading(true);

  const form = new FormData(event.currentTarget);

  try {
    const response = await fetch("http://localhost:3001/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: form.get("fullName"),
        email: form.get("email"),
        password: form.get("password"),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Registration failed.");
    }

    setAuthSuccess(data.message || "Account created successfully! Please log in.");
formElement.reset();    setActivePage("Login");
  } catch (error) {
    setAuthError(error.message);
  } finally {
    setAuthLoading(false);
  }
};
// USER LOGOUT
const handleLogout = () => {
  localStorage.removeItem("mindbridge-user");
  localStorage.removeItem("mindbridge-token");

  setAuthUser(null);
  setAuthToken(null);
  setAuthError("");
  setAuthSuccess("");
  setActivePage("Home");
};

  function saveContact(event) {
    event.preventDefault();

    if (!contactName.trim() || !contactPhone.trim()) {
      alert("Please enter the contact's name and phone number.");
      return;
    }

    setSavedContact({
      name: contactName.trim(),
      phone: contactPhone.trim(),
    });

    alert("Contact saved for this session.");
  }
  // Start voice input
function startVoiceInput() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Voice input is not supported. Please use Google Chrome.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-KE";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => setIsListening(true);

  recognition.onend = () => setIsListening(false);

  recognition.onerror = () => {
    setIsListening(false);
    alert("Microphone error. Please check your browser permissions.");
  };

  recognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript;
    setChatMessage(spokenText);
  };

  recognition.start();
}

// Read a response aloud
function speakResponse(text) {
  if (!("speechSynthesis" in window)) {
    alert("Voice playback is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();

const cleanText = text.replace(
  /[\p{Extended_Pictographic}\uFE0F]/gu,
  ""
);

const utterance = new SpeechSynthesisUtterance(cleanText);

const voices = window.speechSynthesis.getVoices();

const preferredVoice = voices.find(
  (voice) =>
    voice.lang.startsWith("en") &&
    /natural|google|microsoft/i.test(voice.name)
);

if (preferredVoice) {
  utterance.voice = preferredVoice;
}

utterance.lang = "en-US";
utterance.rate = 0.88;
utterance.pitch = 1.05;
utterance.volume = 1;
  utterance.onstart = () => setIsSpeaking(true);
  utterance.onend = () => setIsSpeaking(false);
  utterance.onerror = () => setIsSpeaking(false);

  window.speechSynthesis.speak(utterance);
}

// Stop voice playback
function stopSpeaking() {
  window.speechSynthesis.cancel();
  setIsSpeaking(false);
}
async function sendChatMessage(event) {
  event.preventDefault();

  const message = chatMessage.trim();
  if (!message) return;

  const userMessage = {
    role: "user",
    text: message,
  };

  setChatMessages((previous) => [
    ...previous,
    userMessage,
  ]);

  setChatMessage("");

  setIsTyping(true);

  try {
    const conversation = [
      ...chatMessages,
      userMessage,
    ].slice(-12).map((item) => ({
      role: item.role,
      content: item.text,
    }));

    const response = await fetch(
      "http://localhost:3001/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: conversation,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI request failed.");
    }

    const aiMessage = {
      role: "assistant",
      text: data.reply,
    };

    setChatMessages((previous) => [
      ...previous,
      aiMessage,
    ]);

  } catch (error) {
    console.error("MindBridge Chat Error:", error);

    setChatMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        text: "I'm sorry, I'm having trouble responding right now. Please try again in a moment. 💚",
      },
    ]);

  } finally {
    setIsTyping(false);
  }
}

  return (
    <div className="app-shell">
      <header className="navbar">
<button
  className="brand"
  onClick={() => setActivePage("Home")}
>
  <span className="brand-bear" aria-hidden="true">
    🧸
  </span>
  <span className="brand-name">MindBridge</span>
  <span className="brand-ai">AI</span>
</button>

        <nav className="nav-links" aria-label="Main navigation">
          {pages.map((page) => (
            <button
              key={page}
              className={activePage === page ? "nav-link active" : "nav-link"}
              onClick={() => setActivePage(page)}
            >
              {page === "My Emergency Contact"
                ? "Emergency Contact"
                : page}
            </button>
          ))}
               </nav>

        <div className="auth-nav">
          {authUser ? (
            <>
              <span className="auth-welcome">
                Hi, {authUser.fullName}
              </span>

              <button
                className="nav-link"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="nav-link"
                onClick={() => {
                  setAuthError("");
                  setAuthSuccess("");
                  setActivePage("Login");
                }}
              >
                Login
              </button>

              <button
                className="auth-register-button"
                onClick={() => {
                  setAuthError("");
                  setAuthSuccess("");
                  setActivePage("Register");
                }}
              >
                Create Account
              </button>
            </>
          )}
        </div>
      </header>

      <main>
                {/* LOGIN PAGE */}
        {activePage === "Login" && (
          <section className="auth-page">
            <div className="auth-card">
              <div className="auth-icon">💜</div>

              <h1>Welcome back</h1>
              <p>Sign in to continue your MindBridge journey.</p>

              {authError && (
                <div className="auth-alert error">
                  {authError}
                </div>
              )}

              {authSuccess && (
                <div className="auth-alert success">
                  {authSuccess}
                </div>
              )}

              <form className="auth-form" onSubmit={handleLogin}>
                <label>Email address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  required
                />

                <button
                  type="submit"
                  className="auth-submit-button"
                  disabled={authLoading}
                >
                  {authLoading ? "Signing in..." : "Sign In"}
                </button>
              </form>

              <div className="auth-switch">
                Don't have an account?{" "}
                <button
                  onClick={() => {
                    setAuthError("");
                    setAuthSuccess("");
                    setActivePage("Register");
                  }}
                >
                  Create one
                </button>
              </div>

              <button
                className="auth-back"
                onClick={() => setActivePage("Home")}
              >
                ← Back to home
              </button>
            </div>
          </section>
        )}

        {/* REGISTER PAGE */}
        {activePage === "Register" && (
          <section className="auth-page">
            <div className="auth-card">
              <div className="auth-icon">🌷</div>

              <h1>Create your account</h1>
              <p>Your safe space starts with a simple step.</p>

              {authError && (
                <div className="auth-alert error">
                  {authError}
                </div>
              )}

              {authSuccess && (
                <div className="auth-alert success">
                  {authSuccess}
                </div>
              )}

              <form className="auth-form" onSubmit={handleRegister}>
                <label>Full name</label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Your full name"
                  required
                />

                <label>Email address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="At least 10 characters"
                  minLength={10}
                  required
                />

                <button
                  type="submit"
                  className="auth-submit-button"
                  disabled={authLoading}
                >
                  {authLoading ? "Creating account..." : "Create Account"}
                </button>
              </form>

              <div className="auth-switch">
                Already have an account?{" "}
                <button
                  onClick={() => {
                    setAuthError("");
                    setAuthSuccess("");
                    setActivePage("Login");
                  }}
                >
                  Sign in
                </button>
              </div>

              <button
                className="auth-back"
                onClick={() => setActivePage("Home")}
              >
                ← Back to home
              </button>
            </div>
          </section>
        )}
        {/* DASHBOARD PAGE */}
{activePage === "Dashboard" && (
  <MindBridgeDashboard
    user={authUser}
    token={authToken}

    onNavigate={setActivePage}
  />
)}
{/* MOOD CALENDAR PAGE */}
{activePage === "Mood Calendar" && (
  <MoodCalendar
    token={authToken}
    onNavigate={setActivePage}
  />
)}        {activePage === "Home" && (
          <>
         <section className="hero hero-redesign">

  {/* LEFT SIDE */}
  <div className="hero-copy">

    <div className="hero-status">
      <span className="status-dot"></span>
      A LITTLE SPACE JUST FOR YOU
    </div>

    <span className="eyebrow">
      YOUR WELLNESS JOURNEY STARTS HERE
    </span>

    <h1>
      You don't have to
      <span> face it alone.</span>
    </h1>

    <p className="hero-description">
      Some days are heavier than others. Whatever you're
      feeling, there's a place here to pause, breathe,
      talk and find the support you deserve.
    </p>

    <div className="hero-actions">

      <button
        className="primary-button"
        onClick={() => setActivePage("AI Support")}
      >
        Start a conversation
        <span>↗</span>
      </button>

      <button
        className="secondary-button"
        onClick={() => setActivePage("Find a Professional")}
      >
        Explore professional care
      </button>

    </div>

    <div className="hero-trust">

      <div className="trust-icon">♡</div>

      <div>
        <strong>A space without judgement</strong>
        <span>Move at your own pace. Every step counts.</span>
      </div>

    </div>

    <div className="hero-bottom-note">
      <span>✦</span>
      SMALL STEPS. GENTLE PROGRESS. REAL SUPPORT.
    </div>

  </div>


  {/* RIGHT SIDE */}
  <div className="hero-art hero-art-redesign">

    <div className="hero-orbit orbit-one"></div>
    <div className="hero-orbit orbit-two"></div>

    <div className="hero-glow"></div>

    <div className="floating-label label-top">
      <span>✦</span>
      Your safe space
    </div>

    <div className="hero-decoration hero-decoration-one">♡</div>
    <div className="hero-decoration hero-decoration-two">✦</div>
    <div className="hero-decoration hero-decoration-three">✿</div>

    <MindBridgeCompanion />

    <div className="wellness-card">

      <div className="wellness-card-top">
        <span className="plant-icon">✿</span>
        <span className="wellness-tag">A GENTLE REMINDER</span>
      </div>

      <h2>
        You deserve care, patience and kindness.
      </h2>

      <div className="wellness-card-bottom">
        <span>One step at a time.</span>
        <span>♡</span>
      </div>

    </div>

    <div className="floating-label label-bottom">
      <span>☼</span>
      Breathe. You've got this.
    </div>

  </div>

</section>

            <section className="section-heading">
              <span className="eyebrow">HERE FOR YOU</span>
              <h2>How can we support you today?</h2>
              <p>
                Choose what feels right for you. There's no pressure
                to do everything at once.
              </p>
            </section>

            <section className="feature-grid">
              <FeatureCard
                icon="♡"
                title="AI Support"
                description="Explore your feelings and discover gentle coping resources."
                action="Start talking"
                onClick={() => setActivePage("AI Support")}
              />

              <FeatureCard
                icon="✚"
                title="Emergency Help"
                description="Find urgent assistance if you or someone else is in danger."
                action="View help options"
                onClick={() => setActivePage("Emergency Help")}
                urgent
              />

              <FeatureCard
                icon="♧"
                title="Trusted Contact"
                description="Choose someone you trust to contact when you need support."
                action="Add a contact"
                onClick={() => setActivePage("My Emergency Contact")}
              />

              <FeatureCard
                icon="☼"
                title="Professional Care"
                description="Explore the next step toward support from a qualified professional."
                action="Explore care"
                onClick={() => setActivePage("Find a Professional")}
              />
            </section>

            <section className="gentle-banner">
              <span>✿</span>
              <div>
                <h3>There's no perfect way to ask for help.</h3>
                <p>
                  Starting small is still starting. Take things at
                  your own pace.
                </p>
              </div>
            </section>
          </>
        )}

       {activePage === "AI Support" && (
  <section className="ai-workspace">

    {/* LEFT SIDEBAR */}
    <aside className="ai-sidebar">

      <div className="ai-sidebar-brand">
        <span className="ai-brand-icon">♡</span>
        <div>
          <strong>MindBridge</strong>
          <small>YOUR SUPPORT SPACE</small>
        </div>
      </div><button
  className="new-chat-button"
  onClick={() => {
    const newConversation = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      title: "New conversation",
      messages: [
        {
          role: "assistant",
          text: "Hey, welcome back. 💜 This is your space to talk, reflect or simply let things out. What's on your mind today?"
        }
      ],
      updatedAt: Date.now()
    };

    setConversations((previous) => [
      newConversation,
      ...previous
    ]);

    setActiveConversationId(newConversation.id);
    setChatMessage("");
  }}
>
  + New conversation
</button>

      <div className="sidebar-section">
        <span className="sidebar-label">YOUR SPACE</span>
<div className="conversation-history">
  {conversations.map((conversation) => (
    <div className="conversation-item" key={conversation.id}>

      <button
        className={`sidebar-chat ${
          activeConversation?.id === conversation.id
            ? "active-sidebar-chat"
            : ""
        }`}
        onClick={() => setActiveConversationId(conversation.id)}
        title={conversation.title}
      >
        <span>◉</span>
        <span className="conversation-title">
          {conversation.title}
        </span>
      </button>

      <button
        className="delete-chat-button"
        onClick={() => {
          if (window.confirm("Delete this conversation?")) {
            deleteConversation(conversation.id);
          }
        }}
        title="Delete conversation"
      >
        🗑
      </button>

    </div>
  ))}
</div>

        <button
          className="sidebar-link"
          onClick={() => setActivePage("Calm Corner")}
        >
          ☼ &nbsp; Calm Corner
        </button>

        <button
          className="sidebar-link"
          onClick={() => setActivePage("Find a Professional")}
        >
          ♡ &nbsp; Professional support
        </button>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-support-card">
          <span>✿</span>
          <strong>Take things slowly.</strong>
          <p>You don't have to figure everything out today.</p>
        </div>

        <button
          className="sidebar-emergency"
          onClick={() => setActivePage("Emergency Help")}
        >
          Emergency assistance →
        </button>
      </div>
    </aside>


    {/* MAIN CHAT AREA */}
    <div className="ai-chat-main">

      <header className="ai-chat-header">

        <div className="assistant-profile">
          <div className="assistant-avatar">♡</div>

          <div>
            <h2>MindBridge Companion</h2>
            <span>
              <i className="online-dot"></i>
              Here whenever you need support
            </span>
          </div>
        </div>

        <button
          className="chat-header-action"
          onClick={() => setActivePage("Home")}
        >
          ← Home
        </button>

      </header>
            {/* MOTIVATIONAL BANNER */}
     <div className="motivation-banner">
  <span className="motivation-icon">✦</span>
  <p key={motivationIndex}>
    {motivationalMessages[motivationIndex]}
  </p>
</div>


      {/* CONVERSATION */}
      <div className="ai-conversation">

        <div className="conversation-date">
          YOUR PERSONAL SUPPORT SPACE
        </div>

        {chatMessages.length === 1 &&
          chatMessages[0].role === "assistant" && (

          <div className="conversation-welcome">
            <div className="welcome-symbol">✿</div>

            <h1>A space to be yourself.</h1>

            <p>
              No pressure. No judgement. Just a place where
              you can explore what's on your mind, one
              conversation at a time.
            </p>

            <div className="suggestion-heading">
              NOT SURE WHERE TO START?
            </div>

            <div className="suggestion-grid">

              {[
                "I've had a difficult day.",
                "I'm feeling overwhelmed.",
                "I just need someone to listen.",
                "I want to understand my feelings."
              ].map((prompt) => (

                <button
                  key={prompt}
                  className="suggestion-card"
                  onClick={() => setChatMessage(prompt)}
                >
                  {prompt}
                  <span>↗</span>
                </button>

              ))}

            </div>
          </div>
        )}

        <div
          className="ai-message-list"
          aria-live="polite"
          aria-label="Conversation"
        >

          {chatMessages.map((message, index) => (

            <div
              key={index}
              className={`ai-message-row ${
                message.role === "user"
                  ? "user-message-row"
                  : "assistant-message-row"
              }`}
            >

              {message.role === "assistant" && (
                <div className="message-avatar">♡</div>
              )}

              <div className="ai-message-content">

                <span className="message-sender">
                  {message.role === "user"
                    ? "You"
                    : "MindBridge"}
                </span>

                <div className={`ai-message-bubble ${
                  message.role === "user"
                    ? "user-message-bubble"
                    : "assistant-message-bubble"
                }`}>
                  {message.text}
                </div>

                {message.role === "assistant" &&
                  index === chatMessages.length - 1 && (

                  <button
                    className="message-audio-button"
                    onClick={() => speakResponse(message.text)}
                  >
                    🔊 Listen to response
                  </button>
                )}

              </div>

            </div>

          ))}
       {isTyping && (
  <div className="ai-message-row assistant-message-row typing-indicator">

    <div className="message-avatar">♡</div>

    <div className="ai-message-content">
      <span className="message-sender">MindBridge</span>

      <div className="ai-message-bubble assistant-message-bubble typing-content">
        <span>Thinking</span>

        <span className="typing-dots">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>

        💚
      </div>
    </div>

  </div>
)}

        </div>

      </div>


      {/* MESSAGE COMPOSER */}
      <div className="ai-composer-area">

        <div className="composer-disclaimer">
          💜 Share only what feels comfortable. You are in control.
        </div>

        <form
          className="ai-composer"
          onSubmit={sendChatMessage}
        >
<div className="composer-input-area">

  <textarea
    value={chatMessage}
    onChange={(event) => setChatMessage(event.target.value)}
    placeholder="Share what's on your mind..."
    rows={3}
    maxLength={2000}
    required
  />

  <div className="composer-bottom">

    <span className="composer-hint">
      MindBridge is here to listen 💚
    </span>

    <div className="composer-buttons">

      <button
        type="button"
        className={`voice-button ${isListening ? "voice-active" : ""}`}
        onClick={startVoiceInput}
        disabled={isListening}
        title="Speak to MindBridge"
      >
        {isListening ? "🎙️ Listening..." : "🎙️"}
      </button>

      <button
        type="submit"
        className="ai-send-button"
        disabled={!chatMessage.trim()}
      >
        Send ↑
      </button>

    </div>

  </div>

</div>
        </form>

        {isSpeaking && (
          <button
            className="stop-speaking-button"
            onClick={stopSpeaking}
          >
            ⏹ Stop reading
          </button>
        )}

        <p className="ai-safety-note">
          MindBridge provides general emotional support,
          not professional diagnosis or emergency care.
        </p>

      </div>

    </div>

  </section>
)}


{activePage === "Calm Corner" && (
  <section className="content-panel calm-corner">
    <span className="eyebrow">YOUR MOMENT OF PEACE 🌷</span>

    <h1>Welcome to your Calm Corner</h1>

    <p>
      Feeling overwhelmed? Take a little break. You don't have
      to figure everything out right now. 💗
    </p>

    <div className="calm-grid">
      <article className="calm-card">
        <h2>🌬️ Take a Breath</h2>

        <p>
          Relax your shoulders and follow the circle at your own pace.
        </p>

        <div className="breathing-animation">
          <div
            className={`breathing-circle ${
              breathingActive ? "breathing-active" : ""
            }`}
          >
            <div className="breathing-circle-inner">
              <span className="breathing-icon">🌸</span>

              <strong>{breathingPhase}</strong>

              <span>
                {breathingActive
                  ? `${breathingRemaining} seconds remaining`
                  : "Take a gentle moment"}
              </span>
            </div>
          </div>
        </div>

        <div className="breathing-controls">
          {!breathingActive ? (
            <button
              className="primary-button"
              onClick={() => {
                setBreathingRemaining(breathingSeconds);
                setBreathingPhase("Get comfortable");
                setBreathingActive(true);
              }}
            >
              Start breathing 🌷
            </button>
          ) : (
            <button
              className="secondary-button"
              onClick={() => {
                setBreathingActive(false);
                setBreathingPhase("Ready?");
                setBreathingRemaining(breathingSeconds);
              }}
            >
              End session
            </button>
          )}

          <p>
            60-second gentle breathing exercise.
            Breathe comfortably.
          </p>
        </div>

        <p className="calm-tip">
          Breathe in as the circle grows and out as it shrinks.
          Do not force your breathing or hold your breath.
        </p>
      </article>

      <article className="calm-card">
        <h2>🌿 Ground Yourself</h2>

        <p>Try the 5-4-3-2-1 grounding exercise.</p>

        <ol>
          <li>Name 5 things you can see.</li>
          <li>Notice 4 things you can feel.</li>
          <li>Listen for 3 things you can hear.</li>
          <li>Notice 2 things you can smell.</li>
          <li>Identify 1 thing you can taste.</li>
        </ol>
      </article>

      <article className="calm-card">
        <h2>📚 Take a Study Break</h2>

        <p>Give your mind a short rest.</p>

        <ul>
          <li>Stand up and stretch gently.</li>
          <li>Drink some water.</li>
          <li>Look away from your screen.</li>
          <li>Choose one small task for later.</li>
        </ul>
      </article>

      <article className="calm-card">
        <h2>🧘 Release Tension</h2>

        <p>Try a gentle reset.</p>

        <ol>
          <li>Relax your jaw.</li>
          <li>Lower your shoulders.</li>
          <li>Unclench your hands.</li>
          <li>Stretch gently if comfortable.</li>
        </ol>
      </article>
    </div>

    <div className="notice-box">
      Take these activities at your own pace. Stop any exercise
      if you feel dizzy, uncomfortable, or unwell.
    </div>

    <button
      className="primary-button"
      onClick={() => setActivePage("AI Support")}
    >
      Talk to MindBridge 💗
    </button>
  </section>
)}




        {activePage === "Emergency Help" && (
          <section className="content-panel emergency-panel">
            <span className="eyebrow">URGENT SUPPORT</span>
            <h1>Help is important. Your safety comes first.</h1>

            <p>
              If you or someone else is in immediate danger, seek
              urgent human assistance now. Do not wait for a reply
              from this website.
            </p>

            <div className="notice-box urgent-notice">
              <strong>Need emergency assistance?</strong>
              <p>
                In Kenya, 999 and 112 are commonly listed emergency
                numbers. If possible, verify the appropriate local
                service and ask someone nearby to help.
              </p>
              <p>
                This prototype has not yet connected to emergency
                services.
              </p>
            </div>

            <div className="hero-actions">
              <a className="primary-button" href="tel:112">
                Call 112
              </a>
              <a className="secondary-button" href="tel:999">
                Call 999
              </a>
            </div>

            <p className="small-note">
              On a supported phone, a call button may open the dialler.
              On a computer, calling may not be available. The buttons
              do not confirm that a call has connected.
            </p>

            <button
              className="secondary-button"
              onClick={() => setActivePage("My Emergency Contact")}
            >
              View trusted contact options
            </button>
          </section>
        )}

        {activePage === "My Emergency Contact" && (
          <section className="content-panel">
            <span className="eyebrow">YOUR TRUSTED SUPPORT</span>
            <h1>Someone you trust.</h1>

            <p>
              Add a trusted person's details so you can find them
              easily when you need support.
            </p>

            <div className="notice-box">
              <strong>Privacy matters</strong>
              <p>
                This first demo saves the contact only in the current
                page session. It does not send a message or notify
                your contact automatically.
              </p>
            </div>

            <form className="contact-form" onSubmit={saveContact}>
              <label htmlFor="contact-name">Contact's full name</label>
              <input
                id="contact-name"
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
                placeholder="Enter their name"
                autoComplete="name"
                required
              />

              <label htmlFor="contact-phone">Phone number</label>
              <input
                id="contact-phone"
                type="tel"
                value={contactPhone}
                onChange={(event) => setContactPhone(event.target.value)}
                placeholder="Enter their phone number"
                autoComplete="tel"
                required
              />

              <button className="primary-button" type="submit">
                Save contact
              </button>
            </form>

            {savedContact && (
              <div className="saved-contact">
                <h3>Saved for this session</h3>
                <p><strong>Name:</strong> {savedContact.name}</p>
                <p><strong>Phone:</strong> {savedContact.phone}</p>

                <a
                  className="secondary-button"
                  href={`tel:${savedContact.phone.replace(/[^\d+]/g, "")}`}
                >
                  Call contact
                </a>

                <button
                  className="text-button"
                  onClick={() => {
                    setSavedContact(null);
                    setContactName("");
                    setContactPhone("");
                  }}
                >
                  Remove contact
                </button>
              </div>
            )}
          </section>
        )}

        {activePage === "Find a Professional" && (
          <section className="content-panel">
            <span className="eyebrow">PROFESSIONAL SUPPORT</span>
            <h1>You don't have to navigate this alone.</h1>

            <p>
              Explore the possibility of talking to a qualified
              mental health professional.
            </p>

            <div className="notice-box">
              <strong>Professional directory coming next</strong>
              <p>
                We'll build a directory with practitioner qualifications,
                specialties, consultation options and appointment requests.
                No practitioner has been verified through this demo yet.
              </p>
            </div>

            <button
              className="secondary-button"
              onClick={() => setActivePage("Home")}
            >
              Back to home
            </button>
          </section>
        )}
      </main>

     <footer className="footer">
  <div className="footer-bears">
    <span className="footer-bear">🧸</span>
    <span className="footer-bear">♡</span>
    <span className="footer-bear">🧸</span>
  </div>

  <div className="footer-brand">♡ MindBridge AI</div>

  <p>
    A supportive starting point, not a replacement for professional care
    or emergency services.
  </p>

  <span>MindBridge AI · Prototype</span>
</footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  action,
  onClick,
  urgent = false,
}) {
  return (
    <article className={urgent ? "feature-card urgent-card" : "feature-card"}>
      <span className="feature-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <button className="card-action" onClick={onClick}>
        {action} →
      </button>
    </article>
  );
}