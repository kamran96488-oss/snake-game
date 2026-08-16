const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export default function DPad({ onDirection }) {
  const press = (key) => (e) => {
    e.preventDefault();
    onDirection(DIRS[key]);
  };

  return (
    <div className="dpad">
      <div className="dpad-row">
        <button onTouchStart={press('up')} onClick={press('up')} aria-label="Up">↑</button>
      </div>
      <div className="dpad-row">
        <button onTouchStart={press('left')} onClick={press('left')} aria-label="Left">←</button>
        <button onTouchStart={press('down')} onClick={press('down')} aria-label="Down">↓</button>
        <button onTouchStart={press('right')} onClick={press('right')} aria-label="Right">→</button>
      </div>
    </div>
  );
}
