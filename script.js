function closePage() {
    document.getElementById("exitDialog").showModal();
}

function confirmExit() {
    document.getElementById("exitDialog").close();
    window.location.replace("https://google.com")
}