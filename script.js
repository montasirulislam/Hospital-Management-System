
// Load saved data
let patients = JSON.parse(localStorage.getItem("hospitalPatients")) || [];
let doctors = JSON.parse(localStorage.getItem("hospitalDoctors")) || [];
let appointments = JSON.parse(localStorage.getItem("hospitalAppointments")) || [];

// Hospital bed capacity
const TOTAL_BEDS = 50;

// Save data
function saveData() {
    localStorage.setItem("hospitalPatients", JSON.stringify(patients));
    localStorage.setItem("hospitalDoctors", JSON.stringify(doctors));
    localStorage.setItem("hospitalAppointments", JSON.stringify(appointments));
}

// Safe text display
function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Generate ID
function generateId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}

// Add Patient
document.getElementById("patientForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("patientName").value.trim();
    const age = Number(document.getElementById("patientAge").value);
    const gender = document.getElementById("patientGender").value;
    const phone = document.getElementById("patientPhone").value.trim();
    const disease = document.getElementById("disease").value.trim();

    if (!name || !gender || !phone || !disease ||
        !Number.isInteger(age) || age < 1 || age > 120) {
        alert("Please enter valid patient information.");
        return;
    }

    patients.push({
        id: generateId(),
        name: name,
        age: age,
        gender: gender,
        phone: phone,
        disease: disease
    });

    saveData();
    this.reset();
    displayData();

    alert("Patient Added Successfully!");
});

