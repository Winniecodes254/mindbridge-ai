import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
Line,
Dot,
} from "recharts";

import "./MoodAnalytics.css";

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

function MoodAnalytics({ moods = [] }) {
  const moodDistribution = useMemo(() => {
    const counts = {};

    moods.forEach((entry) => {
      counts[entry.mood] = (counts[entry.mood] || 0) + 1;
    });

    return Object.entries(counts).map(([mood, count]) => ({
      mood,
      count,
      emoji: MOOD_EMOJIS[mood] || "💜",
      color: MOOD_COLORS[mood] || "#a99be8",
    }));
  }, [moods]);

  const weeklyData = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const dayName = date.toLocaleDateString("en-KE", {
        weekday: "short",
      });

      const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

      const dayMoods = moods.filter((entry) => {
        const entryDate = new Date(entry.created_at);

        const entryKey = `${entryDate.getFullYear()}-${entryDate.getMonth()}-${entryDate.getDate()}`;

        return entryKey === dateKey;
      });

      days.push({
  day: dayName,
  date: date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
  }),
  count: dayMoods.length,
  moods: dayMoods,
});
    }

    return days;
  }, [moods]);
  // 30-DAY MOOD TREND
const moodTrendData = useMemo(() => {
  const days = [];

  const moodScores = {
    Happy: 5,
    Okay: 4,
    Neutral: 3,
    Low: 2,
    Overwhelmed: 1,
  };

  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const dayMoods = moods.filter((entry) => {
      const entryDate = new Date(entry.created_at);

      return (
        entryDate.getFullYear() === date.getFullYear() &&
        entryDate.getMonth() === date.getMonth() &&
        entryDate.getDate() === date.getDate()
      );
    });

    const averageScore = dayMoods.length
      ? dayMoods.reduce(
          (sum, entry) => sum + (moodScores[entry.mood] || 0),
          0
        ) / dayMoods.length
      : null;

    days.push({
      date: date.toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
      }),
      score: averageScore === null
        ? null
        : Number(averageScore.toFixed(1)),
    });
  }

  return days;
}, [moods]);
const weeklyTotal = weeklyData.reduce(
  (sum, day) => sum + day.count,
  0
);

const activeDays = weeklyData.filter(
  (day) => day.count > 0
).length;

const missedDays = 7 - activeDays;
  const total = moods.length;
  const mostCommonMood = moodDistribution.length
  ? [...moodDistribution].sort((a, b) => b.count - a.count)[0]
  : null;

const mostCommonPercentage = total > 0 && mostCommonMood
  ? Math.round((mostCommonMood.count / total) * 100)
  : 0;


  return (
    <section className="mood-analytics-section">

      <div className="mood-analytics-heading">
        <div>
          <span className="dashboard-eyebrow">YOUR WELLNESS INSIGHTS</span>
          <h2>Mood Analytics</h2>
          <p>Understand your emotional journey, one check-in at a time.</p>
        </div>

        <div className="analytics-total-badge">
          📊 {total} total check-ins
        </div>
      </div>

      {total === 0 ? (
        <div className="analytics-empty">
          <span>🌱</span>
          <h3>Your insights will grow here</h3>
          <p>Start checking in to see your mood patterns.</p>
        </div>
           ) : (
        <>
          <div className="weekly-overview-cards">
  <div className="weekly-overview-card">
    <span>📊</span>
    <strong>{weeklyTotal}</strong>
    <p>Check-ins this week</p>
  </div>

  <div className="weekly-overview-card">
    <span>🌱</span>
    <strong>{activeDays}/7</strong>
    <p>Days you checked in</p>
  </div>

  <div className="weekly-overview-card">
    <span>💜</span>
    <strong>{missedDays}</strong>
    <p>Days without check-ins</p>
  </div>

</div>
        <div className="mood-analytics-grid">

          {/* MOOD DISTRIBUTION */}
          <div className="analytics-card">
            <h3>💜 Mood Distribution</h3>
            <p>How you've been feeling overall</p>

            <div className="analytics-chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={moodDistribution}
                    dataKey="count"
                    nameKey="mood"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {moodDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name) => [
                      `${value} check-in${value === 1 ? "" : "s"}`,
                      name,
                    ]}
                  />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="analytics-mood-list">
              {moodDistribution.map((entry) => (
                <div key={entry.mood} className="analytics-mood-row">
                  <span>
                    {entry.emoji} {entry.mood}
                  </span>

                  <strong>
                    {entry.count}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          {/* WEEKLY CHECK-INS */}
          <div className="analytics-card">
            <h3>📅 Weekly Check-ins</h3>
            <p>Your check-in activity over the last seven days</p>

            <div className="analytics-chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis allowDecimals={false} />
                  <Tooltip
                    labelFormatter={(label, payload) => {
                      if (payload?.length) {
                        return payload[0].payload.date;
                      }

                      return label;
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Check-ins"
                    fill="#a99be8"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="analytics-week-summary">
              <strong>
                {weeklyData.reduce((sum, day) => sum + day.count, 0)}
              </strong>
              <span>check-ins this week</span>
            </div>
          </div>
          {/* 30-DAY MOOD TRENDS */}
<div className="analytics-card mood-trend-card">
  <h3>📈 Mood Trends Over Time</h3>
  <p>Explore how your recorded moods have changed over the last 30 days.</p>

  <div className="analytics-chart-container">
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={moodTrendData}>
        <CartesianGrid strokeDasharray="3 3" />

        <XAxis
          dataKey="date"
          tick={{ fontSize: 11 }}
          interval={4}
        />

        <YAxis
          domain={[1, 5]}
          ticks={[1, 2, 3, 4, 5]}
          tickFormatter={(value) => ({
            1: "Overwhelmed",
            2: "Low",
            3: "Neutral",
            4: "Okay",
            5: "Happy",
          })[value]}
          width={90}
        />

        <Tooltip
          formatter={(value) => {
            const labels = {
              1: "Overwhelmed",
              2: "Low",
              3: "Neutral",
              4: "Okay",
              5: "Happy",
            };

            return [labels[Math.round(value)] || "Mixed mood", "Mood"];
          }}
        />

        <Line
          type="monotone"
          dataKey="score"
          stroke="#a99be8"
          strokeWidth={3}
          connectNulls={false}
          dot={{ r: 4, fill: "#a99be8" }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>

  <p className="mood-trend-note">
    🌱 Every check-in tells part of your story. Days without check-ins
    are simply left blank.
  </p>
</div>
        </div>
        </>
      )}

      {/* SUPPORTIVE INSIGHT */}
      {mostCommonMood && (
        <div className="analytics-insight">
          <span className="analytics-insight-icon">✨</span>

          <div>
            <strong>Your gentle insight</strong>

            <p>
              You've recorded <strong>{mostCommonMood.mood}</strong> most often
              in your check-ins. Remember, every emotion is valid.
              Your feelings don't define you, and you deserve support
              on both good and difficult days.
            </p>
          </div>
        </div>
      )}

    </section>
  );
}

export default MoodAnalytics;