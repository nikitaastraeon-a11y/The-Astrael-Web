import { chromium } from "playwright";
const base = "http://localhost:4321";
const b = await chromium.launch();
const ok = (c, m) => console.log((c ? "✓ " : "✗ ") + m);
const errors = [];
const mk = async () => {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  p.on("console", (m) => m.type() === "error" && !/Failed to load|net::|planetary|favicon/.test(m.text()) && errors.push("console " + m.text().slice(0, 160)));
  return p;
};

// 1. client-side navigation does not reload the page; title follows
let p = await mk();
await p.goto(base + "/"); await p.waitForTimeout(800);
await p.evaluate(() => (window.__marker = "same-document"));
await p.click('header a[href="/horoscope"]'); await p.waitForURL("**/horoscope"); await p.waitForTimeout(500);
ok((await p.evaluate(() => window.__marker)) === "same-document", "Link click navigates without a reload");
ok((await p.title()).includes("Vedic horoscope"), "title updates on client navigation: " + (await p.title()));
await p.click('main a[href^="/zodiac/"]'); await p.waitForURL("**/zodiac/**"); await p.waitForTimeout(400);
ok(/Moon sign horoscope/.test(await p.title()), "dynamic route /zodiac/[id]: " + (await p.title()));
await p.goBack(); await p.waitForURL("**/horoscope");
ok(true, "back button");

// 2. theme toggle
await p.click("button.al-theme"); await p.waitForTimeout(300);
const dark1 = await p.evaluate(() => document.documentElement.classList.contains("dark"));
await p.click("button.al-theme"); await p.waitForTimeout(300);
const dark2 = await p.evaluate(() => document.documentElement.classList.contains("dark"));
ok(dark1 !== dark2, "theme toggle flips the dark class (" + dark1 + " → " + dark2 + ")");
await p.reload(); await p.waitForTimeout(500);
ok((await p.evaluate(() => document.documentElement.classList.contains("dark"))) === dark2, "theme persists across reload");

// 3. signed-out dashboard redirects to login
p = await mk();
await p.goto(base + "/dashboard"); await p.waitForURL("**/login", { timeout: 8000 }).catch(() => {});
ok(p.url().endsWith("/login"), "signed-out /dashboard → /login (" + p.url() + ")");

// 4. sign up, land back, account area
await p.goto(base + "/signup"); await p.waitForTimeout(600);
const inputs = await p.$$("form input");
await inputs[0].fill("Test Person"); await inputs[1].fill("test@example.com");
await p.click("form button[type=submit], form .al-btn"); await p.waitForURL("**/dashboard", { timeout: 8000 }).catch(() => {});
ok(p.url().endsWith("/dashboard"), "sign up → /dashboard (" + p.url() + ")");
await p.waitForTimeout(500);
ok(((await p.textContent("main h1")) || "").includes("Test"), "dashboard greets the user: " + (await p.textContent("main h1")));
await p.evaluate(() => (window.__marker = "dash"));
await p.click('nav.al-tabs a[href="/dashboard/orders"]'); await p.waitForTimeout(600);
ok(p.url().endsWith("/dashboard/orders") && (await p.evaluate(() => window.__marker)) === "dash", "dashboard tab navigates without reload (" + p.url() + ")");
ok(await p.evaluate(() => !!document.querySelector('nav.al-tabs a[href="/dashboard/orders"].active')), "active tab highlighted");
await p.goto(base + "/dashboard/orders/does-not-exist"); await p.waitForTimeout(800);
ok(!/Application error|404/.test(await p.title()), "deep link /dashboard/orders/<id> loads the account document (" + (await p.title()) + ")");
await p.goto(base + "/dashboard/people/new"); await p.waitForTimeout(800);
ok(await p.evaluate(() => !!document.querySelector("form, .al-panel")), "deep link /dashboard/people/new renders");
await p.goto(base + "/"); await p.waitForTimeout(800);
ok(((await p.textContent("a.al-nav-account")) || "").includes("Your account"), "navbar shows signed-in state after hydration");

// 5. query params seed state (landing URL)
p = await mk();
await p.goto(base + "/checkout?item=letters-weekly"); await p.waitForTimeout(1200);
ok(/Weekly/i.test((await p.textContent("main")) || ""), "checkout reads ?item=letters-weekly");
await p.goto(base + "/star-map?d=1990-05-17&t=08:30&lat=19.07&lon=72.87&place=Mumbai&tz=Asia/Kolkata"); await p.waitForTimeout(2500);
ok(((await p.textContent("body")) || "").includes("Mumbai"), "star-map reads ?place=Mumbai from the URL");

// 6. 404 page
const r = await p.goto(base + "/definitely-not-a-page"); await p.waitForTimeout(500);
ok(r.status() === 404 && /empty/i.test((await p.textContent("main")) || ""), "unknown URL → 404 page (" + r.status() + ")");
ok((await p.$("header.al-nav")) !== null, "404 page has the shared navbar");

console.log(errors.length ? "\nconsole/page errors:\n" + [...new Set(errors)].join("\n") : "\nno console or page errors");
await b.close();
