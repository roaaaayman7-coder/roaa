// =====================================
// STAY & DRIVE - MAIN JAVASCRIPT
// =====================================


// LANGUAGE SYSTEM
const langBtn = document.getElementById("langBtn");
let currentLang = "ar";

if (langBtn) {
    langBtn.addEventListener("click", function () {

        currentLang = currentLang === "ar" ? "en" : "ar";

        document.documentElement.lang = currentLang;

        document.documentElement.dir =
            currentLang === "ar" ? "rtl" : "ltr";

        document.querySelectorAll("[data-ar][data-en]").forEach(el => {
            el.textContent = el.dataset[currentLang];
        });

        document.querySelectorAll("[data-ar-placeholder]").forEach(el => {
            el.placeholder =
                el.dataset[currentLang + "Placeholder"];
        });

        langBtn.textContent =
            currentLang === "ar" ? "English" : "العربية";
    });
}


// =====================================
// BOOKINGS STORAGE
// =====================================

function getBookings() {

    try {
        return JSON.parse(
            localStorage.getItem("hotelBookings")
        ) || [];

    } catch (error) {
        console.error("Error reading bookings:", error);
        return [];
    }
}


function saveBooking(booking) {

    const bookings = getBookings();

    booking.id = Date.now();
    booking.status = "Pending";
    booking.driver = "Not assigned";

    bookings.push(booking);

    localStorage.setItem(
        "hotelBookings",
        JSON.stringify(bookings)
    );
}


// =====================================
// SELECT ROOM
// =====================================

const roomButtons = document.querySelectorAll(".choose-room");

const roomTypeSelect = document.getElementById("roomType");

roomButtons.forEach(button => {

    button.addEventListener("click", function () {

        if (roomTypeSelect) {
            roomTypeSelect.value = this.dataset.room;
        }

        document.getElementById("booking")?.scrollIntoView({
            behavior: "smooth"
        });
    });
});


// =====================================
// SELECT CAR
// =====================================

const carButtons = document.querySelectorAll(".choose-car");

const carTypeSelect = document.getElementById("carType");

carButtons.forEach(button => {

    button.addEventListener("click", function () {

        if (carTypeSelect) {
            carTypeSelect.value = this.dataset.car;
        }

        document.getElementById("booking")?.scrollIntoView({
            behavior: "smooth"
        });
    });
});


// =====================================
// ROOM BOOKING
// =====================================

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    bookingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name =
            document.getElementById("customerName").value;

        const room =
            document.getElementById("roomType").value;

        const checkin =
            document.getElementById("checkIn").value;

        const checkout =
            document.getElementById("checkOut").value;

        if (new Date(checkout) <= new Date(checkin)) {
            showMessage(
                "تاريخ المغادرة يجب أن يكون بعد الوصول",
                "Check-out must be after check-in"
            );
            return;
        }

        const price = Number(room);

        const start = new Date(checkin + "T00:00:00");
        const end = new Date(checkout + "T00:00:00");

        const nights = Math.round(
            (end - start) / (1000 * 60 * 60 * 24)
        );

        const totalPrice = price * nights;

        saveBooking({
            type: "Room",
            name: name,
            room: room,
            checkin: checkin,
            checkout: checkout,
            nights: nights,
            totalPrice: totalPrice
        });

        showMessage(
            "تم حفظ طلب حجز الغرفة بنجاح",
            "Room booking saved successfully"
        );

        this.reset();
    });
}


// =====================================
// CAR PRICES
// =====================================

const carPrices = {
    "Economy": 500,
    "Luxury": 1000,
    "Family": 750
};


// =====================================
// CAR BOOKING
// =====================================

const carForm = document.getElementById("carForm");

if (carForm) {

    carForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name =
            document.getElementById("carCustomerName").value;

        const pickup =
            document.getElementById("pickup").value;

        const destination =
            document.getElementById("destination").value;

        const tripDate =
            document.getElementById("carDateTime").value;

        const carType =
            document.getElementById("carType").value;

        const carPrice = carPrices[carType];

        if (!carPrice) {
            showMessage(
                "من فضلك اختاري نوع سيارة صحيح",
                "Please select a valid car type"
            );
            return;
        }

        saveBooking({
            type: "Car",
            name: name,
            pickup: pickup,
            destination: destination,
            tripDate: tripDate,
            carType: carType,
            carPrice: carPrice,
            totalPrice: carPrice
        });

        showMessage(
            "تم حفظ طلب السيارة بنجاح. سعر الرحلة: " +
            carPrice + " جنيه",
            "Car booking saved successfully. Trip price: " +
            carPrice + " EGP"
        );

        this.reset();
    });
}


// =====================================
// SUCCESS MESSAGES
// =====================================

function showMessage(ar, en) {

    const message = document.getElementById("message");

    if (message) {
        message.textContent =
            currentLang === "ar" ? ar : en;
    }
}


// =====================================
// C++ CONNECTION
// =====================================

let bookingModule = null;

let bookingReady = null;

if (typeof createBookingModule === "function") {

    bookingReady = createBookingModule()
        .then((Module) => {

            bookingModule = Module;

            console.log("STAY & DRIVE - C++ Connected Successfully!");

            return Module;
        })
        .catch((error) => {

            console.error("C++ connection error:", error);

            return null;
        });

} else {

    console.error("booking.js was not loaded correctly.");
}


// =====================================
// CALCULATE BOOKING WITH C++
// =====================================

async function calculateBooking(price, nights) {

    if (!bookingReady) {
        throw new Error("C++ module is not available");
    }

    const Module = await bookingReady;

    if (!Module) {
        throw new Error("C++ module failed to load");
    }

    return Module.ccall(
        "calculateTotal",
        "number",
        ["number", "number"],
        [Number(price), Number(nights)]
    );
}


// =====================================
// CHECK ROOM AVAILABILITY WITH C++
// =====================================

async function checkRoomAvailability(rooms) {

    if (!bookingReady) {
        return false;
    }

    const Module = await bookingReady;

    if (!Module) {
        return false;
    }

    return Module.ccall(
        "checkAvailability",
        "number",
        ["number"],
        [Number(rooms)]
    ) === 1;
}


// =====================================
// SHOW TOTAL PRICE
// =====================================

async function showBookingTotal() {

    const price = Number(
        document.getElementById("calcRoomType").value
    );

    const nights = Number(
        document.getElementById("calcNights").value
    );

    const result =
        document.getElementById("bookingResult");

    if (!Number.isInteger(nights) || nights <= 0) {

        result.textContent =
            "من فضلك أدخلي عدد ليالي صحيح";

        return;
    }

    result.textContent = "جاري حساب التكلفة...";

    try {

        const total = await calculateBooking(price, nights);

        result.textContent =
            "إجمالي تكلفة الإقامة: " + total + " EGP";

    } catch (error) {

        console.error(error);

        result.textContent =
            "تعذر الاتصال بنظام حساب C++";
    }
}