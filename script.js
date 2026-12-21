let topPopupZIndex = 9;

function minimize(elmnt) {
    elmnt.classList.add('hidden');
}

function restore(elmnt) {
    elmnt.classList.remove('hidden');
    elmnt.style.zIndex = ++topPopupZIndex;
}

document.addEventListener('mousedown', function (e) {
    if (!e.target.closest('input[type="search"]')) {
        document.querySelector('input[type="search"]:focus')?.blur();
    }
});

document.querySelectorAll('.window').forEach(function (elmnt) {
    elmnt.onmousedown = function (e) {
        if (e.button !== 0 || e.target.closest("input, textarea, select, button, a")) return;

        e.preventDefault();
        var rect = elmnt.getBoundingClientRect();
        elmnt.style.left = rect.left + "px";
        elmnt.style.top = rect.top + "px";
        elmnt.style.transform = "none";

        var startX = e.clientX;
        var startY = e.clientY;

        document.onmousemove = function (e) {
            e.preventDefault();
            elmnt.style.left = Math.max(0, Math.min(document.documentElement.clientWidth - elmnt.offsetWidth,
                elmnt.offsetLeft + e.clientX - startX)) + "px";
            elmnt.style.top = Math.max(0, Math.min(document.documentElement.clientHeight - elmnt.offsetHeight,
                elmnt.offsetTop + e.clientY - startY)) + "px";
            startX = e.clientX;
            startY = e.clientY;
        };

        document.onmouseup = function () {
            document.onmousemove = null;
            document.onmouseup = null;
        };
    };
});

const tabs = document.querySelectorAll('[data-tab]');
const panels = document.querySelectorAll('[data-page]');

tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
        tabs.forEach(function (item) {
            item.classList.remove('current');
        });
        
        panels.forEach(function (panel) {
            panel.classList.add('hidden');
        });

        tab.classList.add('current');

        document
            .querySelector('[data-page="' + tab.dataset.tab + '"]')
            .classList.remove('hidden');
    });
});