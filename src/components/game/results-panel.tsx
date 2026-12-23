import { useTranslate } from '../../i18n/use-translate';
import { computeStats, useHistoryStore } from '../../states/history-store';
import { useGameStore } from '../../states/game-store';
import { formatFrames } from '../../utils/frames';
import type { AttemptStatus } from '../../utils/types';

type StatusKey = 'results.status.pronto' | 'results.status.tarde' | 'results.status.sin-preparar';

const STATUS_KEY: Record<Exclude<AttemptStatus, 'ok'>, StatusKey> = {
  pronto: 'results.status.pronto',
  tarde: 'results.status.tarde',
  'sin-preparar': 'results.status.sin-preparar',
};

export function ResultsPanel() {
  const { t, command } = useTranslate();
  const results = useGameStore((state) => state.results);
  const session = useGameStore((state) => state.session);
  const history = useHistoryStore((state) => state.results);

  const stats = computeStats(results);
  const globalStats = computeStats(history);
  const ordered = [...results].reverse();

  return (
    <div className="card results-panel">
      <div className="card__head">
        <span className="card__title">{t('results.title')}</span>
        <span className="card__meta">
          {results.length} {t('results.attempts')}
        </span>
      </div>

      <div className="results-list">
        {ordered.length === 0 && (
          <div className="result-row">
            <span className="result-row__index">—</span>
            <span className="result-row__command">{t('results.empty')}</span>
            <span className="result-row__value">—</span>
          </div>
        )}
        {ordered.map((result) => (
          <div className="result-row" key={result.id}>
            <span className="result-row__index">{result.attemptNumber}</span>
            <span className="result-row__command">{command(result.commandId)}</span>
            <span className={`result-row__value result-row__value--${result.status}`}>
              {result.frames !== null ? (
                <>
                  {result.status === 'tarde' && (
                    <span className="result-row__flag">{t('results.status.tarde')}</span>
                  )}
                  {formatFrames(result.frames)}f
                </>
              ) : (
                t(STATUS_KEY[result.status as Exclude<AttemptStatus, 'ok'>])
              )}
            </span>
          </div>
        ))}
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-box__label">{t('results.average')}</div>
          <div className="stat-box__value">
            {stats.average !== null ? formatFrames(stats.average) : '—'}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-box__label">{t('results.best')}</div>
          <div className="stat-box__value stat-box__value--best">
            {stats.best !== null ? formatFrames(stats.best) : '—'}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-box__label">{t('results.worst')}</div>
          <div className="stat-box__value stat-box__value--worst">
            {stats.worst !== null ? formatFrames(stats.worst) : '—'}
          </div>
        </div>
      </div>

      <div className="history-note">
        <span>
          {t('results.session')}: {results.length}
          {session ? ` / ${session.total}` : ''}
        </span>
        <span>
          {t('results.saved')}: {globalStats.count} · {t('results.best')}{' '}
          {globalStats.best !== null ? formatFrames(globalStats.best) : '—'} ·{' '}
          {t('results.worst')} {globalStats.worst !== null ? formatFrames(globalStats.worst) : '—'}
        </span>
      </div>
    </div>
  );
}
