let appointments = [
  {
    id: 1,
    patientName: "Michael Jacket",
    time: "10:00",
    status: "COMPLETED",
    amountEarned: 500,
  },
  {
    id: 2,
    patientName: "Mary Jones",
    time: "11:00",
    status: "COMPLETED",
    amountEarned: 200,
  },
  {
    id: 3,
    patientName: "Mike Wilson",
    time: "13:00",
    status: "SCHEDULED",
    amountEarned: 0,
  },
  {
    id: 4,
    patientName: "Sarah Brown",
    time: "14:00",
    status: "SCHEDULED",
    amountEarned: 0,
  },
  {
    id: 5,
    patientName: "David Lee",
    time: "15:00",
    status: "CANCELLED",
    amountEarned: 0,
  },
];

function getAppointmentSummary(appointments) {
  return {
    totalAppointments: appointments.length,
    scheduledAppointments: appointments.filter(
      (appointment) => appointment.status === "SCHEDULED",
    ).length,
    completedAppointments: appointments.filter(
      (appointment) => appointment.status === "COMPLETED",
    ).length,
    totalIncome: appointments.reduce(
      (total, appointment) => total + appointment.amountEarned,
      0,
    ),
  };
}

// console.log(getAppointmentSummary(appointments));

function renderStatistics(appointments) {
  const summary = getAppointmentSummary(appointments);
  document.getElementById("box-item-stats-total").textContent =
    summary.totalAppointments;
  document.getElementById("box-item-stats-schedule").textContent =
    summary.scheduledAppointments;
  document.getElementById("box-item-stats-completed").textContent =
    summary.completedAppointments;
  document.getElementById("box-item-stats-income").textContent =
    currencyFormatter.format(summary.totalIncome);
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// load local storage
loadAppointments();

renderStatistics(appointments);

function renderAppointments(appointments) {
  const appointmentList = document.getElementById("appointment-list");

  appointmentList.replaceChildren();

  if (appointments.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.classList.add("empty-state");
    emptyState.textContent = "No appointments found.";

    appointmentList.appendChild(emptyState);
    return;
  }

  appointments.forEach((appointment) => {
    const listItem = document.createElement("li");
    listItem.classList.add("list-item");

    const patientInfo = document.createElement("div");
    patientInfo.classList.add("patient-info");

    const patientAvatar = document.createElement("span");
    patientAvatar.textContent = getInitials(appointment.patientName);
    patientAvatar.classList.add("patient-avatar");

    const patientText = document.createElement("div");
    patientText.classList.add("patient-text");

    const patientName = document.createElement("p");
    patientName.classList.add("patient-name");
    patientName.textContent = appointment.patientName;

    const patientTime = document.createElement("p");
    patientTime.classList.add("patient-time");
    patientTime.textContent = formatTime(appointment.time);

    const appointmentDetails = document.createElement("div");
    appointmentDetails.classList.add("appointment-details");

    const patientStatus = document.createElement(
      appointment.status === "SCHEDULED" ? "button" : "span",
    );

    patientStatus.classList.add(
      "patient-status",
      appointment.status.toLowerCase(),
    );

    patientStatus.textContent = appointment.status;

    if (appointment.status === "SCHEDULED") {
      patientStatus.type = "button";
      patientStatus.classList.add("update-status-btn");
      patientStatus.dataset.id = appointment.id;

      patientStatus.setAttribute("aria-haspopup", "dialog");

      const chevron = document.createElement("i");
      chevron.setAttribute("data-lucide", "chevron-down");

      patientStatus.appendChild(chevron);
    }

    const incomeStatus = document.createElement("span");
    incomeStatus.classList.add("income-status");

    incomeStatus.textContent =
      appointment.status === "COMPLETED"
        ? currencyFormatter.format(appointment.amountEarned)
        : "—";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.classList.add("delete-btn");
    deleteButton.setAttribute("aria-label", "Delete appointment");
    deleteButton.dataset.id = appointment.id;

    const deleteIcon = document.createElement("i");
    deleteIcon.setAttribute("data-lucide", "trash-2");

    appointmentList.appendChild(listItem);
    listItem.appendChild(patientInfo);
    patientInfo.appendChild(patientAvatar);
    patientInfo.appendChild(patientText);
    patientText.appendChild(patientName);
    patientText.appendChild(patientTime);
    listItem.appendChild(appointmentDetails);
    appointmentDetails.appendChild(patientStatus);
    appointmentDetails.appendChild(incomeStatus);
    deleteButton.appendChild(deleteIcon);
    appointmentDetails.appendChild(deleteButton);
  });
  lucide.createIcons();
}

function getInitials(patientName) {
  const nameParts = patientName.trim().split(/\s+/);
  const firstName = nameParts[0] || "";
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";

  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

function formatTime(time) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);

  if (!match) {
    throw new RangeError(`Invalid 24-hour time: ${time}`);
  }

  const hours = Number(match[1]);
  const displayHours = hours % 12 || 12;
  const period = hours < 12 ? "AM" : "PM";

  return `${displayHours}:${match[2]} ${period}`;
}

renderAppointments(appointments);

function searchAppointments(appointments, searchTerm) {
  const searchItem = searchTerm.trim().toLowerCase();

  return appointments.filter((appointment) =>
    appointment.patientName.toLowerCase().includes(searchItem),
  );
}

function filterByStatus(appointments, status) {
  if (status === "ALL") {
    return appointments;
  }

  return appointments.filter((appointment) => appointment.status === status);
}

