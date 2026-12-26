// DCM visual layer: mirrors exploit telemetry on the home core and keeps external-host links on this host.
(function () {
    function currentHostHttpUrl() {
        var path = window.location.pathname + window.location.search + window.location.hash;
        if (window.location.protocol === 'https:') {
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
        var label = raw ? raw.toUpperCase() : 'EN ESPERA';
        if (target.textContent !== label) target.textContent = label;
        if (screen) {
            var normalized = raw.toLowerCase();
            var state = 'idle';
            if (/success|successful|done|ready|completed/.test(normalized)) state = 'ready';
            else if (/fail|error|failed/.test(normalized)) state = 'error';
            else if (/running|progress|waiting|loading|starting|retry/.test(normalized)) state = 'busy';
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
