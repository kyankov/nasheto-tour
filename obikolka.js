/* 🧭 Обиколката на „Нашето“ — една и съща във всички приложения (Държавата, Лотос, Паница, Книжовник).
   Идеята (16.12, съвет от програмист): при първо отваряне — „Да те разведа ли?“; после малка ⓘ горе,
   от която обиколката тръгва пак. Стъпките светват частта от екрана и казват какво прави;
   стъпка с „цъкни“ натиска ВМЕСТО теб (пръстче отива и натиска) — само за придвижване, никога за запис.

   Без зависимости, без innerHTML (Trusted Types), стиловете — през adoptedStyleSheets (CSP без 'unsafe-inline').
   Обикновен скрипт: слага window.Обиколка. В Vite: import "./obikolka.js".
   ИЗТОЧНИКЪТ Е ТУК (nasheto/dvigatel/src/obikolka.js) → копията: node nasheto/dvigatel/kopirai_obikolka.mjs

   Стъпка: { към: "селектор" | () => елемент | null (в средата), заглавие, текст,
             отиди?: async () => {} (подготовка — напр. отвори екрана), цъкни?: true (натисни целта на „Напред“),
             място?: "горе" | "долу" (къде е картата спрямо целта; иначе — долу, ако има място) }
*/
(function () {
  if (window.Обиколка) return;

  const ДУМИ = {
    bg: { напред: "Напред", назад: "Назад", готово: "Готово", спри: "Затвори", от: "от", пита: "Да те разведа ли?",
          питаТекст: "За половин минута ще ти покажа кое какво прави. Може и по-късно — от ⓘ горе.", да: "Разведи ме", не: "Не сега",
          бутон: "Обиколка — кое какво прави", цъкам: "Натискам вместо теб…" },
    en: { напред: "Next", назад: "Back", готово: "Done", спри: "Close", от: "of", пита: "Want a quick tour?",
          питаТекст: "In half a minute I'll show you what everything does. You can also start it later from ⓘ at the top.", да: "Show me", не: "Not now",
          бутон: "Tour — what does what", цъкам: "Tapping for you…" },
  };

  const СТИЛ = `
.обк-завеса{position:fixed;inset:0;z-index:2147483000;pointer-events:auto}
.обк-петно{position:fixed;z-index:2147483001;border-radius:12px;pointer-events:none;
  box-shadow:0 0 0 3px var(--обиколка-акцент,#2b59c3),0 0 0 200vmax var(--обиколка-завеса,rgba(10,14,28,.62));transition:all .28s ease}
.обк-петно.среда{width:0;height:0;left:50%;top:40%;box-shadow:0 0 0 200vmax var(--обиколка-завеса,rgba(10,14,28,.62))}
.обк-карта{position:fixed;z-index:2147483002;max-width:min(360px,calc(100vw - 24px));box-sizing:border-box;padding:16px 16px 12px;
  border-radius:14px;border:1px solid var(--обиколка-ръб,transparent);background:var(--обиколка-фон,#fff);color:var(--обиколка-текст,#14161c);
  box-shadow:0 12px 40px rgba(0,0,0,.28);font:inherit;font-size:16px;line-height:1.45;transition:top .28s ease,left .28s ease}
.обк-карта h2{margin:0 28px 6px 0;font-size:18px;line-height:1.3}
.обк-карта p{margin:0 0 12px}
.обк-ред{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.обк-брой{margin-right:auto;font-size:13px;opacity:.7}
.обк-карта button{font:inherit;font-size:15px;min-height:44px;padding:0 16px;border-radius:10px;cursor:pointer;
  border:1px solid currentColor;background:transparent;color:inherit}
.обк-карта button.главен{background:var(--обиколка-акцент,#2b59c3);border-color:var(--обиколка-акцент,#2b59c3);color:var(--обиколка-върху,#fff)}
.обк-карта button.х{position:absolute;top:6px;right:6px;min-height:36px;width:36px;padding:0;border:0;font-size:22px;line-height:1;opacity:.7}
.обк-карта button:focus-visible{outline:3px solid var(--обиколка-акцент,#2b59c3);outline-offset:2px}
.обк-пръст{position:fixed;z-index:2147483003;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;pointer-events:none;
  background:rgba(255,255,255,.9);border:3px solid var(--обиколка-акцент,#2b59c3);box-shadow:0 4px 14px rgba(0,0,0,.35);
  transition:left .7s cubic-bezier(.3,.7,.3,1),top .7s cubic-bezier(.3,.7,.3,1),transform .15s}
.обк-пръст.натиска{transform:scale(.7)}
.обиколка-бут{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border-radius:50%;
  border:1.5px solid currentColor;background:transparent;color:inherit;font:600 18px/1 Georgia,serif;cursor:pointer;opacity:.85}
.обиколка-бут:hover{opacity:1}
.обиколка-бут:focus-visible{outline:3px solid var(--обиколка-акцент,#2b59c3);outline-offset:2px}
@media (prefers-color-scheme:dark){.обк-карта{background:var(--обиколка-фон,#1d2230);color:var(--обиколка-текст,#eef1f7)}}
@media (prefers-reduced-motion:reduce){.обк-петно,.обк-карта,.обк-пръст{transition:none}}
`;
  function сложиСтил() {
    if (document.documentElement.dataset.обкСтил) return;
    document.documentElement.dataset.обкСтил = "1";
    try { const л = new CSSStyleSheet(); л.replaceSync(СТИЛ); document.adoptedStyleSheets = [...document.adoptedStyleSheets, л]; }
    catch { const с = document.createElement("style"); с.textContent = СТИЛ; document.head.appendChild(с); }
  }

  const ел = (таг, клас, текст) => { const е = document.createElement(таг); if (клас) е.className = клас; if (текст != null) е.textContent = текст; return е; };
  const чакай = мс => new Promise(р => setTimeout(р, мс));
  const тихо = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const видим = е => !!е && е.isConnected && (е.offsetWidth || е.offsetHeight || е.getClientRects().length);
  async function намери(към) {
    if (!към) return null;
    for (let i = 0; i < 15; i++) {                     // екранът може още да се рисува — до 1,5 s
      const е = typeof към === "function" ? към() : document.querySelector(към);
      if (видим(е)) return е;
      await чакай(100);
    }
    return undefined;                                  // няма я → стъпката се прескача
  }

  let текуща = null;                                   // една обиколка наведнъж

  async function пусни(стъпки, опц = {}) {
    if (текуща) текуща.спри();
    /* стъпка, чиято цел я няма СЕГА и преди нея нищо не сменя екрана (цъкни/отиди) — отпада още тук,
       за да върви броячът 1, 2, 3… (напр. празен раздел; по-малък телефон) */
    let смяна = false;
    стъпки = стъпки.filter(с => {
      const ок = смяна || !с.към || typeof с.към !== "string" || видим(document.querySelector(с.към));
      if (с.цъкни || с.отиди) смяна = true;
      return ок;
    });
    if (!стъпки.length) return false;
    сложиСтил();
    const д = ДУМИ[опц.език === "en" ? "en" : "bg"];
    const завеса = ел("div", "обк-завеса"), петно = ел("div", "обк-петно"), карта = ел("div", "обк-карта");
    карта.setAttribute("role", "dialog"); карта.setAttribute("aria-modal", "true"); карта.setAttribute("aria-live", "polite");
    const х = ел("button", "х", "×"); х.type = "button"; х.setAttribute("aria-label", д.спри);
    const з = ел("h2"), т = ел("p"), ред = ел("div", "обк-ред"), брой = ел("span", "обк-брой");
    const назад = ел("button", "", д.назад), напред = ел("button", "главен", д.напред);
    назад.type = напред.type = "button";
    ред.append(брой, назад, напред); карта.append(х, з, т, ред);
    const id = "обк-з-" + Date.now(); з.id = id; карта.setAttribute("aria-labelledby", id);
    document.body.append(завеса, петно, карта);
    const предишенФокус = document.activeElement;

    let i = 0, цел = null, край, жив = true;
    const готов = new Promise(р => (край = р));
    const нагласи = () => {
      if (!жив) return;
      const ш = Math.min(innerWidth, visualViewport?.width || innerWidth), в = Math.min(innerHeight, visualViewport?.height || innerHeight), кр = карта.getBoundingClientRect();   // видимата част (ако страницата прелива)
      if (!цел) {
        петно.className = "обк-петно среда";
        карта.style.left = Math.max(12, (ш - кр.width) / 2) + "px"; карта.style.top = Math.max(12, (в - кр.height) / 2.4) + "px"; return;
      }
      петно.className = "обк-петно";
      const р = цел.getBoundingClientRect(), п = 6;
      Object.assign(петно.style, { left: р.left - п + "px", top: р.top - п + "px", width: р.width + 2 * п + "px", height: р.height + 2 * п + "px" });
      let горе = р.bottom + 14;                                       // под целта, ако има място; иначе над нея
      if (горе + кр.height > в - 12 || (стъпки[i]?.място === "горе" && р.top - кр.height - 14 >= 12)) горе = р.top - кр.height - 14;
      if (горе < 12) горе = Math.min(в - кр.height - 12, Math.max(12, р.bottom + 14));
      const ляво = Math.min(ш - кр.width - 12, Math.max(12, р.left + р.width / 2 - кр.width / 2));
      карта.style.left = ляво + "px"; карта.style.top = горе + "px";
    };
    const спри = (докрай = false) => {
      if (!жив) return; жив = false;
      removeEventListener("resize", нагласи); removeEventListener("scroll", нагласи, true); document.removeEventListener("keydown", клав, true);
      завеса.remove(); петно.remove(); карта.remove(); document.querySelector(".обк-пръст")?.remove();
      текуща = null; try { предишенФокус?.focus?.(); } catch {}
      край(докрай);
    };
    const покажи = async (посока = 1) => {
      while (жив && i >= 0 && i < стъпки.length) {
        const с = стъпки[i];
        try { if (с.отиди) await с.отиди(); } catch {}
        const е = await намери(с.към);
        if (е === undefined) { i += посока; continue; }              // целта я няма (друг екран/по-малък телефон) → прескачаме
        цел = е;
        if (е) { е.scrollIntoView({ block: "center", behavior: тихо() ? "auto" : "smooth" }); await чакай(тихо() ? 0 : 280); }
        з.textContent = с.заглавие || ""; т.textContent = с.текст || "";
        брой.textContent = `${i + 1} ${д.от} ${стъпки.length}`;
        назад.hidden = i === 0;
        напред.textContent = i === стъпки.length - 1 ? д.готово : д.напред;
        нагласи(); напред.focus({ preventScroll: true });
        return;
      }
      спри(i >= стъпки.length);
    };
    const цъкни = async () => {                                      // пръстчето отива до целта и натиска
      const р = цел.getBoundingClientRect(), пр = ел("div", "обк-пръст");
      пр.style.left = innerWidth / 2 + "px"; пр.style.top = innerHeight - 60 + "px";
      document.body.append(пр); т.textContent = д.цъкам;
      await чакай(30); пр.style.left = р.left + р.width / 2 + "px"; пр.style.top = р.top + р.height / 2 + "px";
      await чакай(тихо() ? 50 : 750); пр.classList.add("натиска"); await чакай(160);
      цел.click(); пр.classList.remove("натиска"); await чакай(тихо() ? 50 : 450); пр.remove();
    };
    напред.onclick = async () => {
      напред.disabled = true;
      try { if (стъпки[i].цъкни && цел) await цъкни(); } catch {}
      напред.disabled = false; i++; покажи(1);
    };
    назад.onclick = () => { i = Math.max(0, i - 1); покажи(-1); };
    х.onclick = () => спри(false);
    завеса.onclick = () => напред.focus();                           // натискане извън картата не я затваря — само ×/Esc
    const клав = е => {
      if (е.key === "Escape") { е.preventDefault(); спри(false); }
      else if (е.key === "ArrowRight") { е.preventDefault(); напред.click(); }
      else if (е.key === "ArrowLeft" && !назад.hidden) { е.preventDefault(); назад.click(); }
      else if (е.key === "Tab") {                                     // фокусът остава в картата
        const б = [...карта.querySelectorAll("button:not([hidden])")]; const к = б.indexOf(document.activeElement);
        е.preventDefault(); б[(к + (е.shiftKey ? -1 : 1) + б.length) % б.length].focus();
      }
    };
    addEventListener("resize", нагласи); addEventListener("scroll", нагласи, true); document.addEventListener("keydown", клав, true);
    текуща = { спри };
    покажи(1);
    return готов;                                                    // true = стигна до края
  }

  /** „Да те разведа ли?“ — само веднъж на устройство (ключ = името на приложението + версията на обиколката) */
  async function първиПът(ключ, стъпки, опц = {}) {
    const к = "обиколка:" + ключ;
    try { if (localStorage.getItem(к)) return false; } catch { return false; }
    const запомни = () => { try { localStorage.setItem(к, String(Date.now())); } catch {} };
    const д = ДУМИ[опц.език === "en" ? "en" : "bg"];
    сложиСтил();
    const завеса = ел("div", "обк-завеса"), петно = ел("div", "обк-петно среда"), карта = ел("div", "обк-карта");
    карта.setAttribute("role", "dialog"); карта.setAttribute("aria-modal", "true");
    const з = ел("h2", "", д.пита), т = ел("p", "", д.питаТекст), ред = ел("div", "обк-ред");
    const не = ел("button", "", д.не), да = ел("button", "главен", д.да); не.type = да.type = "button";
    з.id = "обк-пита"; карта.setAttribute("aria-labelledby", з.id);
    ред.append(ел("span", "обк-брой"), не, да); карта.append(з, т, ред);
    document.body.append(завеса, петно, карта);
    const кр = карта.getBoundingClientRect();
    карта.style.left = Math.max(12, (innerWidth - кр.width) / 2) + "px"; карта.style.top = Math.max(12, (innerHeight - кр.height) / 2.4) + "px";
    да.focus();
    const избор = await new Promise(р => {
      да.onclick = () => р(true); не.onclick = () => р(false);
      карта.onkeydown = е => { if (е.key === "Escape") р(false); };
    });
    завеса.remove(); петно.remove(); карта.remove(); запомни();
    if (избор) await пусни(typeof стъпки === "function" ? стъпки() : стъпки, опц);
    return избор;
  }

  /** ⓘ бутонът: слага го в родителя (или преди елемента „преди“); при натискане — обиколката */
  function бутон(родител, стъпки, опц = {}) {
    сложиСтил();
    const д = ДУМИ[опц.език === "en" ? "en" : "bg"];
    const б = ел("button", "обиколка-бут", "i"); б.type = "button";
    б.setAttribute("aria-label", д.бутон); б.title = д.бутон;
    б.onclick = () => пусни(typeof стъпки === "function" ? стъпки() : стъпки, typeof опц === "function" ? опц() : опц);
    опц.преди ? родител.insertBefore(б, опц.преди) : родител.appendChild(б);
    return б;
  }

  window.Обиколка = { пусни, първиПът, бутон, спри: () => текуща?.спри() };
})();
