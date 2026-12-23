import { Link, useLocation } from 'react-router-dom';
import { LuArrowLeft, LuGamepad2, LuMoon, LuSun } from 'react-icons/lu';
import { useTranslate } from '../i18n/use-translate';
import { useSettingsStore } from '../states/settings-store';
import type { Language } from '../i18n/strings';

const LANGUAGES: Language[] = ['es', 'en'];

export function Header() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const { t, language } = useTranslate();
  const theme = useSettingsStore((state) => state.theme);
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const toggleTheme = useSettingsStore((state) => state.toggleTheme);

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <span className="app-header__icon">
          <LuGamepad2 />
        </span>
        test reactions
        <span className="app-header__tag">{t('app.tag')}</span>
      </div>

      <div className="app-header__actions">
        <div className="toggle-group" role="group" aria-label={t('app.language')}>
          {LANGUAGES.map((code) => (
            <button
              key={code}
              type="button"
              className={`toggle-option ${language === code ? 'toggle-option--active' : ''}`}
              onClick={() => setLanguage(code)}
            >
              {code === 'es' ? t('lang.es') : t('lang.en')}
            </button>
          ))}
        </div>

        <button
          className="icon-button"
          type="button"
          onClick={toggleTheme}
          aria-label={t('app.theme')}
          title={t('app.theme')}
        >
          {theme === 'dark' ? <LuMoon /> : <LuSun />}
        </button>

        {!isHome && (
          <Link className="link-button" to="/">
            <LuArrowLeft />
            {t('app.menu')}
          </Link>
        )}
      </div>
    </header>
  );
}
