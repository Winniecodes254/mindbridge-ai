import React from "react";
import "./MindBridgeCompanion.css";

export default function MindBridgeCompanion() {
  return (
    <div className="companion-scene">

      {/* Decorative clouds */}
      <div className="cloud cloud-one"></div>
      <div className="cloud cloud-two"></div>
      <div className="cloud cloud-three"></div>

      {/* Floating decorations */}
      <span className="floating-heart heart-one">♡</span>
      <span className="floating-heart heart-two">✦</span>
      <span className="floating-heart heart-three">♡</span>

      {/* Animated teddy */}
      <div className="teddy-container">

        <svg
          className="teddy"
          viewBox="0 0 300 340"
          xmlns="http://www.w3.org/2000/svg"
        >

          <defs>
            <radialGradient id="fur" cx="35%" cy="25%">
              <stop offset="0%" stopColor="#F9DCC7" />
              <stop offset="100%" stopColor="#C99578" />
            </radialGradient>

            <radialGradient id="belly" cx="40%" cy="30%">
              <stop offset="0%" stopColor="#FFF3E7" />
              <stop offset="100%" stopColor="#EBCDB9" />
            </radialGradient>
          </defs>

          {/* Ears */}
          <circle cx="83" cy="75" r="37" fill="url(#fur)" />
          <circle cx="217" cy="75" r="37" fill="url(#fur)" />

          <circle cx="83" cy="75" r="20" fill="#EBAEB8" />
          <circle cx="217" cy="75" r="20" fill="#EBAEB8" />

          {/* Body */}
          <ellipse
            cx="150"
            cy="235"
            rx="76"
            ry="86"
            fill="url(#fur)"
          />

          <ellipse
            cx="150"
            cy="245"
            rx="47"
            ry="58"
            fill="url(#belly)"
          />

          {/* Legs */}
          <ellipse cx="101" cy="300" rx="38" ry="24" fill="#D7AC91" />
          <ellipse cx="199" cy="300" rx="38" ry="24" fill="#D7AC91" />

          <ellipse cx="101" cy="302" rx="22" ry="12" fill="#F0C5C5" />
          <ellipse cx="199" cy="302" rx="22" ry="12" fill="#F0C5C5" />

          {/* Left arm */}
          <ellipse
            cx="83"
            cy="207"
            rx="24"
            ry="48"
            transform="rotate(35 83 207)"
            fill="#D7AC91"
          />

          {/* Waving arm */}
          <g className="teddy-wave">
            <ellipse
              cx="221"
              cy="176"
              rx="25"
              ry="48"
              transform="rotate(-38 221 176)"
              fill="#D7AC91"
            />
            <circle cx="241" cy="139" r="24" fill="#E6C0A5" />
          </g>

          {/* Head */}
          <circle
            cx="150"
            cy="126"
            r="82"
            fill="url(#fur)"
          />

          {/* Face */}
          <ellipse
            cx="150"
            cy="151"
            rx="43"
            ry="31"
            fill="#FFF0E5"
          />

          {/* Eyes */}
          <g className="teddy-eyes">
            <ellipse cx="121" cy="119" rx="6" ry="9" fill="#49342D" />
            <ellipse cx="179" cy="119" rx="6" ry="9" fill="#49342D" />
          </g>

          {/* Nose */}
          <ellipse cx="150" cy="143" rx="9" ry="7" fill="#65423B" />

          {/* Mouth */}
          <path
            d="M150 150 Q140 163 133 154 M150 150 Q160 163 167 154"
            fill="none"
            stroke="#65423B"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Blush */}
          <ellipse cx="111" cy="150" rx="13" ry="7" fill="#EFA9B5" opacity=".6" />
          <ellipse cx="189" cy="150" rx="13" ry="7" fill="#EFA9B5" opacity=".6" />

          {/* Lavender bow */}
          <path
            d="M190 59 Q160 36 170 67 Q177 82 190 72 Q203 82 210 67 Q220 36 190 59"
            fill="#B9A2DD"
          />

          <circle cx="190" cy="68" r="7" fill="#9278BE" />

          {/* Tiny heart */}
          <path
            d="M150 218 C135 202 119 222 150 245 C181 222 165 202 150 218"
            fill="#EBAFBE"
          />

        </svg>

      </div>

      {/* Cloud platform */}
      <div className="cloud-platform"></div>

      <div className="companion-caption">
        <span>♡</span> Your little companion
      </div>

    </div>
  );
}333333339guuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu788888y8rrrrrrrri7o7hhhh6666666666666666666666666666666666666666666