import { useTranslate } from '../../i18n/use-translate';
import { useBufferStore } from '../../states/buffer-inputs';
import { DIR_GLYPH } from '../../utils/commands';

const VISIBLE_ITEMS = 11;

export function InputHistoryBar() {
  const { t } = useTranslate();
  const items = useBufferStore((state) => state.items);
  const visible = items.slice(-VISIBLE_ITEMS);

  return (
    <div className="card input-bar">
      <div className="input-bar__title">{t('game.inputs')}</div>
      <div className="input-bar__list">
        {visible.length === 0 && (
          <div className="input-entry input-entry--empty">{t('game.inputsEmpty')}</div>
        )}
        {visible.map((item) => (
          <div
            key={item.id}
            className={[
              'input-entry',
              item.kind === 'button' ? 'input-entry--button' : '',
              item.used ? 'input-entry--used' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {item.kind === 'dir' ? DIR_GLYPH[item.dir ?? 'up'] : item.button}
          </div>
        ))}
      </div>
    </div>
  );
}
