
document.addEventListener("DOMContentLoaded", function () {

  const sidebarToggleBtn = document.querySelector<HTMLElement>(".handle-icon");
  const sidebar = document.querySelector<HTMLElement>(".vertical-section");
  const main = document.querySelector<HTMLElement>(".main");

  sidebarToggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
    main.classList.toggle("expanded");
    sidebarToggleBtn.classList.toggle("handle-icon1");
  });

});
