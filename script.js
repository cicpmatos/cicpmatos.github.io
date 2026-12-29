/* Navegação progressiva: funciona mesmo sem framework. */
(function () {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    function closeMenu() {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰ Menu";
    }

    toggle.addEventListener("click", function () {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.textContent = open ? "✕ Fechar" : "☰ Menu";
    });

    nav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeMenu();
            toggle.focus();
        }
    });

    document.addEventListener("click", function (event) {
        if (!nav.contains(event.target) && !toggle.contains(event.target)) {
            closeMenu();
        }
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 1100) closeMenu();
    });
})();

/* Contador público. Só o total fica no servidor. O navegador guarda a hora da última atividade. */
(function () {
    if (location.origin !== "https://caiomatos.com.br" && location.origin !== "https://www.caiomatos.com.br") return;
    if (window.top !== window || location.pathname.startsWith("/admin/")) return;
    const footer = document.querySelector("footer .footer-container > p");
    if (!footer || footer.querySelector(".site-visits")) return;

    const endpoint = "https://visitas-caiomatos.nice-elf-9856.chatgpt.site/visitas";
    const key = "cm:visitas:atividade";
    const inactivity = 30 * 60 * 1000;
    const counter = document.createElement("span");
    counter.className = "site-visits";
    counter.title = "Visitas ao site desde a ativação do contador. Uma nova sessão começa após 30 minutos de inatividade.";
    const value = document.createElement("strong");
    counter.append(" · ", value);
    counter.hidden = true;
    footer.append(counter);

    // Prefere o registro compartilhado entre abas. Sem armazenamento, apenas consulta.
    function touch() {
        const now = Date.now();
        for (const name of ["localStorage", "sessionStorage"]) {
            try {
                const storage = window[name];
                const last = Number(storage.getItem(key));
                storage.setItem(key, String(now));
                return { storage, now, fresh: !last || last > now || now - last >= inactivity };
            } catch { /* O navegador pode bloquear o armazenamento. */ }
        }
        return null;
    }

    async function refresh(readTotal) {
        if (document.visibilityState !== "visible") return;
        const visit = touch();
        if (!visit?.fresh && !readTotal) return;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
            const response = await fetch(endpoint, {
                method: visit?.fresh ? "POST" : "GET",
                credentials: "omit",
                referrerPolicy: "no-referrer",
                cache: "no-store",
                keepalive: true,
                signal: controller.signal
            });
            if (!response.ok) throw new Error();
            const { total } = await response.json();
            if (!Number.isSafeInteger(total) || total < 1) throw new Error();
            value.textContent = total.toLocaleString("pt-BR") + (total === 1 ? " visita" : " visitas");
            counter.hidden = false;
        } catch {
            // Uma falha na primeira leitura não deve bloquear a próxima tentativa.
            if (visit?.fresh && visit.storage.getItem(key) === String(visit.now)) visit.storage.removeItem(key);
        } finally {
            clearTimeout(timer);
        }
    }

    let checkedAt = 0;
    function activity(readTotal) {
        if (document.visibilityState !== "visible") return;
        const now = Date.now();
        if (!readTotal && now - checkedAt < 15000) return;
        checkedAt = now;
        const run = () => refresh(readTotal);
        const update = navigator.locks ? navigator.locks.request(key, run) : run();
        update.catch(() => {}); // O contador é opcional e não interfere na navegação.
    }
    for (const event of ["pointerdown", "keydown", "scroll"]) {
        window.addEventListener(event, () => activity(false), { passive: true });
    }
    document.addEventListener("visibilitychange", () => activity(true));
    window.addEventListener("pageshow", event => { if (event.persisted) activity(true); });
    activity(true);
})();
