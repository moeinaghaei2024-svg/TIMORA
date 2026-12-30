
const clockGrid = document.getElementById("clockGrid");
const citySearch = document.getElementById("citySearch");
const cityCount = document.getElementById("cityCount");
const noResults = document.getElementById("noResults");

const darkModeBtn = document.getElementById("darkModeBtn");
const lightModeBtn = document.getElementById("lightModeBtn");
const clearSearch = document.getElementById("clearSearch");
const digitalBtn = document.getElementById("digitalBtn");
const analogBtn = document.getElementById("analogBtn");
const cityData = typeof cities !== "undefined" ? cities : [];

const localTimezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone;

const localCityElement = document.getElementById("localCity");
const localClockElement = document.getElementById("localClock");
const localOffsetElement = document.getElementById("localOffset");

function getLocalCity() {
    const parts = localTimezone.split("/");
    const city = parts[parts.length - 1].replace(/_/g, " ");

    return city;
}

function getLocalOffset() {
    const offset = -new Date().getTimezoneOffset();
    const sign = offset >= 0 ? "+" : "-";

    const hours = String(
        Math.floor(Math.abs(offset) / 60)
    ).padStart(2, "0");

    const minutes = String(
        Math.abs(offset) % 60
    ).padStart(2, "0");

    return `UTC${sign}${hours}:${minutes}`;
}

const timeFormatters = {};

function getTime(timezone) {
    if (!timeFormatters[timezone]) {
        timeFormatters[timezone] =
            new Intl.DateTimeFormat("en-GB", {
                timeZone: timezone,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hourCycle: "h23"
            });
    }

    return timeFormatters[timezone].format(new Date());
}

function getDate(timezone) {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(new Date());
}

function updateLocalTime() {
    localCityElement.textContent = getLocalCity();

    localClockElement.textContent =
        new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        }).format(new Date());

    localOffsetElement.textContent = getLocalOffset();
}

function getOffset(timezone) {
    const now = new Date();

    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).formatToParts(now);

    const values = {};

    parts.forEach(part => {
        values[part.type] = part.value;
    });

    const localAsUTC = Date.UTC(
        Number(values.year),
        Number(values.month) - 1,
        Number(values.day),
        Number(values.hour),
        Number(values.minute),
        Number(values.second)
    );

    return Math.round((localAsUTC - now.getTime()) / 60000);
}

function getDifference(timezone) {
    const difference =
        getOffset(timezone) - getOffset(localTimezone);

    if (difference === 0) return "Same as local time";

    const sign = difference > 0 ? "+" : "-";
    const hours = Math.floor(Math.abs(difference) / 60);
    const minutes = Math.abs(difference) % 60;

    return `${sign}${hours}h ${minutes}m vs local`;
}

function getClockAngles(timezone) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).formatToParts(new Date());

    const getPart = type =>
        Number(parts.find(p => p.type === type).value);

    const hour = getPart("hour");
    const minute = getPart("minute");
    const second = getPart("second");

    return {
        hour: (hour % 12) * 30 + minute * 0.5,
        minute: minute * 6 + second * 0.1,
        second: second * 6
    };
}


function getDayStatus(timezone) {
    const hour = Number(
        new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone,
            hour: "2-digit",
            hourCycle: "h23"
        }).format(new Date())
    );

    return hour >= 6 && hour < 18 ? "day" : "night";
}

function createCard(item, index) {
    const card = document.createElement("article");
    card.className = "clock-card";
    card.dataset.timezone = item.timezone;

    card.innerHTML = `
        <div class="card-top">
            <span class="country">${item.country}</span>
            <span class="day-status ${getDayStatus(item.timezone)}"></span>
<span class="card-number">${String(index + 1).padStart(2, "0")}</span>
        </div>

        <h3 class="city">${item.city}</h3>

        <div class="clock-display">${getTime(item.timezone)}</div>

        <div class="clock-face" style="display:none">
            ${Array.from({length: 12}, (_, i) => {
                const angle = i * 30 * Math.PI / 180;
                const x = 50 + 39 * Math.sin(angle);
                const y = 50 - 39 * Math.cos(angle);

                return `<span class="clock-number"
                    style="left:${x}%;top:${y}%">${i === 0 ? 12 : i}</span>`;
            }).join("")}

            <div class="clock-hand hour-hand"></div>
            <div class="clock-hand minute-hand"></div>
            <div class="clock-hand second-hand"></div>
            <div class="clock-center"></div>
        </div>

        <div class="card-bottom">
            <span class="date">${getDate(item.timezone)}</span>
            <span class="difference">${getDifference(item.timezone)}</span>
        </div>
    `;

    return card;
}



