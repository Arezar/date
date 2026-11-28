import { useEffect, useState } from "react";
import type { AppSettings, PageInspection } from "../shared/domain";
import { DEFAULT_SETTINGS } from "../shared/defaults";
import { getSettings } from "../storage/db";

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [inspection, setInspection] = useState<PageInspection | null>(null);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    void getSettings().then(setSettings).finally(() => setStorageReady(true));
    const refresh = () => {
      void chrome.runtime.sendMessage({ type: "GET_PAGE_INSPECTION" })
        .then((result: PageInspection | null) => setInspection(result))
        .catch(() => setInspection(null));
    };
    refresh();
    chrome.runtime.onMessage.addListener(refresh);
    return () => chrome.runtime.onMessage.removeListener(refresh);
  }, []);

  return (
    <main className="app-shell">
      <header className="header">
        <div className="brand-mark">D</div>
        <div><p className="eyebrow">PERSONAL DATING INTELLIGENCE</p><h1>VK Dating Assistant</h1></div>
      </header>
      <section className="panel-card">
        <div className="section-heading">
          <h2>Текущая страница</h2>
          <span className={inspection?.status === "ready" ? "status status-ok" : "status"}>
            {inspection?.status === "ready" ? "Анкета найдена" : "Ожидание интеграции"}
          </span>
        </div>
        {!inspection && <p className="muted">Откройте страницу VK в активной вкладке.</p>}
        {inspection?.status === "unsupported-layout" && (
          <div className="notice"><strong>DOM-адаптер пока не настроен</strong><p>{inspection.reason}</p></div>
        )}
        {inspection?.status === "no-card" && <p className="muted">{inspection.reason}</p>}
        {inspection?.status === "ready" && (
          <div className="profile-summary">
            <strong>{inspection.profile.displayName ?? "Анкета без имени"}</strong>
            <span className="muted">
              {[inspection.profile.statedAge, inspection.profile.city].filter(Boolean).join(" · ") || "Данные анкеты"}
            </span>
          </div>
        )}
      </section>
      <section className="panel-card">
        <div className="section-heading"><h2>Модель предпочтений</h2><span className="pill">Bootstrap</span></div>
        <p className="muted">Следующий шаг — подключить локальный энкодер и обучение на примерах. До накопления данных автоматические действия недоступны.</p>
        <div className="metric-row">
          <div><strong>0</strong><span>Позитивных примеров</span></div>
          <div><strong>0</strong><span>Негативных примеров</span></div>
          <div><strong>—</strong><span>Текущий score</span></div>
        </div>
      </section>
      <section className="panel-card">
        <div className="section-heading"><h2>Автоматический режим</h2><span className="status">Выключен</span></div>
        <label className="setting-row">
          <span><strong>Разрешить авто-лайкинг</strong><small>Будет доступен после проверки DOM-адаптера и готовности модели.</small></span>
          <input type="checkbox" checked={settings.autoLikeEnabled} disabled readOnly aria-label="Авто-лайкинг выключен до завершения интеграции" />
        </label>
        <p className="small-note">Переключатель заблокирован на этапе bootstrap: пока нет проверенных селекторов и рабочего Action Adapter.</p>
      </section>
      <footer><span>{storageReady ? "Локальное хранилище готово" : "Подключение хранилища…"}</span><span>v0.1.0 · local-first</span></footer>
    </main>
  );
}
