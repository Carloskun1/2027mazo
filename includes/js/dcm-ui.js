// DCM visual layer: mirrors exploit telemetry on the home core and keeps external-host links on this host.
(function () {
    var httpsOnlyHosts = /(^|\.)(github\.io|githubusercontent\.com|netlify\.app|vercel\.app|pages\.dev|web\.app|firebaseapp\.com|surge\.sh|onrender\.com)$/i;

    function currentHostHttpUrl() {
        var path = window.location.pathname + window.location.search + window.location.hash;
        if (window.location.protocol === 'https:' && !httpsOnlyHosts.test(window.location.hostname)) {
            return 'http://' + window.location.host + path;
        }
        return path || './';
    }

    function refreshHostLinks() {
        var links = document.querySelectorAll('.secondHostBtn');
        for (var i = 0; i < links.length; i++) {
            links[i].setAttribute('href', currentHostHttpUrl());
        }
    }

    function mirrorState() {
        var source = document.getElementById('state');
        var target = document.getElementById('dcm-home-state');
        var screen = document.getElementById('initial-screen');
        if (!source || !target) return;
        var raw = (source.textContent || '').trim();
        var normalized = raw.toLowerCase();
        var isHeader = /^(exploit status|estado del exploit|état de l'exploit|exploit-status)$/.test(normalized);
        var isWaiting = /esperando accion|waiting for user action/.test(normalized);
        var isIdle = !raw || isHeader || isWaiting;
        var label = isIdle ? 'EN ESPERA' : raw.toUpperCase();
        if (target.textContent !== label) target.textContent = label;
        if (screen) {
            var state = 'idle';
            if (!isIdle) {
                if (/fail|error|failed|fallo|falló|fallido/.test(normalized)) state = 'error';
                else if (/success|successful|exitoso|completado|done|ready|completed|listo/.test(normalized)) state = 'ready';
                else if (/running|progress|progreso|loading|cargando|starting|iniciando|retry|reintent|attempt|intento|ejecutando/.test(normalized)) state = 'busy';
            }
            screen.setAttribute('data-core-state', state);
        }
    }

    function boot() {
        refreshHostLinks();
        mirrorState();
        var source = document.getElementById('state');
        if (source && window.MutationObserver) {
            new MutationObserver(mirrorState).observe(source, {
                childList: true,
                subtree: true,
                characterData: true
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
