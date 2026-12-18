function minimize() {
    document.querySelector(".all").classList.add('hidden');
    document.getElementById("restore").hidden = false;
}

function restore() {
    document.querySelector(".all").classList.remove('hidden');
    document.getElementById("restore").hidden = true;
}