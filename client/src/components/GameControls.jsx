export default function GameControls({
  paused,
  gameOver,
  onTogglePause,
  speedLevel,
  onSpeedChange,
  speedLevels,
  stages,
  selectedStageId,
  onSelectedStageChange,
  onJumpToStage,
}) {
  return (
    <div className="game-controls">
      <button
        type="button"
        className="pause-toggle-btn"
        onClick={onTogglePause}
        disabled={gameOver}
      >
        {paused ? '▶ Resume' : '⏸ Pause'}
      </button>

      <div className="control-group">
        <label htmlFor="speed-select">Speed</label>
        <select
          id="speed-select"
          value={speedLevel}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
        >
          {speedLevels.map((s) => (
            <option key={s.level} value={s.level}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="control-group">
        <label htmlFor="stage-select">Stage</label>
        <select
          id="stage-select"
          value={selectedStageId}
          onChange={(e) => onSelectedStageChange(Number(e.target.value))}
        >
          {stages.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <button type="button" className="jump-stage-btn" onClick={onJumpToStage}>
          Play this stage
        </button>
      </div>
    </div>
  );
}