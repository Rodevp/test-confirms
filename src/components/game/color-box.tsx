import { useTranslate } from '../../i18n/use-translate';
import { useGameStore } from '../../states/game-store';
import { HIT_COLOR, mixLine, mixPanel, withAlpha } from '../../utils/colors';

/**
 * Cuadro de senal: va aparte de los comandos y es el unico elemento con
 * color. Va variando con el ruido de la pelea y se pone azul en el hit.
 */
export function ColorBox() {
  const { t } = useTranslate();
  const boxColor = useGameStore((state) => state.boxColor);
  const attempt = useGameStore((state) => state.attempt);

  const isHit = attempt?.phase === 'timed';

  const style = !boxColor
    ? undefined
    : {
        background: isHit ? mixPanel(HIT_COLOR, 0.55) : mixPanel(boxColor, 0.26),
        borderColor: isHit ? HIT_COLOR : mixLine(boxColor, 0.7),
        boxShadow: isHit
          ? `0 0 0 2px ${withAlpha(HIT_COLOR, 0.9)}, 0 0 42px ${withAlpha(HIT_COLOR, 0.45)}`
          : `0 0 26px ${withAlpha(boxColor, 0.3)}`,
      };

  const status = isHit
    ? t('game.signalHit')
    : boxColor
      ? t('game.signalWatch')
      : t('game.signalReady');

  return (
    <div className="color-box">
      <div className="color-box__head">
        <span className="color-box__label">{t('game.signalTitle')}</span>
        <span className={`color-box__status ${isHit ? 'color-box__status--hit' : ''}`}>
          {status}
        </span>
      </div>
      <div
        className={`color-box__screen ${isHit ? 'color-box__screen--hit' : ''}`}
        style={style}
      />
    </div>
  );
}