function renderClocks(list = cityData) {
    clockGrid.innerHTML = "";

    list.forEach((item, index) => {
        clockGrid.appendChild(createCard(item, index));
    });

    cityCount.textContent =
        `${list.length} OF ${cityData.length} CITIES`;

    noResults.style.display = list.length ? "none" : "block";

    if (list.length === 0) {
        noResults.innerHTML = `
            <div class="empty-search">
                <span class="empty-icon">⌕</span>
                <h3>No cities found</h3>
                <p>Try searching with another city or country name.</p>
            </div>
        `;
    } else {
        noResults.innerHTML = "";
    }

    setClockStyle(clockStyle);
}



function updateClocks() {
    document.querySelectorAll(".clock-card").forEach(card => {
        const timezone = card.dataset.timezone;
const status = card.querySelector(".day-status");

status.className = `day-status ${getDayStatus(timezone)}`;
        card.querySelector(".clock-display").textContent =
            getTime(timezone);

        card.querySelector(".date").textContent =
            getDate(timezone);

        card.querySelector(".difference").textContent =
            getDifference(timezone);

        const angles = getClockAngles(timezone);

        card.querySelector(".hour-hand").style.transform =
            `translateX(-50%) rotate(${angles.hour}deg)`;

        card.querySelector(".minute-hand").style.transform =
            `translateX(-50%) rotate(${angles.minute}deg)`;

        card.querySelector(".second-hand").style.transform =
            `translateX(-50%) rotate(${angles.second}deg)`;
    });
}


citySearch.addEventListener("input", () => {
    const query = citySearch.value.trim().toLowerCase();

    const filtered = cityData.filter(item =>
        item.city.toLowerCase().includes(query) ||
        item.country.toLowerCase().includes(query)
    );

    renderClocks(filtered);
});

clearSearch.addEventListener("click", () => {
    citySearch.value = "";
    renderClocks();
});


function setTheme(theme) {
    document.body.classList.toggle(
        "light-theme",
        theme === "light"
    );

    document.body.classList.toggle(
        "dark-theme",
        theme === "dark"
    );

    darkModeBtn.classList.toggle("active", theme === "dark");
    lightModeBtn.classList.toggle("active", theme === "light");

    localStorage.setItem("timora-theme", theme);
}


darkModeBtn.addEventListener("click", () => {
    setTheme("dark");
});

lightModeBtn.addEventListener("click", () => {
    setTheme("light");
});

let clockStyle = "digital";


function setClockStyle(style) {
    clockStyle = style;

    document.querySelectorAll(".clock-card").forEach(card => {
        const digital = card.querySelector(".clock-display");
        const analog = card.querySelector(".clock-face");

        digital.style.display =
            style === "digital" ? "block" : "none";

        analog.style.display =
            style === "analog" ? "block" : "none";
    });

    digitalBtn.classList.toggle("active", style === "digital");
    analogBtn.classList.toggle("active", style === "analog");

    localStorage.setItem("timora-clock-style", style);

    updateClocks();
}


digitalBtn.addEventListener("click", () => {
    setClockStyle("digital");
});

analogBtn.addEventListener("click", () => {
    setClockStyle("analog");
});


const savedTheme =
    localStorage.getItem("timora-theme") || "dark";

const savedClockStyle =
    localStorage.getItem("timora-clock-style") || "digital";

renderClocks();
setTheme(savedTheme);
setClockStyle(savedClockStyle);

setInterval(updateClocks, 1000);
updateLocalTime();
setInterval(updateLocalTime, 1000);