import { Employee } from "./Employee.interface";

let activeAlphabet: string | null = null;

import { Filters } from "./Filters.interface";

let activeFilters: Filters = {
    location: [],
    department: [],
    status: []
};

function getEmployees(): Employee[] {
    return JSON.parse(localStorage.getItem("employees") || "[]");
}


declare var XLSX: any;
// EXPORT TABLE TO EXCEL
function exportTableToExcel(filename: string, type: string = "xlsx"): void {
    try {

        const table = document.querySelector(".table-wrapper table") as HTMLTableElement | null;
        if (!table) return;

        const rows = table.querySelectorAll<HTMLTableRowElement>("tbody tr");

        let data: string[][] = [];

        const headers = table.querySelectorAll<HTMLTableCellElement>("thead th, tr:nth-child(2) th");

        let headerData: string[] = [];

        headers.forEach((th, index) => {

            if (index !== 0 && index !== headers.length - 1) {
                headerData.push(th.innerText.trim());
            }

        });

        data.push(headerData);

        rows.forEach(row => {

            if (row.offsetParent !== null) {

                let rowData: string[] = [];
                const cells = row.querySelectorAll<HTMLTableCellElement>("td");

                cells.forEach((cell, index) => {

                    if (index !== 0 && index !== cells.length - 1) {
                        rowData.push(cell.innerText.trim());
                    }

                });

                data.push(rowData);

            }

        });

        const worksheet = XLSX.utils.aoa_to_sheet(data);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");

        XLSX.writeFile(workbook, filename);

    } catch (error) {

        console.error("Export failed:", error);
        alert("Error exporting to Excel. Check console for details.");

    }
}


// gotoAddEmployeeForm
function goToAddEmployee(): void {

    window.location.href = "../html/add-employee.html";

}

// (window as any).goToAddEmployee = goToAddEmployee;

// FILTER FUNCTION
function applyAllFilters(): void {

    const rows = document.querySelectorAll<HTMLTableRowElement>('tbody tr');

    rows.forEach((row) => {

        const nameElement = row.querySelector(".user-cell strong") as HTMLElement | null;

        const location = (row.querySelector<HTMLTableCellElement>('td:nth-child(3)')?.textContent || "").trim().toLowerCase();
        const department = (row.querySelector<HTMLTableCellElement>('td:nth-child(4)')?.textContent || "").trim().toLowerCase();
        const status = (row.querySelector<HTMLElement>('td:nth-child(7) .status')?.textContent || "").trim().toLowerCase();

        let alphabetMatch = true;

        if (activeAlphabet) {

            const fullName = nameElement?.textContent?.trim() || "";

            const firstLetter = fullName.charAt(0).toUpperCase();

            alphabetMatch = firstLetter === activeAlphabet;

        }

        const locationMatch =
            activeFilters.location.length === 0 ||
            activeFilters.location.map(loc => loc.toLowerCase()).includes(location);

        const departmentMatch =
            activeFilters.department.length === 0 ||
            activeFilters.department.map(dep => dep.toLowerCase()).includes(department);

        const statusMatch =
            activeFilters.status.length === 0 ||
            activeFilters.status.map(s => s.toLowerCase()).includes(status);

        if (alphabetMatch && locationMatch && departmentMatch && statusMatch) {

            row.style.display = '';

        } else {

            row.style.display = 'none';

        }

    });
   

}


