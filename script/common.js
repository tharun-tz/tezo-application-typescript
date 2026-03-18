document.addEventListener("DOMContentLoaded", function () {
    const sidebarToggleBtn = document.querySelector(".handle-icon");
    const sidebar = document.querySelector(".vertical-section");
    const main = document.querySelector(".main");
    sidebarToggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
        main.classList.toggle("expanded");
        sidebarToggleBtn.classList.toggle("handle-icon1");
    });
});
//# sourceMappingURL=common.js.map