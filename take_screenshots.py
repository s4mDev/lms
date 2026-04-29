"""Take screenshots of all LMS pages — admin, student, mobile."""
import asyncio, os
from playwright.async_api import async_playwright

BASE = "http://localhost:3000"
OUT  = "/Users/qqvv/Documents/claude/lms/screenshots"
os.makedirs(OUT, exist_ok=True)

async def login(page, role="admin"):
    creds = {
        "admin":   ("admin@mtuci.ru",    "admin123"),
        "student": ("student1@mtuci.ru", "student123"),
        "teacher": ("petrov@mtuci.ru",   "teacher123"),
    }
    email, pw = creds[role]
    await page.goto(f"{BASE}/login", wait_until="networkidle")
    await page.fill('input[type="email"]', email)
    await page.fill('input[type="password"]', pw)
    await page.click('button[type="submit"]')
    await page.wait_for_url(f"{BASE}/**", wait_until="networkidle")

async def shot(page, name, path, extra_wait=0.6):
    await page.goto(f"{BASE}{path}", wait_until="networkidle")
    await asyncio.sleep(extra_wait)
    fp = f"{OUT}/{name}.png"
    await page.screenshot(path=fp, full_page=False)
    print(f"  ✓ {name}.png")

async def click_btn(page, label):
    try:
        await page.evaluate(f"""
            Array.from(document.querySelectorAll('button')).find(
              b => b.textContent.trim().includes('{label}')
            )?.click()
        """)
        await asyncio.sleep(0.7)
    except Exception:
        pass

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)

        # ══════════════════════════════════════════════
        # LOGIN PAGE (unauthenticated)
        # ══════════════════════════════════════════════
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        pg = await ctx.new_page()
        await pg.goto(f"{BASE}/login", wait_until="networkidle")
        await asyncio.sleep(0.5)
        await pg.screenshot(path=f"{OUT}/login.png", full_page=False)
        print("  ✓ login.png")
        await ctx.close()

        # ══════════════════════════════════════════════
        # ADMIN — desktop 1440×900
        # ══════════════════════════════════════════════
        print("\n[ADMIN desktop]")
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        pg = await ctx.new_page()
        await login(pg, "admin")

        await shot(pg, "dashboard",     "/")
        await shot(pg, "courses",       "/courses")
        await shot(pg, "gradebook",     "/gradebook")
        await shot(pg, "groups",        "/groups")
        await shot(pg, "users",         "/users")
        await shot(pg, "profile",       "/profile")

        # Schedule — week view
        await shot(pg, "schedule_week", "/schedule")

        # Schedule — month view
        await pg.goto(f"{BASE}/schedule", wait_until="networkidle")
        await asyncio.sleep(0.4)
        await click_btn(pg, "Месяц")
        await pg.screenshot(path=f"{OUT}/schedule_month.png", full_page=False)
        print("  ✓ schedule_month.png")

        # Schedule — list view
        await pg.goto(f"{BASE}/schedule", wait_until="networkidle")
        await asyncio.sleep(0.4)
        await click_btn(pg, "Список")
        await pg.screenshot(path=f"{OUT}/schedule_list.png", full_page=False)
        print("  ✓ schedule_list.png")

        # Schedule — filters open
        await pg.goto(f"{BASE}/schedule", wait_until="networkidle")
        await asyncio.sleep(0.4)
        await click_btn(pg, "Фильтр")
        await pg.screenshot(path=f"{OUT}/schedule_filters.png", full_page=False)
        print("  ✓ schedule_filters.png")

        # Groups expanded
        await pg.goto(f"{BASE}/groups", wait_until="networkidle")
        await asyncio.sleep(0.4)
        try:
            chevron = pg.locator("button").first
            await chevron.click()
            await asyncio.sleep(0.6)
        except Exception:
            pass
        await pg.screenshot(path=f"{OUT}/groups_expanded.png", full_page=False)
        print("  ✓ groups_expanded.png")

        await ctx.close()

        # ══════════════════════════════════════════════
        # ADMIN — mobile 390×844
        # ══════════════════════════════════════════════
        print("\n[ADMIN mobile]")
        ctx = await browser.new_context(viewport={"width": 390, "height": 844})
        pg = await ctx.new_page()
        await login(pg, "admin")

        await shot(pg, "mobile_dashboard",  "/")
        await shot(pg, "mobile_schedule",   "/schedule")
        await shot(pg, "mobile_courses",    "/courses")
        await shot(pg, "mobile_gradebook",  "/gradebook")

        await ctx.close()

        # ══════════════════════════════════════════════
        # STUDENT — desktop 1440×900
        # ══════════════════════════════════════════════
        print("\n[STUDENT desktop]")
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        pg = await ctx.new_page()
        await login(pg, "student")

        await shot(pg, "student_dashboard", "/")
        await shot(pg, "student_schedule",  "/schedule")
        await shot(pg, "student_gradebook", "/gradebook")
        await shot(pg, "student_courses",   "/courses")

        await ctx.close()

        # ══════════════════════════════════════════════
        # STUDENT — mobile 390×844
        # ══════════════════════════════════════════════
        print("\n[STUDENT mobile]")
        ctx = await browser.new_context(viewport={"width": 390, "height": 844})
        pg = await ctx.new_page()
        await login(pg, "student")

        await shot(pg, "student_mobile_dashboard", "/")
        await shot(pg, "student_mobile_schedule",  "/schedule")
        await shot(pg, "student_mobile_gradebook", "/gradebook")

        await ctx.close()

        await browser.close()
        print("\n✅ All screenshots saved to:", OUT)

asyncio.run(main())
