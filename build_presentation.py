"""Build standalone HTML presentation with base64-embedded screenshots."""
import base64, os

SS = "screenshots"

def img(fname):
    path = os.path.join(SS, fname)
    if not os.path.exists(path):
        return f'<div style="background:#1e293b;height:300px;display:flex;align-items:center;justify-content:center;color:#475569;font-size:13px;">{fname} not found</div>'
    data = base64.b64encode(open(path, "rb").read()).decode()
    return f'<img src="data:image/png;base64,{data}" style="width:100%;display:block;" />'

def browser_frame(title, img_tag):
    return f'''
    <div class="screenshot-card">
      <div class="screenshot-header">
        <div class="browser-dots">
          <div class="dot dot-red"></div>
          <div class="dot dot-yellow"></div>
          <div class="dot dot-green"></div>
        </div>
        <div class="browser-url">{title}</div>
      </div>
      {img_tag}
    </div>'''

def mobile_frame(title, img_tag):
    return f'''
    <div class="mobile-frame-outer">
      <div class="mobile-label">{title}</div>
      <div class="mobile-device">
        <div class="mobile-notch"></div>
        <div class="mobile-screen">{img_tag}</div>
      </div>
    </div>'''

CSS = '''
    :root {
      --blue:#2563eb; --blue-dark:#1e40af; --slate:#1e293b;
      --slate-mid:#475569; --white:#ffffff;
    }
    *{margin:0;padding:0;box-sizing:border-box;}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:#0f172a;color:#fff;line-height:1.6;}

    /* ── Slides ── */
    .slide{min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:60px 80px;position:relative;overflow:hidden;}
    .slide-divider{height:1px;background:linear-gradient(90deg,transparent,#334155,transparent);}

    /* ── Title slide ── */
    .slide-title{background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 50%,#0f172a 100%);align-items:center;text-align:center;}
    .slide-title::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(59,130,246,0.2) 0%,transparent 70%);}
    .logo-big{width:80px;height:80px;background:#2563eb;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:36px;margin:0 auto 24px;box-shadow:0 0 60px rgba(37,99,235,0.5);position:relative;z-index:1;}
    .title-badge{display:inline-block;background:rgba(37,99,235,0.2);border:1px solid rgba(37,99,235,0.4);color:#93c5fd;font-size:13px;font-weight:600;letter-spacing:2px;text-transform:uppercase;padding:6px 16px;border-radius:100px;margin-bottom:20px;position:relative;z-index:1;}
    .slide-title h1{font-size:64px;font-weight:800;letter-spacing:-2px;position:relative;z-index:1;background:linear-gradient(135deg,#fff,#93c5fd);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .slide-title .subtitle{font-size:20px;color:#94a3b8;margin-top:12px;position:relative;z-index:1;max-width:700px;}
    .tech-pills{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:40px;position:relative;z-index:1;}
    .tech-pill{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#cbd5e1;padding:6px 16px;border-radius:100px;font-size:14px;font-weight:500;}
    .meta-info{margin-top:60px;display:flex;gap:40px;justify-content:center;position:relative;z-index:1;}
    .meta-item{text-align:center;}
    .meta-item .label{font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:1px;}
    .meta-item .value{font-size:15px;color:#e2e8f0;margin-top:4px;}

    /* ── Section header ── */
    .slide-header{background:#0f172a;border-bottom:1px solid #1e293b;padding:50px 80px 36px;}
    .section-number{font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#3b82f6;margin-bottom:8px;}
    .section-title{font-size:38px;font-weight:800;letter-spacing:-1px;color:#f8fafc;}
    .section-subtitle{font-size:17px;color:#64748b;margin-top:8px;}

    /* ── Content ── */
    .slide-content{background:#0f172a;padding:40px 80px 60px;}
    .two-col{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start;}
    .three-col{display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px;align-items:start;}

    /* ── Screenshot card ── */
    .screenshot-card{background:#1e293b;border:1px solid #334155;border-radius:16px;overflow:hidden;margin-bottom:20px;}
    .screenshot-header{padding:10px 16px;display:flex;align-items:center;gap:8px;border-bottom:1px solid #334155;}
    .browser-dots{display:flex;gap:5px;}
    .dot{width:10px;height:10px;border-radius:50%;}
    .dot-red{background:#ef4444;} .dot-yellow{background:#eab308;} .dot-green{background:#22c55e;}
    .browser-url{font-family:monospace;font-size:12px;color:#64748b;margin-left:8px;}
    .screenshot-caption{padding:10px 16px;font-size:13px;color:#64748b;border-top:1px solid #334155;}
    .screenshot-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:24px;}
    .screenshot-grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-top:24px;}

    /* ── Mobile frames ── */
    .mobile-frames-row{display:flex;gap:32px;justify-content:center;margin-top:24px;flex-wrap:wrap;}
    .mobile-frame-outer{display:flex;flex-direction:column;align-items:center;gap:12px;}
    .mobile-label{font-size:13px;color:#94a3b8;text-align:center;}
    .mobile-device{background:#1e293b;border:3px solid #334155;border-radius:36px;overflow:hidden;width:220px;box-shadow:0 20px 60px rgba(0,0,0,0.5);position:relative;}
    .mobile-notch{width:80px;height:20px;background:#0f172a;border-radius:0 0 14px 14px;margin:0 auto;position:relative;z-index:2;}
    .mobile-screen{overflow:hidden;}
    .mobile-screen img{width:100%;display:block;}

    /* ── Arch diagram ── */
    .arch-diagram{display:flex;align-items:center;gap:16px;justify-content:center;margin:32px 0;flex-wrap:wrap;}
    .arch-box{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:20px 28px;text-align:center;min-width:160px;}
    .arch-box .arch-icon{font-size:28px;margin-bottom:8px;}
    .arch-box .arch-name{font-size:15px;font-weight:700;color:#f1f5f9;}
    .arch-box .arch-tech{font-size:12px;color:#64748b;margin-top:4px;}
    .arch-box .arch-port{font-size:11px;color:#3b82f6;margin-top:6px;font-family:monospace;}
    .arch-arrow{color:#475569;font-size:24px;}

    /* ── Role cards ── */
    .role-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:28px;}
    .role-card{border-radius:16px;padding:28px;border:1px solid;}
    .role-card.admin{background:rgba(220,38,38,0.08);border-color:rgba(220,38,38,0.25);}
    .role-card.teacher{background:rgba(37,99,235,0.08);border-color:rgba(37,99,235,0.25);}
    .role-card.student{background:rgba(22,163,74,0.08);border-color:rgba(22,163,74,0.25);}
    .role-card .role-icon{font-size:28px;margin-bottom:10px;}
    .role-card h3{font-size:18px;font-weight:800;margin-bottom:4px;}
    .role-card.admin h3{color:#f87171;} .role-card.teacher h3{color:#60a5fa;} .role-card.student h3{color:#4ade80;}
    .role-card .login-info{font-family:monospace;font-size:12px;padding:8px 12px;border-radius:8px;margin:10px 0;}
    .role-card.admin .login-info{background:rgba(220,38,38,0.15);color:#fca5a5;}
    .role-card.teacher .login-info{background:rgba(37,99,235,0.15);color:#93c5fd;}
    .role-card.student .login-info{background:rgba(22,163,74,0.15);color:#86efac;}
    .role-card ul{list-style:none;margin-top:10px;}
    .role-card ul li{font-size:13px;color:#94a3b8;padding:3px 0;display:flex;align-items:flex-start;gap:8px;}
    .role-card ul li::before{content:'✓';color:#22c55e;flex-shrink:0;}

    /* ── Lesson types ── */
    .lesson-types{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px;}
    .lesson-badge{padding:7px 18px;border-radius:100px;font-size:14px;font-weight:600;border:1px solid;}
    .lb-lec{background:rgba(59,130,246,0.15);color:#93c5fd;border-color:rgba(59,130,246,0.3);}
    .lb-prac{background:rgba(34,197,94,0.15);color:#86efac;border-color:rgba(34,197,94,0.3);}
    .lb-lab{background:rgba(168,85,247,0.15);color:#d8b4fe;border-color:rgba(168,85,247,0.3);}
    .lb-credit{background:rgba(234,179,8,0.15);color:#fde047;border-color:rgba(234,179,8,0.3);}
    .lb-exam{background:rgba(249,115,22,0.15);color:#fdba74;border-color:rgba(249,115,22,0.3);}
    .lb-retake{background:rgba(236,72,153,0.15);color:#f9a8d4;border-color:rgba(236,72,153,0.3);}
    .lb-comm{background:rgba(220,38,38,0.15);color:#fca5a5;border-color:rgba(220,38,38,0.3);}

    /* ── Model cards ── */
    .model-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:28px;}
    .model-card{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:16px;}
    .model-card h4{font-size:13px;font-weight:700;color:#3b82f6;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #334155;}
    .model-field{font-size:12px;color:#94a3b8;padding:3px 0;font-family:monospace;}
    .model-field span{color:#64748b;}

    /* ── API endpoints ── */
    .endpoint-list{display:flex;flex-direction:column;gap:8px;margin-top:20px;}
    .endpoint{display:flex;align-items:center;gap:12px;background:#1e293b;border:1px solid #334155;border-radius:8px;padding:10px 16px;font-size:13px;}
    .method{font-family:monospace;font-size:11px;font-weight:700;padding:3px 8px;border-radius:4px;min-width:50px;text-align:center;}
    .get{background:rgba(34,197,94,0.15);color:#4ade80;}
    .post{background:rgba(59,130,246,0.15);color:#60a5fa;}
    .put{background:rgba(234,179,8,0.15);color:#fde047;}
    .delete{background:rgba(220,38,38,0.15);color:#f87171;}
    .endpoint-path{font-family:monospace;color:#e2e8f0;flex:1;}
    .endpoint-desc{color:#64748b;font-size:12px;}

    /* ── Stats ── */
    .stats-row{display:flex;gap:20px;margin-top:32px;}
    .stat-box{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:24px;text-align:center;flex:1;}
    .stat-box .num{font-size:40px;font-weight:800;color:#3b82f6;}
    .stat-box .lbl{font-size:13px;color:#64748b;margin-top:4px;}

    /* ── Feature grid ── */
    .feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:28px;}
    .feature-card{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:22px;}
    .feature-card .icon{font-size:26px;margin-bottom:10px;}
    .feature-card h3{font-size:15px;font-weight:700;color:#f1f5f9;margin-bottom:6px;}
    .feature-card p{font-size:13px;color:#64748b;line-height:1.5;}

    /* ── Code block ── */
    .code-block{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:20px;font-family:'Courier New',monospace;font-size:12px;color:#94a3b8;line-height:1.7;}
    .kw{color:#c084fc;} .fn{color:#60a5fa;} .str{color:#86efac;} .cm{color:#475569;}

    /* ── Final slide ── */
    .slide-final{background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 50%,#0f172a 100%);align-items:center;text-align:center;}
    .slide-final::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(59,130,246,0.15) 0%,transparent 70%);}
    .creds-grid{display:flex;gap:20px;margin-top:36px;justify-content:center;position:relative;z-index:1;flex-wrap:wrap;}
    .cred-box{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:18px 24px;text-align:left;min-width:220px;}
    .cred-role{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#64748b;margin-bottom:8px;}
    .cred-line{font-family:monospace;font-size:13px;color:#e2e8f0;padding:2px 0;}
    .cred-line span{color:#64748b;}

    /* ── Info boxes ── */
    .info-box{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:16px 20px;font-size:13px;color:#64748b;display:flex;gap:12px;align-items:center;margin-top:20px;}
'''

