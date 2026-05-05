type Props = {
  onClose: () => void;
};

export function SettingsPanel({ onClose }: Props) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="设置">
      <section className="settings">
        <h2>设置</h2>
        <label>
          同步 Token
          <input aria-label="同步 Token" />
        </label>
        <label>
          <input type="checkbox" />
          启用悬浮小窗
        </label>
        <label>
          <input type="checkbox" />
          悬浮时置顶
        </label>
        <button type="button" onClick={onClose}>
          关闭
        </button>
      </section>
    </div>
  );
}
