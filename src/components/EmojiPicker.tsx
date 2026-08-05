const EMOJIS = [
  '📄', '📝', '📚', '📌', '📁', '🗂️', '📊', '📈', '🗓️', '💼',
  '💡', '🎯', '🚀', '🔥', '⭐', '✨', '🌟', '❤️', '🧠', '👋',
  '✅', '📋', '🏠', '🌍', '🎨', '🎵', '🎬', '📷', '🍕', '☕',
  '🏋️', '🧘', '💰', '🛒', '✈️', '🏖️', '🎓', '🔬', '🛠️', '🎮',
];

interface Props {
  onPick: (emoji: string) => void;
  onRemove: () => void;
  onClose: () => void;
}

export default function EmojiPicker({ onPick, onRemove, onClose }: Props) {
  return (
    <>
      <div className="picker-backdrop" onClick={onClose} />
      <div className="emoji-picker">
        <div className="emoji-picker-header">
          <span>Pick an icon</span>
          <button className="btn-small" onClick={onRemove}>
            Remove
          </button>
        </div>
        <div className="emoji-grid">
          {EMOJIS.map((emoji) => (
            <button key={emoji} className="emoji-cell" onClick={() => onPick(emoji)}>
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
