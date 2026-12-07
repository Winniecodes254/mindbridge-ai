import "./MindBridgeCompanion.css";

function MindBridgeCompanion() {
  return (
    <div className="companion-scene">
      <div className="companion-sparkle sparkle-one">♡</div>
      <div className="companion-sparkle sparkle-two">✦</div>
      <div className="companion-sparkle sparkle-three">♡</div>

      <img
        src="/mindbridge-teddy.png"
        alt="MindBridge's fluffy teddy bear hugging a heart"
        className="companion-teddy"
      />
      <div className="teddy-ground-shadow"></div>

      <div className="companion-caption">
        <span>♡</span> A little reminder: you're doing okay.
      </div>
    </div>
  );
}

export default MindBridgeCompanion;