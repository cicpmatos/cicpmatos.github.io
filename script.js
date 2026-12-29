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

/* Contador público. Só os totais do site e de cada página ficam no servidor. */
(function () {
    if (location.origin !== "https://caiomatos.com.br" && location.origin !== "https://www.caiomatos.com.br") return;
    if (window.top !== window || location.pathname.startsWith("/admin/")) return;
    const footer = document.querySelector("footer .footer-container > p");
    if (!footer || footer.querySelector(".site-visits")) return;

    const endpoint = "https://visitas-caiomatos.nice-elf-9856.chatgpt.site/visitas";
    const key = "cm:visitas:atividade";
    const pagesKey = "cm:visitas:paginas";
    const inactivity = 30 * 60 * 1000;
    // Filtros, buscas e âncoras não fazem parte do endereço da página.
    const page = location.pathname.replace(/\/index\.html$/, "/")
        .replace(/^\/([a-z0-9-]+)$/, "/$1/")
        .replace(/^\/(artigos|videos|cases|projetos)\/([a-z0-9-]+)$/, "/$1/$2.html");
    const url = endpoint + "?pagina=" + encodeURIComponent(page);
    const counter = document.createElement("span");
    counter.className = "site-visits";
    counter.title = "Uma visita por sessão ao site e a cada página. Uma nova sessão começa após 30 minutos de inatividade.";
    counter.hidden = true;
    footer.append(" ", counter);

    function countLabel(number, label) {
        const item = document.createElement("span");
        const value = document.createElement("strong");
        value.textContent = number.toLocaleString("pt-BR");
        item.append(value, label);
        return item;
    }

    // O horário da sessão continua compatível com o contador original.
    // As abas compartilham o conjunto de páginas, reiniciado em cada nova sessão.
    function touch() {
        const now = Date.now();
        for (const name of ["localStorage", "sessionStorage"]) {
            try {
                const storage = window[name];
                const last = Number(storage.getItem(key));
                const fresh = !last || last > now || now - last >= inactivity;
                const previous = fresh ? "" : storage.getItem(pagesKey) || "";
                const newPage = !previous.split(" ").includes(page);
                if (newPage) storage.setItem(pagesKey, previous ? previous + " " + page : page);
                storage.setItem(key, String(now));
                return { storage, now, fresh, newPage, previous };
            } catch { /* Sem armazenamento, apenas consulta os totais. */ }
        }
        return null;
    }

    async function refresh(readTotal) {
        if (document.visibilityState !== "visible") return;
        const visit = touch();
        if (!visit?.newPage && !readTotal) return;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
            const response = await fetch(visit?.fresh ? url + "&sessao=1" : url, {
                method: visit?.newPage ? "POST" : "GET",
                credentials: "omit",
                referrerPolicy: "no-referrer",
                cache: "no-store",
                keepalive: true,
                signal: controller.signal
            });
            if (!response.ok) throw new Error();
            const { total, pagina } = await response.json();
            if (![total, pagina].every(n => Number.isSafeInteger(n) && n >= 0)) throw new Error();
            counter.replaceChildren(
                countLabel(total, total === 1 ? " visita no site" : " visitas no site"),
                " · ",
                countLabel(pagina, " nesta página")
            );
            counter.hidden = false;
        } catch {
            // Restaura a marcação anterior sem perder outras páginas já contabilizadas.
            if (visit?.newPage && visit.storage.getItem(key) === String(visit.now)) {
                visit.storage.setItem(pagesKey, visit.previous);
                if (visit.fresh) visit.storage.removeItem(key);
            }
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
