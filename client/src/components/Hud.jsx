export default function Hud({ score, best, stageName }) {
  return (
    <div className="hud">
      <div>Score: <span>{score}</span></div>
      <div className="stage-name">{stageName}</div>
      <div>Best: <span>{best}</span></div>
    </div>
  );
}
