import { useNavigate } from 'react-router-dom';
import { LuPlay, LuRotateCcw, LuSquare, LuTrophy } from 'react-icons/lu';
import { ColorBox } from '../components/game/color-box';
import { CommandPanel } from '../components/game/command-panel';
import { InputHistoryBar } from '../components/game/input-history-bar';
import { ResultsPanel } from '../components/game/results-panel';
import { SessionHud } from '../components/game/session-hud';
import { useTranslate } from '../i18n/use-translate';
import { useGameStore } from '../states/game-store';
import { formatFrames } from '../utils/frames';

export function GameRoute() {
  const navigate = useNavigate();
  const { t } = useTranslate();
  const session = useGameStore((state) => state.session);
  const running = useGameStore((state) => state.running);
  const results = useGameStore((state) => state.results);
  const attempt = useGameStore((state) => state.attempt);
  const startSession = useGameStore((state) => state.startSession);
  const stopSession = useGameStore((state) => state.stopSession);

  const completed = Boolean(session) && !running && results.length >= (session?.total ?? 0);

  if (!session) {
    return (
      <div className="menu-wrap">
        <div className="menu-card">
          <h1 className="menu-card__title">{t('game.noSession')}</h1>
          <p className="menu-card__subtitle">{t('game.noSessionDesc')}</p>
          <button className="button-primary" type="button" onClick={startSession}>
            <LuPlay />
            {t('menu.start')}
          </button>
          <button className="button-secondary" type="button" onClick={() => navigate('/')}>
            {t('game.backMenu')}
          </button>
        </div>
      </div>
    );
  }

  const valid = results.filter((result) => result.status === 'ok' && result.frames !== null);
  const average =
    valid.length > 0
      ? valid.reduce((sum, result) => sum + (result.frames ?? 0), 0) / valid.length
      : null;

  return (
    <>
      {completed && (
        <div className="summary-banner">
          <LuTrophy size={22} />
          <div>
            <strong>{t('session.completed')}</strong>
            <div className="summary-banner__meta">
              {results.length} {t('results.attempts')} · {t('session.hits')} {valid.length} ·{' '}
              {t('results.average')}{' '}
              {average !== null ? `${formatFrames(average)} ${t('session.framesWord')}` : t('session.noHits')}
            </div>
          </div>
        </div>
      )}

      <SessionHud />

      <div className="game-grid">
        <InputHistoryBar />
        <div className="game-grid__center">
          <ColorBox />
          <CommandPanel attempt={attempt} />
        </div>
        <ResultsPanel />
      </div>

      <div className="button-row">
        <button className="button-secondary" type="button" onClick={stopSession}>
          <LuSquare />
          {t('game.stop')}
        </button>
        <button className="button-secondary" type="button" onClick={startSession}>
          <LuRotateCcw />
          {t('game.restart')}
        </button>
      </div>
    </>
  );
}
