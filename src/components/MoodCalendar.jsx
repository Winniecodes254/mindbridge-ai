import React, { useState, useMemo, useEffect } from "react";import "./MoodCalendar.css";

const MOOD_COLORS = {
  Happy: "#82c8a0",
  Okay: "#a99be8",
  Neutral: "#a8b5c7",
  Low: "#f0a7b8",
  Overwhelmed: "#f2b66d",
  Stressed: "#e78c8c",
};

const MOOD_EMOJIS = {
  Happy: "😄",
  Okay: "🙂",
  Neutral: "😐",
  Low: "😔",
  Overwhelmed: "😰",
  Stressed: "😣",
};

function MoodCalendar({ token, onNavigate }) {  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  useEffect(() => {
    async function fetchMoods() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch("http://localhost:3001/api/moods", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load mood history.");
        }

        setMoods(data.moods || []);
      } catch (err) {
        setError(err.message);
        console.error("Calendar mood history error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchMoods();
  }, [token]);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString("en-KE", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    // Empty spaces before the first day
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Actual days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayMoods = moods.filter((entry) => {
        const date = new Date(entry.created_at);

        return (
          date.getFullYear() === year &&
          date.getMonth() === month &&
          date.getDate() === day
        );
      });

      days.push({
        day,
        moods: dayMoods,
        mood: dayMoods.length ? dayMoods[0].mood : null,
      });
    }

    return days;
  }, [year, month, moods]);

  function goToPreviousMonth() {
    setSelectedDay(null);
    setCurrentDate(new Date(year, month - 1, 1));
  }

  function goToNextMonth() {
    setSelectedDay(null);
    setCurrentDate(new Date(year, month + 1, 1));
  }

  const monthlyCheckIns = calendarDays.reduce(
    (total, day) => total + (day?.moods?.length || 0),
    0
  );

  const activeDays = calendarDays.filter(
    (day) => day && day.moods.length > 0
  ).length;
  if (loading) {
    return (
      <section className="mood-calendar-section">
        <p>Loading your mood calendar... 💜</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mood-calendar-section">
        <p>Unable to load your mood calendar: {error}</p>
      </section>
    );
  }
return (
  <section className="mood-calendar-section">

    <button
      className="calendar-back-button"
      onClick={() => onNavigate("Dashboard")}
    >
      ← Back to Dashboard
    </button>

    <div className="mood-calendar-header">        <div>
          <span className="dashboard-eyebrow">YOUR EMOTIONAL JOURNEY</span>
          <h2>My Mood Calendar 📅</h2>
          <p>A gentle look at your feelings over time.</p>
        </div>
      </div>

      <div className="mood-calendar-card">
        <div className="calendar-month-navigation">
          <button onClick={goToPreviousMonth} aria-label="Previous month">
            ←
          </button>

          <h3>{monthName}</h3>

          <button onClick={goToNextMonth} aria-label="Next month">
            →
          </button>
        </div>

        <div className="calendar-weekdays">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div key={day}>{day}</div>
            )
          )}
        </div>

        <div className="calendar-grid">
          {calendarDays.map((day, index) =>
            day === null ? (
              <div
                key={`empty-${index}`}
                className="calendar-empty-day"
              />
            ) : (
              <button
                key={day.day}
              className={`calendar-day ${
  selectedDay?.day === day.day ? "calendar-day-selected" : ""
} ${
  day.day === new Date().getDate() &&
  month === new Date().getMonth() &&
  year === new Date().getFullYear()
    ? "calendar-today"
    : ""
}`} style={{
                  "--mood-color": day.mood
                    ? MOOD_COLORS[day.mood]
                    : "#f3f0f8",
                }}
                onClick={() => setSelectedDay(day)}
              >
                <span className="calendar-day-number">{day.day}</span>

                {day.mood && (
                  <span className="calendar-day-emoji">
                    {MOOD_EMOJIS[day.mood] || "💜"}
                  </span>
                )}
              </button>
            )
          )}
        </div>

        <div className="calendar-month-stats">
          <div>
            <strong>{monthlyCheckIns}</strong>
            <span>Check-ins this month</span>
          </div>

          <div>
            <strong>{activeDays}</strong>
            <span>Days recorded</span>
          </div>
        </div>

        {selectedDay && (
          <div className="calendar-selected-day">
         <h4>
  {new Date(year, month, selectedDay.day).toLocaleDateString(
    "en-KE",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  )}
</h4>
            {selectedDay.moods.length > 0 ? (
              selectedDay.moods.map((entry, index) => (
                <p key={index}>
                  {MOOD_EMOJIS[entry.mood] || "💜"} You felt{" "}
                  <strong>{entry.mood}</strong>
                </p>
              ))
            ) : (
              <p>
                🌱 No check-in recorded for this day. That's okay;
                every day is a fresh start.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="calendar-mood-legend">
        <h4>Mood Legend</h4>

        {Object.entries(MOOD_COLORS).map(([mood, color]) => (
          <div key={mood} className="calendar-legend-item">
            <span style={{ background: color }} />
            {MOOD_EMOJIS[mood]} {mood}
          </div>
        ))}
      </div>
    </section>
  );
}

export default MoodCalendar;