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
    const form = document.getElementById("addEmployeeForm");
    const msg = document.getElementById("successMessage");
    if (!form)
        return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    if (!mode) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const employee = getFormData();
            employee.status = "Active";
            let employees = JSON.parse(localStorage.getItem("employees") || "[]");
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
function loadEmployeeData(mode, empId) {
    const employees = JSON.parse(localStorage.getItem("employees") || "[]");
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
    }
    else if (mode === "edit") {
        initEditMode(empId);
    }
}
// Populate Form
function populateForm(emp) {
    document.getElementById("empId").value = emp.empId || "";
    document.getElementById("firstName").value = emp.firstName || "";
    document.getElementById("lastName").value = emp.lastName || "";
    document.getElementById("email").value = emp.email || "";
    document.getElementById("joiningDate").value = emp.joiningDate || "";
    document.getElementById("role").value = emp.role || "";
    setSelectValue("location", emp.location);
    setSelectValue("department", emp.department);
}
// Update Page Header
function updatePageHeader(mode) {
    const headings = {
        view: { title: "View Employee", subtitle: "Employee details (read-only)." },
        edit: { title: "Edit Employee", subtitle: "Update employee details here." },
    };
    const { title, subtitle } = headings[mode] || {};
    if (title) {
        const header = document.querySelector(".page-header h2");
        if (header)
            header.textContent = title;
    }
    if (subtitle) {
        const sub = document.querySelector(".page-header p");
        if (sub)
            sub.textContent = subtitle;
    }
}
// View Mode
function initViewMode() {
    document.querySelectorAll("#addEmployeeForm input, #addEmployeeForm select").forEach(el => {
        el.setAttribute("disabled", "true");
        el.style.backgroundColor = "#f5f5f5";
        el.style.color = "#888";
        el.style.cursor = "not-allowed";
        el.style.border = "1px solid #e0e0e0";
    });
    const backButton = document.querySelector(".form-actions");
    backButton.style.display = "";
    backButton.innerHTML = '<button type="reset" class="btn-light"><i class="bi bi-arrow-left"></i>Back</button>';
    backButton?.addEventListener("click", () => {
        window.location.href = "../html/employees.html";
    });
}
// Edit Mode
function initEditMode(empId) {
    const empIdInput = document.getElementById("empId");
    empIdInput.setAttribute("disabled", "true");
    const form = document.getElementById("addEmployeeForm");
    let submitted = false;
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (submitted)
            return;
        submitted = true;
        saveEditedEmployee(empId);
    });
    const saveButton = document.querySelector(".btn-primary");
    const backBtn = document.querySelector(".btn-light");
    saveButton.innerHTML = "Save Changes";
    backBtn.innerHTML = `<i class="bi bi-arrow-left"></i>Back`;
    backBtn.addEventListener("click", () => {
        window.location.href = "../html/employees.html";
    });
}
// Save Edited Employee
function saveEditedEmployee(empId) {
    let employees = JSON.parse(localStorage.getItem("employees") || "[]");
    const index = employees.findIndex(e => e.empId === empId);
    if (index === -1) {
        alert("Employee not found to update!");
        return;
    }
    const existing = employees[index];
    employees[index] = {
        empId,
        firstName: document.getElementById("firstName").value.trim() || existing.firstName,
        lastName: document.getElementById("lastName").value.trim() || existing.lastName,
        email: document.getElementById("email").value.trim() || existing.email,
        joiningDate: document.getElementById("joiningDate").value || existing.joiningDate,
        location: document.querySelector("select[name='location']").value || existing.location,
        department: document.querySelector("select[name='department']").value || existing.department,
        role: document.getElementById("role").value.trim() || existing.role,
        status: existing.status
    };
    localStorage.setItem("employees", JSON.stringify(employees));
    const msg = document.getElementById("successMessage");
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
function getFormData() {
    const form = document.getElementById("addEmployeeForm");
    const employee = {};
    const fields = form.querySelectorAll("input, select");
    fields.forEach(field => {
        if (field.name) {
            employee[field.name] = field.value.trim();
        }
    });
    return employee;
}
// Set Select Value
function setSelectValue(name, value) {
    const select = document.querySelector(`select[name='${name}']`);
    if (!select || !value)
        return;
    Array.from(select.options).forEach(option => {
        if (option.value === value || option.textContent?.trim() === value) {
            option.selected = true;
        }
    });
}
// Date Validation
document.addEventListener("DOMContentLoaded", () => {
    const dateInput = document.getElementById("joiningDate");
    const today = new Date();
    today.setDate(today.getDate() - 1);
    const year = today.getFullYear();
    const month = ("0" + (today.getMonth())).slice(-2);
    const day = ("0" + (today.getDate())).slice(-2);
    const formattedDate = `${year}-${month}-${day}`;
    dateInput.max = formattedDate;
});
export {};
//# sourceMappingURL=add-employee.js.map