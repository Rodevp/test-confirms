import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuCircleHelp, LuGamepad2, LuPlay, LuTarget } from 'react-icons/lu';
import { RulesModal } from '../components/rules-modal';
import { useTranslate } from '../i18n/use-translate';
import { useGameStore } from '../states/game-store';
import { useSettingsStore } from '../states/settings-store';
import { ATTEMPT_OPTIONS, DIFFICULTIES } from '../utils/difficulty';
import type { Mode } from '../utils/types';

export function HomeRoute() {
  const navigate = useNavigate();
  const [showRules, setShowRules] = useState(false);
  const { t, difficulty: difficultyLabel } = useTranslate();

  const mode = useSettingsStore((state) => state.mode);
  const difficulty = useSettingsStore((state) => state.difficulty);
  const totalAttempts = useSettingsStore((state) => state.totalAttempts);
  const setMode = useSettingsStore((state) => state.setMode);
  const setDifficulty = useSettingsStore((state) => state.setDifficulty);
  const setTotalAttempts = useSettingsStore((state) => state.setTotalAttempts);

  const start = () => {
    useGameStore.getState().startSession();
    navigate('/game');
  };

  const selectMode = (value: Mode) => setMode(value);

  return (
    <div className="menu-wrap">
      <div className="menu-card">
        <h1 className="menu-card__title">{t('menu.title')}</h1>
        <p className="menu-card__subtitle">{t('menu.subtitle')}</p>

        <div className="menu-section">
          <div className="menu-section__label">{t('menu.mode')}</div>
          <div className="mode-grid">
            <button
              type="button"
              className={`mode-card ${mode === 'classic' ? 'mode-card--active' : ''}`}
              onClick={() => selectMode('classic')}
            >
              <span className="mode-card__top">
                <LuGamepad2 />
                {t('menu.classic')}
              </span>
              <span className="mode-card__desc">{t('menu.classicDesc')}</span>
            </button>

            <button
              type="button"
              className={`mode-card ${mode === 'nrs' ? 'mode-card--active' : ''}`}
              onClick={() => selectMode('nrs')}
            >
              <span className="mode-card__top">
                <LuTarget />
                {t('menu.nrs')}
              </span>
              <span className="mode-card__desc">{t('menu.nrsDesc')}</span>
            </button>
          </div>
        </div>

        <div className="menu-section">
          <div className="menu-section__label">{t('menu.difficulty')}</div>
          <div className="option-row">
            {DIFFICULTIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`option-chip ${difficulty === item.id ? 'option-chip--active' : ''}`}
                onClick={() => setDifficulty(item.id)}
              >
                {difficultyLabel(item.id)}
                <span className="option-chip__hint">{item.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="menu-section">
          <div className="menu-section__label">{t('menu.attempts')}</div>
          <div className="option-row">
            {ATTEMPT_OPTIONS.map((amount) => (
              <button
                key={amount}
                type="button"
                className={`option-chip ${totalAttempts === amount ? 'option-chip--active' : ''}`}
                onClick={() => setTotalAttempts(amount)}
              >
                {amount}
              </button>
            ))}
          </div>
        </div>

        <button className="button-primary" type="button" onClick={start}>
          <LuPlay />
          {t('menu.start')}
        </button>

        <button className="button-secondary" type="button" onClick={() => setShowRules(true)}>
          <LuCircleHelp />
          {t('menu.explained')}
        </button>
      </div>

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </div>
  );
}
