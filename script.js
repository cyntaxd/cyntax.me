var topPopupZIndex = 9;

function minimize() {
    document.querySelector("#main").classList.add('hidden');
}

function restore() {
    openPopup(document.querySelector("#main"));
}

function openPopup(elmnt) {
    elmnt.classList.remove('hidden');
    elmnt.style.zIndex = ++topPopupZIndex;
}

dragElement(document.getElementById("main"));

function dragElement(elmnt) {
    var pos3 = 0, pos4 = 0;
    elmnt.onmousedown = dragMouseDown;

    function dragMouseDown(e) {
        e = e || window.event;
        if (e.button !== 0) return;
        if (e.target.closest("input, textarea, select, button, a")) return;
        e.preventDefault();
        var rect = elmnt.getBoundingClientRect();
        elmnt.style.left = rect.left + "px";
        elmnt.style.top = rect.top + "px";
        elmnt.style.transform = "none";
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragEvent;
        document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
        e = e || window.event;
        e.preventDefault();
        var deltaX = e.clientX - pos3;
        var deltaY = e.clientY - pos4;
        pos3 = e.clientX;
        pos4 = e.clientY;

        var pageWidth = document.documentElement.clientWidth;
        var pageHeight = document.documentElement.clientHeight;
        var maxLeft = Math.max(0, pageWidth - elmnt.offsetWidth);
        var maxTop = Math.max(0, pageHeight - elmnt.offsetHeight);
        var nextLeft = Math.min(maxLeft, Math.max(0, elmnt.offsetLeft + deltaX));
        var nextTop = Math.min(maxTop, Math.max(0, elmnt.offsetTop + deltaY));

        elmnt.style.left = nextLeft + "px";
        elmnt.style.top = nextTop + "px";
    }

    function closeDragEvent() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}