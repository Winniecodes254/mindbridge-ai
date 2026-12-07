import React, { useEffect, useState } from "react";
import MoodAnalytics from "./MoodAnalytics";
import "./MindBridgeDashboard.css";

const API_URL = "http://localhost:3001";

function MindBridgeDashboard({ user, token, onNavigate }) {
  const firstName = user?.fullName?.split(" ")[0] || "Friend";

  const [selectedMood, setSelectedMood] = useState("");
  const [todayMood, setTodayMood] = useState(null);
  const [moodLoading, setMoodLoading] = useState(false);
  const [isSavingMood, setIsSavingMood] = useState(false);
  const [moodMessage, setMoodMessage] = useState("");
  const [moodError, setMoodError] = useState("");
  const [moodHistory, setMoodHistory] = useState([]);
const [totalCheckIns, setTotalCheckIns] = useState(0);
const [wellnessStreak, setWellnessStreak] = useState(0);
const [longestStreak, setLongestStreak] = useState(0);
// WEEKLY GOALS
const goalDefaults = [
  { id: "water", title: "Drink enough water", subtitle: "Take care of your body", emoji: "💧" },
  { id: "mindful", title: "Take a mindful break", subtitle: "Give your mind some rest", emoji: "🧘" },
  { id: "journal", title: "Write in your journal", subtitle: "Express yourself freely", emoji: "📔" }
];
// USER-SPECIFIC WEEKLY GOAL STORAGE

const accountIdentifier =
  user?.id || user?.account_id || user?.accountId || user?.email || "guest";

// Calculate the Monday of the current week
const currentWeekStart = (() => {
  const date = new Date();

  date.setHours(0, 0, 0, 0);

  const daysSinceMonday = (date.getDay() + 6) % 7;

  date.setDate(date.getDate() - daysSinceMonday);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
})();

// Unique storage key for each user and week
const weeklyGoalsStorageKey =
  `mindbridge-weekly-goals-${accountIdentifier}-${currentWeekStart}`;

// Load saved goals
const [weeklyGoals, setWeeklyGoals] = useState(() => {
  try {
    const saved = localStorage.getItem(weeklyGoalsStorageKey);
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    console.error("Unable to load weekly goals:", error);
    return {};
  }
});
// Reload goals when the signed-in user or week changes
useEffect(() => {
  try {
    const saved = localStorage.getItem(weeklyGoalsStorageKey);
    setWeeklyGoals(saved ? JSON.parse(saved) : {});
  } catch (error) {
    console.error("Unable to load weekly goals:", error);
    setWeeklyGoals({});
  }
}, [weeklyGoalsStorageKey]);

// Count completed goals
const completedGoals = goalDefaults.filter(
  (goal) => weeklyGoals[goal.id]
).length;

// Toggle goal completion
const toggleGoal = (goalId) => {
  setWeeklyGoals((previous) => {
    const updated = {
      ...previous,
      [goalId]: !previous[goalId]
    };

    localStorage.setItem(
      weeklyGoalsStorageKey,
      JSON.stringify(updated)
    );

    return updated;
  });
};
  // Check whether a mood entry was created today
  function isToday(dateValue) {
    if (!dateValue) return false;

    const entryDate = new Date(dateValue);
    const today = new Date();

    return (
      entryDate.getFullYear() === today.getFullYear() &&
      entryDate.getMonth() === today.getMonth() &&
      entryDate.getDate() === today.getDate()
    );
  }
  // Calculate consecutive days with at least one mood check-in
function calculateWellnessStreak(moods) {
  if (!moods || moods.length === 0) return 0;

  const uniqueDates = [
    ...new Set(
      moods.map((entry) => {
        const date = new Date(entry.created_at);

        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      })
    ),
  ];

  const dates = uniqueDates.map((date) => {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month, day).setHours(0, 0, 0, 0);
  });

  dates.sort((a, b) => b - a);

  const today = new Date().setHours(0, 0, 0, 0);
  const yesterday = today - 24 * 60 * 60 * 1000;

  // A streak can continue if the latest check-in was today or yesterday
  if (dates[0] !== today && dates[0] !== yesterday) {
    return 0;
  }

  let streak = 1;

  for (let i = 1; i < dates.length; i++) {
    const difference = dates[i - 1] - dates[i];

    if (difference === 24 * 60 * 60 * 1000) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
  // Calculate the longest streak in mood history
  function calculateLongestStreak(moods) {
    if (!moods || moods.length === 0) return 0;

    const uniqueDates = [
      ...new Set(
        moods.map((entry) => {
          const date = new Date(entry.created_at);

          return new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
          ).getTime();
        })
      ),
    ].sort((a, b) => a - b);

    let longest = 1;
    let current = 1;

    for (let i = 1; i < uniqueDates.length; i++) {
      const difference =
        uniqueDates[i] - uniqueDates[i - 1];

      if (difference === 24 * 60 * 60 * 1000) {
        current++;
      } else {
        current = 1;
      }

      longest = Math.max(longest, current);
    }

    return longest;
  }

  // Retrieve this user's mood history
  useEffect(() => {
    async function fetchMoods() {
      if (!token) return;

      try {
        const response = await fetch(`${API_URL}/api/moods`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load mood history.");
        }

        setMoodHistory(data.moods || []);
        setTotalCheckIns(data.totalCheckIns || 0);

        // Calculate current and longest wellness streaks
        setWellnessStreak(
          calculateWellnessStreak(data.moods || [])
        );

        setLongestStreak(
          calculateLongestStreak(data.moods || [])
        );

        const latestTodayMood = data.moods?.find((entry) =>
          isToday(entry.created_at)
        );

        if (latestTodayMood) {
          setTodayMood(latestTodayMood);
          setSelectedMood(latestTodayMood.mood);
        }
      } catch (error) {
        console.error("Mood history error:", error.message);
      }
    }

    fetchMoods();
  }, [token]);  // Save a mood check-in
  async function handleSaveMood() {
    if (!selectedMood) {
      setMoodError("Please select how you're feeling first.");
      return;
    }

    if (isSavingMood || todayMood) return;

    setIsSavingMood(true);
    setMoodLoading(true);
    setMoodError("");
    setMoodMessage("");

    try {
      const response = await fetch(`${API_URL}/api/moods`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mood: selectedMood,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save your mood.");
      }

      const newMoodEntry = {
        mood_id: data.moodId,
        mood: data.mood,
        created_at: new Date().toISOString(),
      };

      setTodayMood(newMoodEntry);

      const updatedHistory = [
        newMoodEntry,
        ...moodHistory,
      ];

      setMoodHistory(updatedHistory);

      setTotalCheckIns((previousTotal) => previousTotal + 1);

      setWellnessStreak(
        calculateWellnessStreak(updatedHistory)
      );

      setLongestStreak(
        calculateLongestStreak(updatedHistory)
      );

      setMoodMessage("Your mood check-in has been saved successfully! 💜");

    } catch (error) {
      setMoodError(error.message);

    } finally {
      setMoodLoading(false);
      setIsSavingMood(false);
    }
  }

  return (
    <div className="dashboard-page">

      {/* WELCOME */}
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">
            YOUR WELLNESS SPACE
          </span>

          <h1>
            Welcome back, {firstName} 💜
          </h1>

          <p>
            Your wellbeing matters. Let's make today a little lighter.
          </p>
        </div>

        <div className="dashboard-date">
          ✨ One step at a time
        </div>
      </section>

      {/* DASHBOARD STATISTICS */}
      <section className="dashboard-stats">

        <div className="dashboard-stat-card">
          <span className="dashboard-stat-icon">😊</span>
          <span className="dashboard-stat-label">Today's Mood</span>
          <h2>{todayMood?.mood || "Not checked in"}</h2>
          <p>
            {todayMood
              ? "Thank you for checking in."
              : "How are you feeling today?"}
          </p>
        </div>

      <div className="dashboard-stat-card">
  <span className="dashboard-stat-icon">🔥</span>
  <span className="dashboard-stat-label">Wellness Streak</span>

  <h2>
    {wellnessStreak} {wellnessStreak === 1 ? "day" : "days"}
  </h2>

  <p>
    {wellnessStreak > 0
      ? "You're building a beautiful habit! 💜"
      : "Start your wellness journey"}
  </p>
  <p>
  🏆 Longest streak: {longestStreak} days
</p>
</div>

        <div className="dashboard-stat-card">
          <span className="dashboard-stat-icon">🎯</span>
          <span className="dashboard-stat-label">Weekly Goals</span>
<h2>{completedGoals} / 3</h2>          <p>Small steps count</p>
        </div>

       <div className="dashboard-stat-card">
  <span className="dashboard-stat-icon">📊</span>
  <span className="dashboard-stat-label">Total Check-ins</span>

  <h2>{totalCheckIns}</h2>

  <p>
    {totalCheckIns === 0
      ? "Your journey starts here"
      : totalCheckIns === 1
      ? "One step toward self-awareness 💜"
      : "Every check-in is progress 🌱"}
  </p>
</div>

      </section>

      {/* MAIN DASHBOARD */}
      <section className="dashboard-main-grid">

        {/* MOOD CHECK-IN */}
        <div className="dashboard-panel dashboard-mood-panel">

          <div className="dashboard-panel-header">
            <div>
              <span className="dashboard-eyebrow">DAILY CHECK-IN</span>
              <h2>How are you feeling?</h2>
            </div>
          </div>

          <p>
            Take a moment to check in with yourself.
            Every feeling is welcome here.
          </p>

          <div className="dashboard-mood-options">

            {[
              { emoji: "😄", label: "Happy" },
              { emoji: "🙂", label: "Okay" },
              { emoji: "😐", label: "Neutral" },
              { emoji: "😔", label: "Low" },
              { emoji: "😰", label: "Overwhelmed" },
            ].map((mood) => (
              <button
                key={mood.label}
                type="button"
                className={`dashboard-mood-button ${
                  selectedMood === mood.label ? "selected" : ""
                }`}
                onClick={() => {
                  setSelectedMood(mood.label);
                  setMoodError("");
                  setMoodMessage("");
                }}
                aria-pressed={selectedMood === mood.label}
              >
                <span>{mood.emoji}</span>
                <small>{mood.label}</small>
              </button>
            ))}

          </div>

          {moodError && (
            <p className="dashboard-mood-error" role="alert">
              {moodError}
            </p>
          )}

          {moodMessage && (
            <p className="dashboard-mood-success" role="status">
              {moodMessage}
            </p>
          )}

         <button
  className="dashboard-primary-button"
  onClick={handleSaveMood}
  disabled={!selectedMood || moodLoading || !!todayMood}
>
  {moodLoading
    ? "Saving..."
    : todayMood
    ? "Today's Check-in Saved ✓"
    : "Save Mood Check-in"}
</button>

        </div>

        {/* QUICK ACCESS */}
        <div className="dashboard-panel dashboard-quick-panel">

          <span className="dashboard-eyebrow">QUICK ACCESS</span>
          <h2>Take care of yourself</h2>

          <div className="dashboard-quick-actions">

            <button onClick={() => onNavigate("AI Support")}>
              <span>💬</span>
              <div>
                <strong>Talk to MindBridge</strong>
                <small>Share what's on your mind</small>
              </div>
            </button>
            <button onClick={() => onNavigate("Mood Calendar")}>
  📅 Mood Calendar
</button>

            <button onClick={() => onNavigate("Calm Corner")}>
              <span>🧘</span>
              <div>
                <strong>Find calm</strong>
                <small>Breathing and grounding</small>
              </div>
            </button>

            <button onClick={() => onNavigate("My Emergency Contact")}>
              <span>🫂</span>
              <div>
                <strong>My support contact</strong>
                <small>Reach someone you trust</small>
              </div>
            </button>

            <button onClick={() => onNavigate("Find a Professional")}>
              <span>🩺</span>
              <div>
                <strong>Find professional support</strong>
                <small>Explore available help</small>
              </div>
            </button>

          </div>
        </div>

      </section>
{/* MOOD HISTORY */}
<section className="dashboard-panel dashboard-history-panel">

  <div className="dashboard-panel-header">
    <div>
      <span className="dashboard-eyebrow">YOUR JOURNEY</span>
      <h2>Mood History</h2>
    </div>

    <span className="dashboard-history-count">
      {totalCheckIns} check-ins
    </span>
  </div>

  {moodHistory.length === 0 ? (
    <div className="dashboard-history-empty">
      <span>🌱</span>
      <p>Your mood journey starts with your first check-in.</p>
    </div>
  ) : (
    <div className="dashboard-history-list">

      {moodHistory.slice(0, 7).map((entry) => {
        const moodEmojis = {
          Happy: "😄",
          Okay: "🙂",
          Neutral: "😐",
          Low: "😔",
          Overwhelmed: "😰",
          Stressed: "😣",
        };

        const moodDate = new Date(entry.created_at);

        return (
          <div
            className="dashboard-history-item"
            key={entry.mood_id}
          >
            <div className="dashboard-history-mood">
              <span className="dashboard-history-emoji">
                {moodEmojis[entry.mood] || "💜"}
              </span>

              <div>
                <strong>{entry.mood}</strong>

                <small>
                  {moodDate.toLocaleDateString("en-KE", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </small>
              </div>
            </div>

            <span className="dashboard-history-time">
              {moodDate.toLocaleTimeString("en-KE", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        );
      })}

    </div>
  )}

</section>
      {/* MOOD ANALYTICS */}
      <MoodAnalytics moods={moodHistory} />
     {/* WEEKLY GOALS */}
<section className="dashboard-panel dashboard-goals-panel">

  <div className="dashboard-panel-header">
    <div>
      <span className="dashboard-eyebrow">YOUR WEEK</span>
      <h2>Gentle goals</h2>
      <p>{completedGoals} of 3 goals completed 🌱</p>
    </div>

    <span className="dashboard-goals-badge">
      {completedGoals === 3
        ? "✨ All goals completed!"
        : "🌱 Progress, not perfection"}
    </span>
  </div>

  <div className="dashboard-goals">

    {goalDefaults.map((goal) => {
      const isCompleted = Boolean(weeklyGoals[goal.id]);

      return (
        <div
          className={`dashboard-goal ${
            isCompleted ? "goal-completed" : ""
          }`}
          key={goal.id}
        >
          <span className="dashboard-goal-emoji">
            {goal.emoji}
          </span>

          <div className="dashboard-goal-info">
            <strong>{goal.title}</strong>
            <small>{goal.subtitle}</small>

            <div className="dashboard-goal-progress">
              <div
                style={{
                  width: isCompleted ? "100%" : "0%",
                  transition: "width 0.5s ease",
                }}
              ></div>
            </div>
          </div>

          <button
            className="dashboard-goal-toggle"
            type="button"
            onClick={() => toggleGoal(goal.id)}
          >
            {isCompleted ? "✓ Done" : "Complete"}
          </button>
        </div>
      );
    })}

  </div>

  {completedGoals === 3 && (
    <div className="dashboard-goals-celebration">
      🎉 Amazing! You've completed all your wellness goals!
      Remember, small steps make a big difference.
    </div>
  )}

</section>

      {/* ENCOURAGEMENT */}
      <section className="dashboard-encouragement">
        <span>✦</span>
        <div>
          <h3>A little reminder for today</h3>
          <p>
            You don't need to have everything figured out.
            You only need to take the next small step.
          </p>
        </div>
        <span>💜</span>
      </section>

    </div>
  );
}

export default MindBridgeDashboard;