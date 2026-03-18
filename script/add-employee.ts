// Employee Interface
import type {Employee} from "../script/Employee.interface.js";
/*interface Employee {
    empId: string;
    firstName: string;
    lastName: string;
    email: string;
    joiningDate: string;
    location: string;
    department: string;
    role: string;
    status: string;
}*/

// Adding Employee Data
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("addEmployeeForm") as HTMLFormElement;
    const msg = document.getElementById("successMessage") as HTMLElement;
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");

   
    if (!mode) {

        form.addEventListener("submit", (e: Event) => {

            e.preventDefault();

            const employee: Employee = getFormData();
            employee.status = "Active";

            let employees: Employee[] = JSON.parse(localStorage.getItem("employees") || "[]");

            employees.push(employee);

            localStorage.setItem("employees", JSON.stringify(employees));

            form.reset();
            
            if (msg) {

                msg.style.display = "flex";

                setTimeout(() => {

                    msg.style.display = "none";
                    history.back();

                }, 2000);
            }

        });

    }


});




// View/Edit Mode Employees

document.addEventListener("DOMContentLoaded", () => {

    const params = new URLSearchParams(window.location.search);

    const mode = params.get("mode");
    const empId = params.get("empId");

    if (mode && empId) {
        loadEmployeeData(mode, empId);
    }

});


// Load Employee Data

function loadEmployeeData(mode: string, empId: string): void {

    const employees: Employee[] = JSON.parse(localStorage.getItem("employees") || "[]");

    const emp = employees.find(e => e.empId === empId);

    if (!emp) {
        alert("Employee not found!");
        history.back();
        return;
    }

    populateForm(emp);
    updatePageHeader(mode);

    if (mode === "view") {
        initViewMode();
    } else if (mode === "edit") {
        initEditMode(empId);
    }

}


// Populate Form

function populateForm(emp: Employee): void {

    (document.getElementById("empId") as HTMLInputElement).value = emp.empId || "";
    (document.getElementById("firstName") as HTMLInputElement).value = emp.firstName || "";
    (document.getElementById("lastName") as HTMLInputElement).value = emp.lastName || "";
    (document.getElementById("email") as HTMLInputElement).value = emp.email || "";
    (document.getElementById("joiningDate") as HTMLInputElement).value = emp.joiningDate || "";
    (document.getElementById("role") as HTMLInputElement).value = emp.role || "";

    setSelectValue("location", emp.location);
    setSelectValue("department", emp.department);

}


// Update Page Header

function updatePageHeader(mode: string): void {

    const headings = {
        view: { title: "View Employee", subtitle: "Employee details (read-only)." },
        edit: { title: "Edit Employee", subtitle: "Update employee details here." },
    };

    const { title, subtitle } = headings[mode] || {};

    if (title) {
        const header = document.querySelector(".page-header h2") as HTMLElement;
        if (header) header.textContent = title;
    }

    if (subtitle) {
        const sub = document.querySelector(".page-header p") as HTMLElement;
        if (sub) sub.textContent = subtitle;
    }

}


// View Mode

function initViewMode(): void {

    document.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
        "#addEmployeeForm input, #addEmployeeForm select"
    ).forEach(el => {

        el.setAttribute("disabled", "true");

        el.style.backgroundColor = "#f5f5f5";
        el.style.color = "#888";
        el.style.cursor = "not-allowed";
        el.style.border = "1px solid #e0e0e0";

    });

    const backButton = document.querySelector<HTMLDivElement>(".form-actions");
    backButton.style.display = "";
    backButton.innerHTML = '<button type="reset" class="btn-light"><i class="bi bi-arrow-left"></i>Back</button>';

    backButton?.addEventListener("click", ()=>{
        window.location.href = "../html/employees.html"
    })

}


// Edit Mode

function initEditMode(empId: string): void {

    const empIdInput = document.getElementById("empId") as HTMLInputElement;

    empIdInput.setAttribute("disabled", "true");

    const form = document.getElementById("addEmployeeForm") as HTMLFormElement;

    let submitted = false;

    form.addEventListener("submit", (e: Event) => {

        e.preventDefault();

        if (submitted) return;

        submitted = true;

        saveEditedEmployee(empId);

    });

    const saveButton = document.querySelector<HTMLButtonElement>(".btn-primary");
    const backBtn = document.querySelector<HTMLButtonElement>(".btn-light");
    saveButton.innerHTML = "Save Changes";

    backBtn.innerHTML = `<i class="bi bi-arrow-left"></i>Back`
    backBtn.addEventListener("click", ()=>{
        window.location.href = "../html/employees.html";
    })

}


// Save Edited Employee

function saveEditedEmployee(empId: string): void {

    let employees: Employee[] = JSON.parse(localStorage.getItem("employees") || "[]");

    const index = employees.findIndex(e => e.empId === empId);

    if (index === -1) {
        alert("Employee not found to update!");
        return;
    }

    const existing = employees[index];

    employees[index] = {
        empId,
        firstName: (document.getElementById("firstName") as HTMLInputElement).value.trim() || existing.firstName,
        lastName: (document.getElementById("lastName") as HTMLInputElement).value.trim() || existing.lastName,
        email: (document.getElementById("email") as HTMLInputElement).value.trim() || existing.email,
        joiningDate: (document.getElementById("joiningDate") as HTMLInputElement).value || existing.joiningDate,
        location: (document.querySelector("select[name='location']") as HTMLSelectElement).value || existing.location,
        department: (document.querySelector("select[name='department']") as HTMLSelectElement).value || existing.department,
        role: (document.getElementById("role") as HTMLInputElement).value.trim() || existing.role,
        status: existing.status
    };

    localStorage.setItem("employees", JSON.stringify(employees));

    const msg = document.getElementById("successMessage") as HTMLElement;

    if (msg) {

        msg.style.display = "flex";
        msg.innerHTML = "Changes Saved Successfully";

        setTimeout(() => {

            msg.style.display = "none";
            history.back();

        }, 2000);
    }

}


// Get Form Data

function getFormData(): Employee {

    const form = document.getElementById("addEmployeeForm") as HTMLFormElement;

    const employee: any = {};

    const fields = form.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select");

    fields.forEach(field => {

        if (field.name) {
            employee[field.name] = field.value.trim();
        }

    });

    return employee as Employee;

}


// Set Select Value

function setSelectValue(name: string, value: string): void {

    const select = document.querySelector(`select[name='${name}']`) as HTMLSelectElement;

    if (!select || !value) return;

    Array.from(select.options).forEach(option => {

        if (option.value === value || option.textContent?.trim() === value) {
            option.selected = true;
        }

    });

}


// Date Validation

document.addEventListener("DOMContentLoaded", () => {

    const dateInput = document.getElementById("joiningDate") as HTMLInputElement;

    const today = new Date();

    today.setDate(today.getDate() - 1);

    const year = today.getFullYear();
    const month = ("0" + (today.getMonth())).slice(-2);
    const day = ("0" + (today.getDate())).slice(-2);

    const formattedDate = `${year}-${month}-${day}`;

    dateInput.max = formattedDate;

});