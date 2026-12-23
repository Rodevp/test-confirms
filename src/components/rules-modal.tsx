import { animated, useSpring } from '@react-spring/web';
import { LuX } from 'react-icons/lu';
import { useEscapeKey } from '../hooks/use-escape-key';
import { useTranslate } from '../i18n/use-translate';
import {
  BUTTON_LETTER,
  CLASSIC_BUTTON_START_COMMANDS,
  CLASSIC_COMMANDS,
  NRS_COMMANDS,
  NRS_HIT,
  stepLabel,
} from '../utils/commands';
import { DIFFICULTIES } from '../utils/difficulty';
import type { Step } from '../utils/types';

interface RulesModalProps {
  onClose: () => void;
}

const classicSteps = (steps: Step[]): string => steps.map(stepLabel).join(' ');

export function RulesModal({ onClose }: RulesModalProps) {
  useEscapeKey(onClose);
  const { t, difficulty: difficultyLabel } = useTranslate();

  const { opacity, transform } = useSpring({
    from: { opacity: 0, transform: -14 },
    to: { opacity: 1, transform: 0 },
    config: { tension: 230, friction: 24 },
  });

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <animated.div
        className="modal"
        style={{
          opacity,
          transform: transform.to((value) => `translateY(${value}px)`),
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal__head">
          <h2 className="modal__title">{t('rules.title')}</h2>
          <button className="modal__close" type="button" onClick={onClose} aria-label={t('rules.close')}>
            <LuX />
          </button>
        </div>

        <div className="rules-list">
          <div className="rules-item">
            <span className="rules-item__index">1</span>
            <div className="rules-item__body">
              <h3>{t('rules.r1.title')}</h3>
              <p>{t('rules.r1.body')}</p>
            </div>
          </div>

          <div className="rules-item">
            <span className="rules-item__index">2</span>
            <div className="rules-item__body">
              <h3>{t('rules.r2.title')}</h3>
              <p>{t('rules.r2.body')}</p>
            </div>
          </div>

          <div className="rules-item">
            <span className="rules-item__index">3</span>
            <div className="rules-item__body">
              <h3>{t('rules.r3.title')}</h3>
              <p>{t('rules.r3.body')}</p>
            </div>
          </div>

          <div className="rules-item">
            <span className="rules-item__index">4</span>
            <div className="rules-item__body">
              <h3>{t('rules.r4.title')}</h3>
              <p>{t('rules.r4.body')}</p>
            </div>
          </div>
        </div>

        <div className="menu-section">
          <div className="menu-section__label">{t('rules.classicCommands')}</div>
          <table className="rules-table">
            <tbody>
              {CLASSIC_COMMANDS.map((command) => (
                <tr key={command.id}>
                  <td>{command.id}</td>
                  <td>{classicSteps(command.steps)}</td>
                  <td>
                    {CLASSIC_BUTTON_START_COMMANDS.includes(command.id)
                      ? t('rules.classicPattern.button')
                      : t('rules.classicPattern.motion')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="menu-section">
          <div className="menu-section__label">{t('rules.nrsCommands')}</div>
          <table className="rules-table">
            <tbody>
              {NRS_COMMANDS.map((command) => (
                <tr key={command.id}>
                  <td>{command.name}</td>
                  <td>
                    + golpe ({Object.entries(BUTTON_LETTER).map(([number, letter]) => `${number}:${letter}`).join(' ')})
                  </td>
                </tr>
              ))}
              <tr>
                <td>{NRS_HIT.name}</td>
                <td>{t('rules.nrsDoubleHit')}</td>
              </tr>
            </tbody>
          </table>
          <p className="rules-note">{t('rules.nrsNote')}</p>
        </div>

        <div className="menu-section">
          <div className="menu-section__label">{t('rules.window')}</div>
          <table className="rules-table">
            <tbody>
              {DIFFICULTIES.map((difficulty) => (
                <tr key={difficulty.id}>
                  <td>{difficultyLabel(difficulty.id)}</td>
                  <td>{difficulty.hint}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="menu-section">
          <div className="menu-section__label">{t('rules.controls')}</div>
          <div className="key-grid">
            <div>
              <strong>{t('rules.controls.dirs')}</strong>
              {t('rules.controls.dirsBody')}
            </div>
            <div>
              <strong>{t('rules.controls.buttons')}</strong>
              {t('rules.controls.buttonsBody')}
            </div>
            <div>
              <strong>{t('rules.controls.pad')}</strong>
              {t('rules.controls.padBody')}
            </div>
            <div>
              <strong>{t('rules.controls.stick')}</strong>
              {t('rules.controls.stickBody')}
            </div>
          </div>
        </div>
      </animated.div>
    </div>
  );
}