const patientSearch = document.getElementById("patient-search");
const statusFilter = document.getElementById("status-filter");

function applyFilters() {
  const searchValue = patientSearch.value;
  const selectedStatus = statusFilter.value;

  const searchResults = searchAppointments(appointments, searchValue);

  const filteredAppointments = filterByStatus(searchResults, selectedStatus);

  renderAppointments(filteredAppointments);
}

patientSearch.addEventListener("input", applyFilters);
statusFilter.addEventListener("change", applyFilters);

// modal

const openAppointmentBtn = document.getElementById("open-appointment-btn");
const appointmentModal = document.getElementById("appointment-modal");
const cancelBtn = document.querySelector(".cancel-btn");

openAppointmentBtn.addEventListener("click", () => {
  appointmentModal.showModal();
});

cancelBtn.addEventListener("click", () => {
  appointmentModal.close();
});

// form

const appointmentForm = document.getElementById("appointment-form");
const patientNameInput = document.getElementById("patient-name");
const appointmentTimeInput = document.getElementById("appointment-time");

appointmentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formName = patientNameInput.value.trim();
  const formTime = appointmentTimeInput.value;

  if (!formName) {
    alert("Please enter a valid patient name.");
    return;
  }

  const newAppointment = {
    id: Date.now(),
    patientName: formName,
    time: formTime,
    status: "SCHEDULED",
    amountEarned: 0,
  };

  appointments = [...appointments, newAppointment];

  // saved point
  saveAppointments();

  applyFilters();
  renderStatistics(appointments);

  appointmentForm.reset();
  appointmentModal.close();
});

// Delete appointment

const appointmentList = document.getElementById("appointment-list");
const deleteModal = document.getElementById("delete-modal");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
const deletePatientName = document.getElementById("delete-patient-name");

let selectedAppointmentId = null;

function deleteAppointment(id) {
  appointments = appointments.filter((appointment) => appointment.id !== id);

  // save point
  saveAppointments();

  applyFilters();
  renderStatistics(appointments);
}

// Open confirmation modal
appointmentList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-btn");

  if (!deleteButton) {
    return;
  }

  selectedAppointmentId = Number(deleteButton.dataset.id);

  const selectedAppointment = appointments.find(
    (appointment) => appointment.id === selectedAppointmentId,
  );

  if (!selectedAppointment) {
    return;
  }

  deletePatientName.textContent = selectedAppointment.patientName;

  deleteModal.showModal();
});

// Cancel deletion
cancelDeleteBtn.addEventListener("click", () => {
  deleteModal.close();
});

// Confirm deletion
confirmDeleteBtn.addEventListener("click", () => {
  if (selectedAppointmentId === null) {
    return;
  }

  deleteAppointment(selectedAppointmentId);
  deleteModal.close();
});

// Reset selected ID when modal closes
deleteModal.addEventListener("close", () => {
  selectedAppointmentId = null;
});

// update amount earned function

function completeAppointment(id, amountEarned) {
  appointments = appointments.map((appointment) => {
    if (appointment.id === id && appointment.status === "SCHEDULED") {
      return {
        ...appointment,
        status: "COMPLETED",
        amountEarned: amountEarned,
      };
    }

    return appointment;
  });

  // save point
  saveAppointments();

  applyFilters();
  renderStatistics(appointments);
}

// Schedule update modal

const updateModal = document.getElementById("update-modal");
const updateForm = document.getElementById("update-form");
const amountEarnedInput = document.getElementById("amount-earned");
const cancelAppointmentBtn = document.getElementById("cancel-appointment-btn");
const closeUpdateBtn = document.getElementById("close-update-btn");

appointmentList.addEventListener("click", (event) => {
  const updateButton = event.target.closest(".update-status-btn");

  if (!updateButton) {
    return;
  }

  selectedAppointmentId = Number(updateButton.dataset.id);

  updateModal.showModal();
});

closeUpdateBtn.addEventListener("click", () => {
  updateModal.close();
});

updateModal.addEventListener("close", () => {
  selectedAppointmentId = null;
  updateForm.reset();
});

updateForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (selectedAppointmentId === null) {
    return;
  }

  const amountEarned = amountEarnedInput.valueAsNumber;

  if (!Number.isFinite(amountEarned) || amountEarned < 0) {
    return;
  }

  completeAppointment(selectedAppointmentId, amountEarned);

  updateModal.close();
});

// Cancel appointment function

cancelAppointmentBtn.addEventListener("click", () => {
  if (selectedAppointmentId === null) {
    return;
  }
  appointments = appointments.map((appointment) => {
    if (
      appointment.id === selectedAppointmentId &&
      appointment.status === "SCHEDULED"
    ) {
      return {
        ...appointment,
        status: "CANCELLED",
      };
    }

    return appointment;
  });

  // save point
  saveAppointments();

  applyFilters();
  renderStatistics(appointments);

  updateModal.close();
});

// Local storage function

function saveAppointments() {
  const jsonData = JSON.stringify(appointments);

  localStorage.setItem("clinicflow-appointments", jsonData);
}



function loadAppointments() {
  try {
    const savedData = localStorage.getItem("clinicflow-appointments");

    if (savedData !== null) {
      const parsedData = JSON.parse(savedData);

      if (Array.isArray(parsedData)) {
        appointments = parsedData;
      }
    }
  } catch (error) {
    console.error("Failed to load appointments:", error);
  }
}