def build():
    parts = []

    parts.append(f'''<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>MTUCI V2 — Презентация проекта</title>
  <style>{CSS}</style>
</head>
<body>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 1 — TITLE
    # ═══════════════════════════════════════════════
    parts.append('''
<div class="slide slide-title">
  <div class="logo-big">🎓</div>
  <div class="title-badge">Учебный проект · МТУСИ · 2026</div>
  <h1>MTUCI V2</h1>
  <p class="subtitle">Образовательная платформа для управления курсами,<br>расписанием и журналом оценок</p>
  <div class="tech-pills">
    <span class="tech-pill">🐍 Python 3.12</span>
    <span class="tech-pill">⚡ FastAPI</span>
    <span class="tech-pill">⚛️ React 18</span>
    <span class="tech-pill">🎨 Tailwind CSS</span>
    <span class="tech-pill">🐘 PostgreSQL 16</span>
    <span class="tech-pill">🐳 Docker Compose</span>
    <span class="tech-pill">🔐 JWT Auth</span>
    <span class="tech-pill">📅 TypeScript</span>
  </div>
  <div class="meta-info">
    <div class="meta-item">
      <div class="label">Предмет</div>
      <div class="value">Программно-конфигурируемые архитектуры</div>
    </div>
    <div class="meta-item">
      <div class="label">Версия</div>
      <div class="value">2.0.0</div>
    </div>
    <div class="meta-item">
      <div class="label">Дата</div>
      <div class="value">Апрель 2026</div>
    </div>
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 2 — LOGIN PAGE SCREENSHOT
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">01 / Авторизация</div>
  <div class="section-title">Страница входа</div>
  <div class="section-subtitle">JWT-авторизация, 3 роли, кнопки быстрого входа</div>
</div>
<div class="slide-content">
  {browser_frame("localhost:3000/login — Вход в систему", img("login.png"))}
  <div class="info-box">🔐 Токен живёт 7 дней (ACCESS_TOKEN_EXPIRE_MINUTES=10080) · хранится в localStorage через Zustand persist · при 401 — автоматический редирект на /login</div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 3 — ARCHITECTURE
    # ═══════════════════════════════════════════════
    parts.append('''
<div class="slide-header">
  <div class="section-number">02 / Архитектура</div>
  <div class="section-title">Три сервиса в одном Docker Compose</div>
  <div class="section-subtitle">Полная изоляция, единый запуск: <code style="color:#3b82f6">docker compose up --build</code></div>
</div>
<div class="slide-content">
  <div class="arch-diagram">
    <div class="arch-box">
      <div class="arch-icon">🌐</div>
      <div class="arch-name">Frontend</div>
      <div class="arch-tech">React 18 + Vite + TS<br>Tailwind CSS + Zustand</div>
      <div class="arch-port">:3000</div>
    </div>
    <div class="arch-arrow">→ HTTP →</div>
    <div class="arch-box" style="border-color:#3b82f6;background:rgba(37,99,235,0.08)">
      <div class="arch-icon">⚡</div>
      <div class="arch-name">Backend API</div>
      <div class="arch-tech">FastAPI + SQLAlchemy 2<br>Pydantic v2 + passlib</div>
      <div class="arch-port">:8000/api</div>
    </div>
    <div class="arch-arrow">→ SQL →</div>
    <div class="arch-box">
      <div class="arch-icon">🐘</div>
      <div class="arch-name">Database</div>
      <div class="arch-tech">PostgreSQL 16-alpine<br>healthcheck + volume</div>
      <div class="arch-port">:5432 (internal)</div>
    </div>
  </div>
  <div class="two-col" style="margin-top:28px;">
    <div class="code-block">
<span class="cm"># backend/app/</span>
├── <span class="fn">main.py</span>          <span class="cm"># FastAPI app + CORS + startup</span>
├── <span class="fn">database.py</span>     <span class="cm"># engine + session + Base</span>
├── models/models.py  <span class="cm"># ORM: 7 моделей</span>
├── schemas/schemas.py <span class="cm"># Pydantic v2 I/O</span>
├── api/              <span class="cm"># auth, users, groups,</span>
│                     <span class="cm"># courses, lessons,</span>
│                     <span class="cm"># grades, announcements</span>
├── core/security.py  <span class="cm"># JWT HS256 + bcrypt</span>
├── core/deps.py      <span class="cm"># role guards</span>
└── services/seed.py  <span class="cm"># demo-данные при старте</span>
    </div>
    <div class="code-block">
<span class="cm"># frontend/src/</span>
├── pages/
│   ├── <span class="fn">LoginPage</span>
│   ├── <span class="fn">DashboardPage</span>
│   ├── <span class="fn">SchedulePage</span>   <span class="cm"># неделя/месяц/список</span>
│   ├── <span class="fn">CoursesPage</span>
│   ├── <span class="fn">GradebookPage</span>
│   ├── <span class="fn">GroupsPage</span>
│   ├── <span class="fn">UsersPage</span>
│   └── <span class="fn">ProfilePage</span>
├── components/LessonModal
├── store/authStore    <span class="cm"># Zustand + persist</span>
└── api/client.ts      <span class="cm"># Axios + interceptors</span>
    </div>
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 4 — DASHBOARD (admin)
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">03 / Дашборд</div>
  <div class="section-title">Главная страница — Администратор</div>
  <div class="section-subtitle">Статистика, ближайшие занятия, объявления, мои курсы</div>
</div>
<div class="slide-content">
  {browser_frame("localhost:3000 — Дашборд (Администратор)", img("dashboard.png"))}
  <div class="info-box">📊 Карточки: всего курсов · занятий на неделе · объявлений.  Лента ближайших 5 занятий.  Объявления справа.  Карточки курсов снизу.</div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 5 — SCHEDULE
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">04 / Расписание</div>
  <div class="section-title">Три режима просмотра + фильтры</div>
  <div class="section-subtitle">7 типов занятий, цветовая кодировка, навигация по неделям и месяцам</div>
</div>
<div class="slide-content">
  <div class="lesson-types">
    <span class="lesson-badge lb-lec">📘 Лекция</span>
    <span class="lesson-badge lb-prac">📗 Практическое занятие</span>
    <span class="lesson-badge lb-lab">🔬 Лабораторное занятие</span>
    <span class="lesson-badge lb-credit">📝 Зачёт</span>
    <span class="lesson-badge lb-exam">📋 Экзамен</span>
    <span class="lesson-badge lb-retake">🔄 Пересдача</span>
    <span class="lesson-badge lb-comm">⚖️ Комиссия</span>
  </div>
  <div class="screenshot-grid-3" style="margin-top:20px;">
    {browser_frame("Неделя — 7 колонок по дням", img("schedule_week.png"))}
    {browser_frame("Месяц — календарная сетка с точками", img("schedule_month.png"))}
    {browser_frame("Список — линейный вид", img("schedule_list.png"))}
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 6 — SCHEDULE FILTERS
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">05 / Расписание — фильтры</div>
  <div class="section-title">Фильтрация по типу занятия и группе</div>
  <div class="section-subtitle">Для admin/teacher — выбор любой группы; для студента — только своя группа</div>
</div>
<div class="slide-content">
  <div class="two-col">
    {browser_frame("Панель фильтров открыта", img("schedule_filters.png"))}
    <div>
      <h3 style="color:#94a3b8;font-size:13px;text-transform:uppercase;letter-spacing:1px;margin-bottom:16px;">Что можно фильтровать</h3>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div style="background:#1e293b;border:1px solid #334155;padding:14px 18px;border-radius:10px;">
          <div style="color:#e2e8f0;font-weight:700;margin-bottom:6px;">По типу занятия</div>
          <div style="color:#64748b;font-size:13px;">Чекбоксы с цветными бейджами для каждого из 7 типов. Можно включить/выключить любой набор.</div>
        </div>
        <div style="background:#1e293b;border:1px solid #334155;padding:14px 18px;border-radius:10px;">
          <div style="color:#e2e8f0;font-weight:700;margin-bottom:6px;">По группе (admin / teacher)</div>
          <div style="color:#64748b;font-size:13px;">Выпадающий список всех групп. "Все группы" — показывает полное расписание.</div>
        </div>
        <div style="background:#1e293b;border:1px solid #334155;padding:14px 18px;border-radius:10px;">
          <div style="color:#e2e8f0;font-weight:700;margin-bottom:6px;">Создание занятия</div>
          <div style="color:#64748b;font-size:13px;">Кнопка "+ Занятие" видна только teacher/admin. Форма с полями: тип, дата, время, аудитория, группы.</div>
        </div>
      </div>
    </div>
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 7 — COURSES
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">06 / Курсы</div>
  <div class="section-title">Управление курсами</div>
  <div class="section-subtitle">Карточки курсов с преподавателем и группами; создание/редактирование для teacher/admin</div>
</div>
<div class="slide-content">
  {browser_frame("localhost:3000/courses — Курсы (Администратор)", img("courses.png"))}
  <div class="info-box">📚 Каждый курс: название, описание, преподаватель, список групп-участников.  Фильтрация по роли — студент видит только курсы своей группы.</div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 8 — GRADEBOOK
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">07 / Журнал оценок</div>
  <div class="section-title">Сводная таблица оценок</div>
  <div class="section-subtitle">Студенты × Курсы; цветные кружки; экспорт в CSV; форма выставления оценок</div>
</div>
<div class="slide-content">
  <div class="two-col">
    {browser_frame("Журнал оценок — Admin/Teacher (сводная таблица)", img("gradebook.png"))}
    <div>
      <h3 style="color:#94a3b8;font-size:13px;text-transform:uppercase;letter-spacing:1px;margin-bottom:14px;">Цветовая кодировка</h3>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">
        <div style="display:flex;align-items:center;gap:12px;background:#1e293b;border:1px solid #334155;padding:12px 16px;border-radius:8px;">
          <div style="width:32px;height:32px;border-radius:50%;background:#dcfce7;color:#16a34a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;">5</div>
          <span style="color:#94a3b8;">Отлично — зелёный</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px;background:#1e293b;border:1px solid #334155;padding:12px 16px;border-radius:8px;">
          <div style="width:32px;height:32px;border-radius:50%;background:#dbeafe;color:#2563eb;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;">4</div>
          <span style="color:#94a3b8;">Хорошо — синий</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px;background:#1e293b;border:1px solid #334155;padding:12px 16px;border-radius:8px;">
          <div style="width:32px;height:32px;border-radius:50%;background:#fef9c3;color:#ca8a04;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;">3</div>
          <span style="color:#94a3b8;">Удовлетворительно — жёлтый</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px;background:#1e293b;border:1px solid #334155;padding:12px 16px;border-radius:8px;">
          <div style="width:32px;height:32px;border-radius:50%;background:#fee2e2;color:#dc2626;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;">2</div>
          <span style="color:#94a3b8;">Неудовлетворительно — красный</span>
        </div>
      </div>
      <h3 style="color:#94a3b8;font-size:13px;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;">Фишки журнала</h3>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <span style="background:#1e293b;border:1px solid #334155;padding:6px 14px;border-radius:100px;font-size:12px;color:#94a3b8;">📤 Экспорт CSV</span>
        <span style="background:#1e293b;border:1px solid #334155;padding:6px 14px;border-radius:100px;font-size:12px;color:#94a3b8;">🔍 Фильтр по курсу</span>
        <span style="background:#1e293b;border:1px solid #334155;padding:6px 14px;border-radius:100px;font-size:12px;color:#94a3b8;">+ Выставить оценку</span>
        <span style="background:#1e293b;border:1px solid #334155;padding:6px 14px;border-radius:100px;font-size:12px;color:#94a3b8;">Каскад группа→студент</span>
      </div>
    </div>
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 9 — GROUPS & USERS
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">08 / Группы и пользователи</div>
  <div class="section-title">Управление учебными группами и пользователями</div>
  <div class="section-subtitle">CRUD, раскрывающиеся группы со списком студентов, поиск и фильтрация по роли</div>
</div>
<div class="slide-content">
  <div class="screenshot-grid-2">
    {browser_frame("localhost:3000/groups — Группы с раскрытой ИКБ-11", img("groups_expanded.png"))}
    {browser_frame("localhost:3000/users — Все пользователи (фильтр: Все)", img("users.png"))}
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 10 — ROLES: STUDENT VIEW
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">09 / Роль студента</div>
  <div class="section-title">Вид платформы глазами студента</div>
  <div class="section-subtitle">Только данные своей группы ИКБ-11 · нет кнопок создания/удаления · только свои оценки</div>
</div>
<div class="slide-content">
  <div class="screenshot-grid-3">
    {browser_frame("Дашборд студента Иванова А.Н. (ИКБ-11)", img("student_dashboard.png"))}
    {browser_frame("Расписание — только занятия ИКБ-11, нет фильтра групп", img("student_schedule.png"))}
    {browser_frame("Журнал оценок — только свои 2 оценки", img("student_gradebook.png"))}
  </div>
  <div class="info-box">🔒 Role-based access: API фильтрует данные на уровне запроса.  Студент не может изменить group_id в запросе — сервер берёт его из JWT-токена.</div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 11 — MOBILE VERSION
    # ═══════════════════════════════════════════════
    parts.append(f'''
<div class="slide-header">
  <div class="section-number">10 / Мобильная версия</div>
  <div class="section-title">Полностью адаптивный дизайн</div>
  <div class="section-subtitle">Tailwind CSS breakpoints · viewport 390×844 (iPhone 14) · навигация снизу</div>
</div>
<div class="slide-content">
  <h3 style="color:#94a3b8;font-size:13px;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Admin — мобильный вид</h3>
  <div class="mobile-frames-row">
    {mobile_frame("Дашборд", img("mobile_dashboard.png"))}
    {mobile_frame("Расписание", img("mobile_schedule.png"))}
    {mobile_frame("Курсы", img("mobile_courses.png"))}
    {mobile_frame("Журнал оценок", img("mobile_gradebook.png"))}
  </div>
  <h3 style="color:#94a3b8;font-size:13px;text-transform:uppercase;letter-spacing:1px;margin-top:32px;margin-bottom:4px;">Студент — мобильный вид</h3>
  <div class="mobile-frames-row">
    {mobile_frame("Дашборд (ИКБ-11)", img("student_mobile_dashboard.png"))}
    {mobile_frame("Расписание (ИКБ-11)", img("student_mobile_schedule.png"))}
    {mobile_frame("Мои оценки", img("student_mobile_gradebook.png"))}
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 12 — ROLES OVERVIEW
    # ═══════════════════════════════════════════════
    parts.append('''
<div class="slide-header">
  <div class="section-number">11 / Роли и доступ</div>
  <div class="section-title">Три роли с разграничением прав</div>
  <div class="section-subtitle">RBAC реализован на уровне API (FastAPI Depends) и на уровне UI (скрытие кнопок)</div>
</div>
<div class="slide-content">
  <div class="role-grid">
    <div class="role-card admin">
      <div class="role-icon">🔴</div>
      <h3>Администратор</h3>
      <div class="login-info">admin@mtuci.ru / admin123</div>
      <ul>
        <li>Полный доступ ко всем данным</li>
        <li>Управление пользователями и ролями</li>
        <li>Создание/удаление групп</li>
        <li>Расписание всех групп</li>
        <li>Управление объявлениями</li>
        <li>Сводный журнал оценок</li>
      </ul>
    </div>
    <div class="role-card teacher">
      <div class="role-icon">🔵</div>
      <h3>Преподаватель</h3>
      <div class="login-info">petrov@mtuci.ru / teacher123<br>smirnova@mtuci.ru / teacher123</div>
      <ul>
        <li>Создание/редактирование занятий</li>
        <li>Управление своими курсами</li>
        <li>Выставление оценок студентам</li>
        <li>Фильтр расписания по группам</li>
        <li>Публикация объявлений</li>
        <li>Экспорт журнала в CSV</li>
      </ul>
    </div>
    <div class="role-card student">
      <div class="role-icon">🟢</div>
      <h3>Студент</h3>
      <div class="login-info">student1@mtuci.ru / student123<br>(student1–8@mtuci.ru)</div>
      <ul>
        <li>Расписание только своей группы</li>
        <li>Курсы только своей группы</li>
        <li>Только свои оценки</li>
        <li>Объявления своей группы</li>
        <li>Нет кнопок создания/удаления</li>
        <li>Профиль с данными группы</li>
      </ul>
    </div>
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 13 — DATA MODEL
    # ═══════════════════════════════════════════════
    parts.append('''
<div class="slide-header">
  <div class="section-number">12 / Модель данных</div>
  <div class="section-title">7 ORM-моделей · PostgreSQL 16</div>
  <div class="section-subtitle">SQLAlchemy 2.0 · create_all при старте · M2M через association tables</div>
</div>
<div class="slide-content">
  <div class="model-grid">
    <div class="model-card">
      <h4>User</h4>
      <div class="model-field">id <span>PK</span></div>
      <div class="model-field">email <span>UNIQUE</span></div>
      <div class="model-field">first_name</div>
      <div class="model-field">last_name</div>
      <div class="model-field">middle_name</div>
      <div class="model-field">role <span>ENUM</span></div>
      <div class="model-field">password_hash</div>
      <div class="model-field">group_id <span>FK→Group</span></div>
      <div class="model-field">is_active <span>BOOL</span></div>
      <div class="model-field">created_at</div>
    </div>
    <div class="model-card">
      <h4>Group</h4>
      <div class="model-field">id <span>PK</span></div>
      <div class="model-field">name <span>UNIQUE</span></div>
      <div class="model-field">description</div>
      <div class="model-field">year</div>
      <div class="model-field">created_at</div>
      <div style="margin-top:14px;padding-top:10px;border-top:1px solid #334155;">
        <h4 style="font-size:13px;color:#3b82f6;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Course</h4>
        <div class="model-field">id <span>PK</span></div>
        <div class="model-field">title</div>
        <div class="model-field">description</div>
        <div class="model-field">teacher_id <span>FK→User</span></div>
        <div class="model-field">groups <span>M2M</span></div>
        <div class="model-field">created_at</div>
      </div>
    </div>
    <div class="model-card">
      <h4>Lesson</h4>
      <div class="model-field">id <span>PK</span></div>
      <div class="model-field">title</div>
      <div class="model-field">lesson_type <span>ENUM</span></div>
      <div class="model-field">course_id <span>FK opt</span></div>
      <div class="model-field">teacher_id <span>FK→User</span></div>
      <div class="model-field">date</div>
      <div class="model-field">start_time</div>
      <div class="model-field">end_time</div>
      <div class="model-field">room</div>
      <div class="model-field">notes</div>
      <div class="model-field">groups <span>M2M</span></div>
    </div>
    <div class="model-card">
      <h4>Grade</h4>
      <div class="model-field">id <span>PK</span></div>
      <div class="model-field">student_id <span>FK→User</span></div>
      <div class="model-field">teacher_id <span>FK→User</span></div>
      <div class="model-field">course_id <span>FK→Course</span></div>
      <div class="model-field">lesson_id <span>FK opt</span></div>
      <div class="model-field">value <span>FLOAT</span></div>
      <div class="model-field">grade_type</div>
      <div class="model-field">comment</div>
      <div class="model-field">date</div>
      <div style="margin-top:14px;padding-top:10px;border-top:1px solid #334155;">
        <h4 style="font-size:13px;color:#3b82f6;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">Announcement</h4>
        <div class="model-field">id <span>PK</span></div>
        <div class="model-field">title</div>
        <div class="model-field">content</div>
        <div class="model-field">author_id <span>FK→User</span></div>
        <div class="model-field">group_id <span>FK opt</span></div>
      </div>
    </div>
  </div>
  <div class="info-box" style="margin-top:20px;">🔗 M2M таблицы: <code style="color:#3b82f6">course_groups</code> (Course ↔ Group) · <code style="color:#3b82f6">lesson_groups</code> (Lesson ↔ Group)</div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 14 — API
    # ═══════════════════════════════════════════════
    parts.append('''
<div class="slide-header">
  <div class="section-number">13 / REST API</div>
  <div class="section-title">Полный CRUD по всем сущностям</div>
  <div class="section-subtitle">Swagger UI: <code style="color:#3b82f6">http://localhost:8000/docs</code></div>
</div>
<div class="slide-content">
  <div class="two-col">
    <div class="endpoint-list">
      <div class="endpoint"><span class="method post">POST</span><span class="endpoint-path">/api/auth/login</span><span class="endpoint-desc">JWT-токен</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="endpoint-path">/api/auth/me</span><span class="endpoint-desc">Текущий пользователь</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="endpoint-path">/api/users</span><span class="endpoint-desc">Список (admin)</span></div>
      <div class="endpoint"><span class="method post">POST</span><span class="endpoint-path">/api/users</span><span class="endpoint-desc">Создать пользователя</span></div>
      <div class="endpoint"><span class="method put">PUT</span><span class="endpoint-path">/api/users/{id}</span><span class="endpoint-desc">Обновить</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="endpoint-path">/api/groups</span><span class="endpoint-desc">Список групп</span></div>
      <div class="endpoint"><span class="method post">POST</span><span class="endpoint-path">/api/groups</span><span class="endpoint-desc">Создать (admin)</span></div>
      <div class="endpoint"><span class="method delete">DEL</span><span class="endpoint-path">/api/groups/{id}</span><span class="endpoint-desc">Удалить (admin)</span></div>
    </div>
    <div class="endpoint-list">
      <div class="endpoint"><span class="method get">GET</span><span class="endpoint-path">/api/courses</span><span class="endpoint-desc">По роли</span></div>
      <div class="endpoint"><span class="method post">POST</span><span class="endpoint-path">/api/courses</span><span class="endpoint-desc">teacher/admin</span></div>
      <div class="endpoint"><span class="method put">PUT</span><span class="endpoint-path">/api/courses/{id}</span><span class="endpoint-desc">Обновить</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="endpoint-path">/api/lessons</span><span class="endpoint-desc">Расписание (по группе)</span></div>
      <div class="endpoint"><span class="method post">POST</span><span class="endpoint-path">/api/lessons</span><span class="endpoint-desc">Добавить занятие</span></div>
      <div class="endpoint"><span class="method put">PUT</span><span class="endpoint-path">/api/lessons/{id}</span><span class="endpoint-desc">Редактировать</span></div>
      <div class="endpoint"><span class="method delete">DEL</span><span class="endpoint-path">/api/lessons/{id}</span><span class="endpoint-desc">Удалить</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="endpoint-path">/api/grades</span><span class="endpoint-desc">Оценки (по роли)</span></div>
      <div class="endpoint"><span class="method post">POST</span><span class="endpoint-path">/api/grades</span><span class="endpoint-desc">Выставить оценку</span></div>
    </div>
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 15 — FEATURES
    # ═══════════════════════════════════════════════
    parts.append('''
<div class="slide-header">
  <div class="section-number">14 / Функциональность</div>
  <div class="section-title">Ключевые возможности платформы</div>
  <div class="section-subtitle">Реализовано полностью в рамках проекта</div>
</div>
<div class="slide-content">
  <div class="feature-grid">
    <div class="feature-card">
      <div class="icon">📅</div>
      <h3>Расписание — 3 режима</h3>
      <p>Неделя (7-колоночная сетка), Месяц (календарь), Список. Навигация вперёд/назад, кнопка «Сегодня».</p>
    </div>
    <div class="feature-card">
      <div class="icon">🎨</div>
      <h3>Цветовая кодировка</h3>
      <p>7 типов занятий — 7 уникальных цветов. Легенда-бейджи в шапке расписания. Цвет точки в месячном виде.</p>
    </div>
    <div class="feature-card">
      <div class="icon">🔍</div>
      <h3>Фильтры расписания</h3>
      <p>Чекбоксы по типу занятия + выбор группы для admin/teacher. Студент видит только свою группу.</p>
    </div>
    <div class="feature-card">
      <div class="icon">📊</div>
      <h3>Журнал оценок</h3>
      <p>Сводная таблица студенты×курсы. Цветные кружки оценок 2–5. Форма с каскадом группа→студент.</p>
    </div>
    <div class="feature-card">
      <div class="icon">📤</div>
      <h3>Экспорт CSV</h3>
      <p>Выгрузка журнала оценок в CSV одной кнопкой. Доступно teacher и admin.</p>
    </div>
    <div class="feature-card">
      <div class="icon">📢</div>
      <h3>Объявления</h3>
      <p>Объявления с привязкой к группе. Студент видит только объявления своей группы + общие.</p>
    </div>
    <div class="feature-card">
      <div class="icon">🔐</div>
      <h3>JWT + bcrypt</h3>
      <p>HS256 токен, TTL 7 дней. Хэши паролей bcrypt. Авто-редирект на /login при истечении.</p>
    </div>
    <div class="feature-card">
      <div class="icon">👥</div>
      <h3>Управление пользователями</h3>
      <p>CRUD пользователей, фильтр по роли, поиск по имени/email, активация/деактивация аккаунтов.</p>
    </div>
    <div class="feature-card">
      <div class="icon">📱</div>
      <h3>Адаптивный дизайн</h3>
      <p>Tailwind breakpoints. Тестировано на 390px (iPhone 14). Карточки и таблицы адаптируются.</p>
    </div>
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 16 — DEMO DATA
    # ═══════════════════════════════════════════════
    parts.append('''
<div class="slide-header">
  <div class="section-number">15 / Демо-данные</div>
  <div class="section-title">Предзаполненная база данных</div>
  <div class="section-subtitle">Загружается автоматически при первом запуске — seed.py в startup hook</div>
</div>
<div class="slide-content">
  <div class="stats-row">
    <div class="stat-box"><div class="num">4</div><div class="lbl">Учебных группы<br>ИКБ-11, 12, 21, 22</div></div>
    <div class="stat-box"><div class="num">11</div><div class="lbl">Пользователей<br>1 admin · 2 teacher · 8 student</div></div>
    <div class="stat-box"><div class="num">4</div><div class="lbl">Курса<br>Python, Матанализ, БД, ПКА</div></div>
    <div class="stat-box"><div class="num">22</div><div class="lbl">Занятия<br>прошлые / текущие / будущие</div></div>
    <div class="stat-box"><div class="num">11</div><div class="lbl">Оценок<br>от 2 до 5</div></div>
    <div class="stat-box"><div class="num">3</div><div class="lbl">Объявления<br>от преподавателей и admin</div></div>
  </div>
  <div style="margin-top:28px;background:#1e293b;border:1px solid #334155;border-radius:12px;padding:20px 24px;">
    <h3 style="color:#94a3b8;font-size:13px;text-transform:uppercase;letter-spacing:1px;margin-bottom:16px;">Структура групп и студентов</h3>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;font-size:13px;">
      <div>
        <div style="color:#3b82f6;font-weight:700;margin-bottom:8px;">ИКБ-11 (1 курс)</div>
        <div style="color:#64748b;">Иванов А.Н. (student1)</div>
        <div style="color:#64748b;">Козлова Е.Д. (student2)</div>
        <div style="color:#64748b;">Сидоров Д.И. (student3)</div>
      </div>
      <div>
        <div style="color:#3b82f6;font-weight:700;margin-bottom:8px;">ИКБ-12 (1 курс)</div>
        <div style="color:#64748b;">Морозова А.В. (student4)</div>
        <div style="color:#64748b;">Волков М.А. (student5)</div>
      </div>
      <div>
        <div style="color:#3b82f6;font-weight:700;margin-bottom:8px;">ИКБ-21 (2 курс)</div>
        <div style="color:#64748b;">Новикова О.С. (student6)</div>
        <div style="color:#64748b;">Попов И.М. (student7)</div>
      </div>
      <div>
        <div style="color:#3b82f6;font-weight:700;margin-bottom:8px;">ИКБ-22 (2 курс)</div>
        <div style="color:#64748b;">Соколова Н.Е. (student8)</div>
        <div style="color:#64748b;">Лебедев К.О.</div>
      </div>
    </div>
  </div>
</div>
<div class="slide-divider"></div>
''')

    # ═══════════════════════════════════════════════
    # SLIDE 17 — FINAL
    # ═══════════════════════════════════════════════
    parts.append('''
<div class="slide slide-final">
  <div style="position:relative;z-index:1;width:100%;">
    <div style="font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#3b82f6;margin-bottom:16px;">Запуск проекта</div>
    <h2 style="font-size:48px;font-weight:800;background:linear-gradient(135deg,#fff,#93c5fd);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">Готово к демонстрации</h2>
    <p style="color:#94a3b8;margin-top:12px;font-size:17px;">Одна команда — три контейнера — полнофункциональная платформа</p>
    <div style="background:#1e293b;border:1px solid #334155;border-radius:12px;padding:20px 28px;margin:28px auto;max-width:440px;font-family:monospace;font-size:16px;color:#4ade80;text-align:left;">
      $ cd lms<br>
      $ docker compose up --build
    </div>
    <div class="creds-grid">
      <div class="cred-box">
        <div class="cred-role">🔴 Администратор</div>
        <div class="cred-line"><span>email: </span>admin@mtuci.ru</div>
        <div class="cred-line"><span>pass:  </span>admin123</div>
      </div>
      <div class="cred-box">
        <div class="cred-role">🔵 Преподаватель (Петров)</div>
        <div class="cred-line"><span>email: </span>petrov@mtuci.ru</div>
        <div class="cred-line"><span>pass:  </span>teacher123</div>
      </div>
      <div class="cred-box">
        <div class="cred-role">🟢 Студент (Иванов, ИКБ-11)</div>
        <div class="cred-line"><span>email: </span>student1@mtuci.ru</div>
        <div class="cred-line"><span>pass:  </span>student123</div>
      </div>
    </div>
    <div style="margin-top:40px;">
      <span style="font-size:18px;font-weight:700;color:#3b82f6;font-family:monospace;">http://localhost:3000</span>
      <span style="color:#475569;margin:0 16px;">|</span>
      <span style="font-size:18px;font-weight:700;color:#3b82f6;font-family:monospace;">http://localhost:8000/docs</span>
    </div>
  </div>
</div>
</body>
</html>''')

    html = "\n".join(parts)
    out_path = "/Users/qqvv/Documents/claude/lms/presentation.html"
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    size_mb = os.path.getsize(out_path) / 1024 / 1024
    print(f"✅ presentation.html written ({size_mb:.1f} MB)")

build()