// Display Patients
function displayPatients() {
    const table = document.getElementById("patientTable");
    const search = document.getElementById("searchPatient").value.toLowerCase();

    table.innerHTML = "";

    const filtered = patients.filter(patient =>
        patient.name.toLowerCase().includes(search) ||
        String(patient.id).includes(search)
    );

    filtered.forEach(patient => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${patient.id}</td>
            <td>${safeText(patient.name)}</td>
            <td>${patient.age}</td>
            <td>${safeText(patient.gender)}</td>
            <td>${safeText(patient.phone)}</td>
            <td>${safeText(patient.disease)}</td>
            <td>
                <button class="delete-btn"
                    data-id="${patient.id}">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

// Delete Patient
document.getElementById("patientTable").addEventListener("click", function(e) {
    const button = e.target.closest(".delete-btn");
    if (!button) return;

    const id = Number(button.dataset.id);

    if (appointments.some(item => item.patientId === id)) {
        alert("This patient has appointments. Delete those appointments first.");
        return;
    }

    if (confirm("Delete this patient?")) {
        patients = patients.filter(patient => patient.id !== id);
        saveData();
        displayData();
    }
});

// Search Patient
document.getElementById("searchPatient").addEventListener("input", displayPatients);

// Add Doctor
document.getElementById("doctorForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("doctorName").value.trim();
    const specialization = document.getElementById("specialization").value.trim();
    const phone = document.getElementById("doctorPhone").value.trim();

    if (!name || !specialization || !phone) {
        alert("Please fill all doctor information.");
        return;
    }

    doctors.push({
        id: generateId(),
        name: name,
        specialization: specialization,
        phone: phone
    });

    saveData();
    this.reset();
    displayData();

    alert("Doctor Added Successfully!");
});

// Display Doctors
function displayDoctors() {
    const table = document.getElementById("doctorTable");
    table.innerHTML = "";

    doctors.forEach(doctor => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${doctor.id}</td>
            <td>${safeText(doctor.name)}</td>
            <td>${safeText(doctor.specialization)}</td>
            <td>${safeText(doctor.phone)}</td>
            <td>
                <button class="delete-btn"
                    data-id="${doctor.id}">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

// Delete Doctor
document.getElementById("doctorTable").addEventListener("click", function(e) {
    const button = e.target.closest(".delete-btn");
    if (!button) return;

    const id = Number(button.dataset.id);

    if (appointments.some(item => item.doctorId === id)) {
        alert("This doctor has appointments. Delete those appointments first.");
        return;
    }

    if (confirm("Delete this doctor?")) {
        doctors = doctors.filter(doctor => doctor.id !== id);
        saveData();
        displayData();
    }
});

// Update Patient and Doctor Dropdowns
function updateDropdowns() {
    const patientSelect = document.getElementById("appointmentPatient");
    const doctorSelect = document.getElementById("appointmentDoctor");

    const oldPatient = patientSelect.value;
    const oldDoctor = doctorSelect.value;

    patientSelect.innerHTML = '<option value="">Select Patient</option>';
    doctorSelect.innerHTML = '<option value="">Select Doctor</option>';

    patients.forEach(patient => {
        const option = document.createElement("option");
        option.value = patient.id;
        option.textContent = patient.name + " - ID: " + patient.id;
        patientSelect.appendChild(option);
    });

    doctors.forEach(doctor => {
        const option = document.createElement("option");
        option.value = doctor.id;
        option.textContent = doctor.name + " - " + doctor.specialization;
        doctorSelect.appendChild(option);
    });

    patientSelect.value = oldPatient;
    doctorSelect.value = oldDoctor;
}

// Book Appointment
document.getElementById("appointmentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const patientId = Number(document.getElementById("appointmentPatient").value);
    const doctorId = Number(document.getElementById("appointmentDoctor").value);
    const date = document.getElementById("appointmentDate").value;
    const time = document.getElementById("appointmentTime").value;

    const patient = patients.find(item => item.id === patientId);
    const doctor = doctors.find(item => item.id === doctorId);

    if (!patient || !doctor || !date || !time) {
        alert("Please select a valid patient and doctor.");
        return;
    }

    const appointmentDate = new Date(date + "T" + time);

    if (Number.isNaN(appointmentDate.getTime()) ||
        appointmentDate <= new Date()) {
        alert("Please select a future appointment date and time.");
        return;
    }

    const doctorBusy = appointments.some(item =>
        item.doctorId === doctorId &&
        item.date === date &&
        item.time === time
    );

    const patientBusy = appointments.some(item =>
        item.patientId === patientId &&
        item.date === date &&
        item.time === time
    );

    if (doctorBusy) {
        alert("This doctor already has an appointment at that time.");
        return;
    }

    if (patientBusy) {
        alert("This patient already has an appointment at that time.");
        return;
    }

    appointments.push({
        id: generateId(),
        patientId: patientId,
        doctorId: doctorId,
        date: date,
        time: time
    });

    saveData();
    this.reset();
    displayData();

    alert("Appointment Booked Successfully!");
});

// Display Appointments
function displayAppointments() {
    const table = document.getElementById("appointmentTable");
    table.innerHTML = "";

    appointments.forEach(item => {
        const patient = patients.find(p => p.id === item.patientId);
        const doctor = doctors.find(d => d.id === item.doctorId);

        if (!patient || !doctor) return;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(patient.name)}</td>
            <td>${safeText(doctor.name)}</td>
            <td>${safeText(item.date)}</td>
            <td>${safeText(item.time)}</td>
            <td>
                <button class="delete-btn"
                    data-id="${item.id}">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

// Delete Appointment
document.getElementById("appointmentTable").addEventListener("click", function(e) {
    const button = e.target.closest(".delete-btn");
    if (!button) return;

    const id = Number(button.dataset.id);

    if (confirm("Delete this appointment?")) {
        appointments = appointments.filter(item => item.id !== id);
        saveData();
        displayData();
    }
});

// Update Dashboard
function updateDashboard() {
    document.getElementById("totalPatients").textContent = patients.length;
    document.getElementById("totalDoctors").textContent = doctors.length;
    document.getElementById("totalAppointments").textContent = appointments.length;

    // Demo bed availability
    document.getElementById("availableBeds").textContent = TOTAL_BEDS;
}

// Display All Data
function displayData() {
    displayPatients();
    displayDoctors();
    displayAppointments();
    updateDropdowns();
    updateDashboard();
}

// Initial Display
displayData();