// DOM LOAD
document.addEventListener("DOMContentLoaded", () => {

    const tableBody = document.querySelector("tbody") as HTMLTableSectionElement | null;

    const letters = document.querySelectorAll<HTMLSpanElement>(".letters span");

    const filterIcon = document.getElementById("alphabetFilterIcon");

    if (!tableBody) return;


    function getDataTable(): void {

        tableBody.innerHTML = "";

        const selectAllCheckbox = document.getElementById("selectAll") as HTMLInputElement | null;

        if (selectAllCheckbox) {
            selectAllCheckbox.checked = false;
        }

        let employees = getEmployees();

        employees.forEach(emp => {

            const status = emp.status || "Active";

            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td><input type="checkbox" class="row-checkbox"></td>
                <td class="user-cell">
                    <div class="profile-pic profile-2"></div>
                    <div>
                        <strong>${emp.firstName || ""} ${emp.lastName || ""}</strong>
                        <small>${emp.email || ""}</small>
                    </div>
                </td>
                <td>${emp.location || ""}</td>
                <td>${emp.department || ""}</td>
                <td>${emp.role || ""}</td>
                <td>${emp.empId || ""}</td>
                <td><span class="status ${status.toLowerCase()}">${status}</span></td>
                <td>${emp.joiningDate || ""}</td>
                <td><i class="bi bi-three-dots ellipsis"></i></td>
            `;

            tableBody.appendChild(tr);

        });
        applyAllFilters();

    }

    getDataTable();

// Multiple Select Filters
const selectBoxes = document.querySelectorAll(".select-box");

selectBoxes.forEach(box => {

    box.addEventListener("click", (e) => {

        e.stopPropagation();

        const parent = box.closest(".custom-multiselect") as HTMLElement;
        const checkboxes = parent.querySelector(".checkboxes") as HTMLElement;

        // close other dropdowns
        document.querySelectorAll(".checkboxes").forEach(cb => {
            if (cb !== checkboxes) {
                (cb as HTMLElement).style.display = "none";
            }
        });

        // toggle current dropdown
        if (checkboxes.style.display === "block") {
            checkboxes.style.display = "none";
        } else {
            checkboxes.style.display = "block";
        }

    });

});

// close dropdown when clicking outside
document.addEventListener("click", () => {
    document.querySelectorAll(".checkboxes").forEach(cb => {
        (cb as HTMLElement).style.display = "none";
    });
});

// Filters (Status, Location, Department)
document.querySelectorAll(".checkboxes input[type='checkbox']").forEach(cb => {

    cb.addEventListener("change", () => {

        const locations: string[] = [];
        const departments: string[] = [];
        const statuses: string[] = [];
        updateSelectedCount("status-filter");
        updateSelectedCount("location-filter");
        updateSelectedCount("department-filter");

        document.querySelectorAll(".location-filter input:checked").forEach(input => locations.push((input as HTMLInputElement).value));

        document.querySelectorAll(".department-filter input:checked").forEach(input => departments.push((input as HTMLInputElement).value));

        document.querySelectorAll(".status-filter input:checked").forEach(input => statuses.push((input as HTMLInputElement).value));

        activeFilters.location = locations;
        activeFilters.department = departments;
        activeFilters.status = statuses;

        updateFilterButtons();

    });

});

document.querySelectorAll(".checkboxes").forEach(box => {
    box.addEventListener("click", (e) => {
        e.stopPropagation();
    });
});


function resetFilterText() {

    document.querySelectorAll(".custom-multiselect").forEach(filter => {

        const selectedText = filter.querySelector(".selected-text") as HTMLElement;

        if (!selectedText) return;

        const defaultText = selectedText.getAttribute("data-default");

        if (defaultText) {
            selectedText.textContent = defaultText;
        }

    });

}

const applyBtn = document.querySelector(".apply-btn") as HTMLButtonElement | null;

applyBtn?.addEventListener("click", () => {

    const locations: string[] = [];
    const departments: string[] = [];
    const statuses: string[] = [];

    document.querySelectorAll(".location-filter input:checked").forEach(input => locations.push((input as HTMLInputElement).value));

    document.querySelectorAll(".department-filter input:checked").forEach(input => departments.push((input as HTMLInputElement).value));

    document.querySelectorAll(".status-filter input:checked").forEach(input => statuses.push((input as HTMLInputElement).value));

    activeFilters.location = locations;
    activeFilters.department = departments;
    activeFilters.status = statuses;

    applyAllFilters();
});
const resetBtn = document.querySelector(".btn-reset") as HTMLButtonElement | null;

resetBtn?.addEventListener("click", () => {

    document.querySelectorAll(".checkboxes input[type='checkbox']")
        .forEach(cb => (cb as HTMLInputElement).checked = false);

    activeFilters.location = [];
    activeFilters.department = [];
    activeFilters.status = [];

    applyAllFilters();

    resetFilterText();

    updateFilterButtons();
    

});
window.addEventListener("pageshow", () => {

    getDataTable();

});

updateFilterButtons();
    // Alphabet Filter
    letters.forEach(letter => {

        letter.addEventListener("click", function () {

            if (this.classList.contains("active")) {

                letters.forEach(l => l.classList.remove("active"));

                activeAlphabet = null;

                if (filterIcon) filterIcon.style.color = "black";

            }

            else {

                letters.forEach(l => l.classList.remove("active"));

                this.classList.add("active");

                activeAlphabet = this.textContent?.trim().toUpperCase() || null;

                if (filterIcon) filterIcon.style.color = "#F44848";

            }

            applyAllFilters();

        });

    });
});


function updateSelectedCount(filterClass: string) {

    const container = document.querySelector(`.${filterClass}`) as HTMLElement;

    if (!container) return;

    const checked = container.querySelectorAll("input:checked").length;

    const selectedText = container.querySelector(".selected-text") as HTMLElement;

    const defaultText = selectedText.getAttribute("data-default") || "";

    if (checked === 0) {
        selectedText.textContent = defaultText;
    } else {
        selectedText.textContent = `${checked} Selected`;
    }
}


function updateFilterButtons() {

    const applyBtn = document.querySelector(".apply-btn") as HTMLButtonElement;
    const resetBtn = document.querySelector(".btn-reset") as HTMLButtonElement;

    const checkedFilters = document.querySelectorAll(".checkboxes input:checked").length;

    if (checkedFilters > 0) {
        applyBtn.disabled = false;
        resetBtn.disabled = false;
        applyBtn.style.opacity = "1";
        resetBtn.style.opacity = "1";
    } else {
        applyBtn.disabled = true;
        resetBtn.disabled = true;
        applyBtn.style.opacity = "0.5";
        resetBtn.style.opacity = "0.5";
    }

}

// Delete Function
const deleteBtn = document.getElementById("deleteBtn") as HTMLButtonElement | null;

const tableBody = document.querySelector("tbody") as HTMLTableSectionElement | null;

const selectAll = document.getElementById("selectAll") as HTMLInputElement | null;

selectAll?.addEventListener("change", () => {

    const checkboxes = tableBody.querySelectorAll<HTMLInputElement>("input[type='checkbox']");

    checkboxes.forEach(cb => {
        cb.checked = selectAll.checked;
    });

    toggleDeleteButton();

});



function toggleDeleteButton(): void {
    const checkboxes = tableBody?.querySelectorAll<HTMLInputElement>("input[type='checkbox']") || [];
    const isAnyChecked = Array.from(checkboxes).some(cb => cb.checked);

    deleteBtn.disabled = !isAnyChecked;
    deleteBtn.style.opacity = isAnyChecked ? "1.0" : "0.5";
}

tableBody.addEventListener("change", (e: Event) => {

    const target = e.target as HTMLInputElement;

    if (target.type === "checkbox") {

        toggleDeleteButton();

        const allCheckboxes = tableBody.querySelectorAll<HTMLInputElement>("input[type='checkbox']");
        const allChecked = Array.from(allCheckboxes).every(cb => cb.checked);

        const selectAll = document.getElementById("selectAll") as HTMLInputElement;

        if (selectAll) {
            selectAll.checked = allChecked;
        }
    }
});

deleteBtn?.addEventListener("click", () => {

    const rows = tableBody.querySelectorAll<HTMLTableRowElement>("tr");
    let employees = getEmployees();

    rows.forEach(row => {

        const checkbox = row.querySelector<HTMLInputElement>("input[type='checkbox']");
        if (!checkbox || !checkbox.checked) return;

        deleteBtn.style.backgroundColor = "#f89191";

        const empId = row.querySelector<HTMLTableCellElement>("td:nth-child(6)")?.textContent?.trim();

        employees = employees.filter(emp => emp.empId !== empId);

        row.remove();
    });

    localStorage.setItem("employees", JSON.stringify(employees));

    deleteBtn.disabled = true;
    deleteBtn.style.opacity = "0.5";
});


// Ellipsis Menu
document.addEventListener("click", (e: MouseEvent) => {

    const target = e.target as HTMLElement;

    const existingMenu = document.querySelector(".action-menu");
    if (existingMenu) existingMenu.remove();

    if (target.classList.contains("ellipsis")) {

        e.stopPropagation();

        const icon = target;
        const row = icon.closest("tr") as HTMLTableRowElement;

        const menu = document.createElement("div");
        menu.className = "action-menu";

        menu.innerHTML = `
            <div class="action-item view">View Details</div>
            <div class="action-item edit">Edit</div>
            <div class="action-item delete">Delete</div>
        `;

        icon.parentElement!.style.position = "relative";
        icon.parentElement!.appendChild(menu);

        Object.assign(menu.style, {
            position: "absolute",
            right: "0",
            top: "20px",
            background: "#fff",
            border: "1px solid #ddd",
            borderRadius: "6px",
            boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
            zIndex: "1000",
            minWidth: "140px"
        });

        menu.querySelectorAll<HTMLElement>(".action-item").forEach(item => {

            item.style.padding = "8px 12px";
            item.style.cursor = "pointer";

            item.addEventListener("mouseenter", () => {
                item.style.backgroundColor = "#ffdbdb";
            });

            item.addEventListener("mouseleave", () => {
                item.style.backgroundColor = "#fff";
            });

        });

        menu.addEventListener("click", (event: Event) => {

            const target = event.target as HTMLElement;

            const empId = row.cells[5]?.textContent?.trim();

            if (target.classList.contains("view")) {
                window.location.href =
                    `../html/add-employee.html?mode=view&empId=${encodeURIComponent(empId || "")}`;
            }

            if (target.classList.contains("edit")) {
                window.location.href =
                    `../html/add-employee.html?mode=edit&empId=${encodeURIComponent(empId || "")}`;
            }

            if (target.classList.contains("delete")) {

                let employees = getEmployees();

                employees = employees.filter(e => e.empId !== empId);

                localStorage.setItem("employees", JSON.stringify(employees));

                row.remove();
            }

            menu.remove();
        });
    }
});


// Apply Table Filters
function applyTableFilters(filters: Filters): void {

    const rows = document.querySelectorAll<HTMLTableRowElement>('tbody tr');

    rows.forEach(row => {

        const location = row.querySelector<HTMLTableCellElement>('td:nth-child(3)')?.textContent?.trim();
        const department = row.querySelector<HTMLTableCellElement>('td:nth-child(4)')?.textContent?.trim();
        const status = row.querySelector<HTMLElement>('td:nth-child(7) .status')?.textContent?.trim();

        const locationMatch = filters.location.length === 0 || filters.location.includes(location || "");
        const departmentMatch = filters.department.length === 0 || filters.department.includes(department || "");
        const statusMatch = filters.status.length === 0 || filters.status.includes(status || "");


        if (locationMatch && departmentMatch && statusMatch) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
}




// Table Sorting
document.addEventListener('DOMContentLoaded', () => {

    const table = document.querySelector('table') as HTMLTableElement;
    const headers = table.querySelectorAll<HTMLTableCellElement>('thead tr:nth-child(2) th');
    const tbody = table.querySelector('tbody') as HTMLTableSectionElement;

    let currentSortCol: number | null = null;
    let currentSortOrder: "asc" | "desc" = "asc";

    headers.forEach((th, index) => {

        if (index === 0 || index === 8) return;

        th.style.cursor = 'pointer';

        th.addEventListener('click', () => {

            if (currentSortCol === index) {
                currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                currentSortCol = index;
                currentSortOrder = 'asc';
            }

            sortTable(index, currentSortOrder);
        });
    });

    function sortTable(colIndex: number, order: "asc" | "desc"): void {

        const rows = Array.from(tbody.querySelectorAll<HTMLTableRowElement>('tr'));

        rows.sort((a, b) => {

            const aText = getCellText(a, colIndex);
            const bText = getCellText(b, colIndex);

            const aNum = Date.parse(aText) || Number(aText.replace(/\D/g, ""));
            const bNum = Date.parse(bText) || Number(bText.replace(/\D/g, ""));
            

            if (!isNaN(aNum) && !isNaN(bNum) && aNum !== 0 && bNum !== 0) {
                return order === "asc" ? aNum - bNum : bNum - aNum;
            }

            return order === "asc"
                ? aText.localeCompare(bText)
                : bText.localeCompare(aText);
        });

        const fragment = document.createDocumentFragment();
        rows.forEach(row => fragment.appendChild(row));

        tbody.appendChild(fragment);
    }

    
    function getCellText(row: HTMLTableRowElement, colIndex: number): string {

        const cell = row.querySelector<HTMLTableCellElement>(`td:nth-child(${colIndex + 1})`);
        if (!cell) return "";

        const strong = cell.querySelector("strong");
        if (strong) return strong.textContent?.trim() || "";

        const span = cell.querySelector(".status");
        if (span) return span.textContent?.trim() || "";

        return cell.textContent?.trim() || "";
    }

});