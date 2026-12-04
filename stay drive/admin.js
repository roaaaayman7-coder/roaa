// قراءة البيانات
function getBookings() {
    return JSON.parse(localStorage.getItem("hotelBookings")) || [];
}

function getDrivers() {
    return JSON.parse(localStorage.getItem("hotelDrivers")) || [];
}

// حفظ السائقين
function saveDrivers(drivers) {
    localStorage.setItem("hotelDrivers", JSON.stringify(drivers));
}

// إضافة سائق
document.getElementById("driverForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("driverName").value;
    const phone = document.getElementById("driverPhone").value;

    const drivers = getDrivers();

    drivers.push({ name, phone });

    saveDrivers(drivers);

    this.reset();
    renderDashboard();
});

// إنشاء خلية آمنة للجدول
function makeCell(value) {
    const td = document.createElement("td");
    td.textContent = value || "-";
    return td;
}

// عرض لوحة التحكم
function renderDashboard() {

    const bookings = getBookings();
    const drivers = getDrivers();

    const rooms = bookings.filter(b => b.type === "Room");
    const cars = bookings.filter(b => b.type === "Car");
    const pending = bookings.filter(b => b.status === "Pending");

    document.getElementById("roomCount").textContent = rooms.length;
    document.getElementById("carCount").textContent = cars.length;
    document.getElementById("pendingCount").textContent = pending.length;

    // عرض السائقين
    const driversList = document.getElementById("driversList");
    driversList.replaceChildren();

    if (drivers.length === 0) {
        driversList.textContent = "لم يتم إضافة سائقين بعد.";
    }

    drivers.forEach(driver => {
        const p = document.createElement("p");
        p.textContent = driver.name + " - " + driver.phone;
        driversList.appendChild(p);
    });

    // عرض الحجوزات
    const table = document.getElementById("bookingsTable");
    table.replaceChildren();

    document.getElementById("emptyMessage").style.display =
        bookings.length ? "none" : "block";

    bookings.forEach(booking => {

        const row = document.createElement("tr");

        row.appendChild(makeCell(
            booking.type === "Room" ? "حجز غرفة" : "طلب سيارة"
        ));

        row.appendChild(makeCell(booking.name));

        let details = "";

        if (booking.type === "Room") {
            details = booking.room + " | الوصول: " +
                booking.checkin + " | المغادرة: " + booking.checkout;
        } else {
            details = booking.pickup + " ← " +
                booking.destination + " | " + booking.tripDate;
        }

        row.appendChild(makeCell(details));

        // اختيار السائق
        const driverCell = document.createElement("td");
        const driverSelect = document.createElement("select");

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "اختر السائق";
        driverSelect.appendChild(defaultOption);

        drivers.forEach(driver => {
            const option = document.createElement("option");
            option.value = driver.name;
            option.textContent = driver.name;

            if (booking.driver === driver.name) {
                option.selected = true;
            }

            driverSelect.appendChild(option);
        });

        driverSelect.addEventListener("change", function() {
            updateBooking(booking.id, "driver", this.value);
        });

        driverCell.appendChild(driverSelect);
        row.appendChild(driverCell);

        // حالة الطلب
        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        const statuses = [
            ["Pending", "معلق"],
            ["Accepted", "مقبول"],
            ["Completed", "مكتمل"],
            ["Cancelled", "ملغي"]
        ];

        statuses.forEach(status => {
            const option = document.createElement("option");
            option.value = status[0];
            option.textContent = status[1];

            if (booking.status === status[0]) {
                option.selected = true;
            }

            statusSelect.appendChild(option);
        });

        statusSelect.addEventListener("change", function() {
            updateBooking(booking.id, "status", this.value);
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        // زر الحذف
        const actionCell = document.createElement("td");
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "حذف";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {
            if (confirm("هل تريد حذف هذا الطلب؟")) {
                const updated = getBookings().filter(
                    b => b.id !== booking.id
                );

                localStorage.setItem(
                    "hotelBookings",
                    JSON.stringify(updated)
                );

                renderDashboard();
            }
        });

        actionCell.appendChild(deleteBtn);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// تعديل بيانات الطلب
function updateBooking(id, key, value) {
    const bookings = getBookings();

    const booking = bookings.find(b => b.id === id);

    if (booking) {
        booking[key] = value;
        localStorage.setItem("hotelBookings", JSON.stringify(bookings));
        renderDashboard();
    }
}

// تشغيل لوحة التحكم
renderDashboard();