// бургер меню
const burger = document.querySelector('.burger');
const menu = document.querySelector('.menu');
const menuLinks = document.querySelectorAll('.menu-list a');

burger.addEventListener('click', function () {
    burger.classList.toggle('active');
    menu.classList.toggle('open');
});

menuLinks.forEach(function (link) {
    link.addEventListener('click', function () {
        burger.classList.remove('active');
        menu.classList.remove('open');
    });
});

// калькулятор
const calcForm = document.getElementById('calcForm');
const checkboxes = document.querySelectorAll('input[name="service"]');
const designCount = document.getElementById('designCount');
const designValue = document.getElementById('designValue');
const totalPrice = document.getElementById('totalPrice');
const designPrice = 30;

function countPrice() {
    let sum = 0;

    checkboxes.forEach(function (item) {
        if (item.checked) {
            sum += Number(item.dataset.price);
        }
    });

    sum += Number(designCount.value) * designPrice;

    const length = document.querySelector('input[name="length"]:checked');
    sum = Math.round(sum * Number(length.value));

    designValue.textContent = designCount.value;
    totalPrice.textContent = sum;
}

calcForm.addEventListener('input', countPrice);
countPrice();

// перенести вибрані послуги у форму запису
document.getElementById('calcToForm').addEventListener('click', function () {
    let chosen = [];
    checkboxes.forEach(function (item) {
        if (item.checked) {
            chosen.push(item.value);
        }
    });

    if (chosen.length === 0) {
        alert('Спочатку оберіть хоча б одну послугу');
        return;
    }

    let text = 'Послуги з калькулятора: ' + chosen.join(', ');
    if (designCount.value > 0) {
        text += ', дизайн на ' + designCount.value + ' нігтях';
    }
    text += '. Орієнтовна ціна: ' + totalPrice.textContent + ' грн';

    document.getElementById('comment').value = text;
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
});

// галерея і модальне вікно
const galleryImages = document.querySelectorAll('.gallery-grid img');
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modalImg');
let currentImage = 0;

function openModal(index) {
    currentImage = index;
    modalImg.src = galleryImages[index].src;
    modalImg.alt = galleryImages[index].alt;
    modal.classList.add('open');
}

function closeModal() {
    modal.classList.remove('open');
}

function showNext(step) {
    currentImage = currentImage + step;
    if (currentImage < 0) {
        currentImage = galleryImages.length - 1;
    }
    if (currentImage >= galleryImages.length) {
        currentImage = 0;
    }
    openModal(currentImage);
}

galleryImages.forEach(function (img, index) {
    img.addEventListener('click', function () {
        openModal(index);
    });
});

document.querySelector('.modal-close').addEventListener('click', closeModal);
document.querySelector('.modal-prev').addEventListener('click', function () {
    showNext(-1);
});
document.querySelector('.modal-next').addEventListener('click', function () {
    showNext(1);
});

modal.addEventListener('click', function (e) {
    if (e.target === modal) {
        closeModal();
    }
});

document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('open')) {
        return;
    }
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight') showNext(1);
    if (e.key === 'ArrowLeft') showNext(-1);
});

// форма запису
const bookingForm = document.getElementById('bookingForm');
const dateInput = document.getElementById('date');

// мінімальна дата - сьогодні
function formatDate(d) {
    let month = d.getMonth() + 1;
    let day = d.getDate();
    if (month < 10) month = '0' + month;
    if (day < 10) day = '0' + day;
    return d.getFullYear() + '-' + month + '-' + day;
}

const today = new Date();
dateInput.min = formatDate(today);

function showError(id, text) {
    document.getElementById(id + 'Error').textContent = text;
    if (text) {
        document.getElementById(id).classList.add('invalid');
    } else {
        document.getElementById(id).classList.remove('invalid');
    }
}

bookingForm.addEventListener('submit', function (e) {
    e.preventDefault();
    let ok = true;

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.replace(/[\s()-]/g, '');
    const service = document.getElementById('service').value;
    const date = dateInput.value;

    if (name.length < 2) {
        showError('name', "Введіть ім'я (мінімум 2 літери)");
        ok = false;
    } else {
        showError('name', '');
    }

    if (!/^\+?380\d{9}$/.test(phone)) {
        showError('phone', 'Телефон у форматі +380XXXXXXXXX');
        ok = false;
    } else {
        showError('phone', '');
    }

    if (service === '') {
        showError('service', 'Оберіть послугу');
        ok = false;
    } else {
        showError('service', '');
    }

    if (date === '') {
        showError('date', 'Оберіть дату візиту');
        ok = false;
    } else if (date < formatDate(today)) {
        showError('date', 'Дата не може бути в минулому');
        ok = false;
    } else if (new Date(date + 'T12:00').getDay() === 0) {
        showError('date', 'У неділю студія не працює');
        ok = false;
    } else {
        showError('date', '');
    }

    const message = document.getElementById('formMessage');
    if (ok) {
        const time = document.getElementById('time').value;
        message.textContent = 'Дякуємо, ' + name + '! Ви записані на ' + date.split('-').reverse().join('.') + ' о ' + time + '. Ми зателефонуємо для підтвердження.';
        bookingForm.reset();
        countPrice();
    } else {
        message.textContent = '';
    }
});

// погода з Open-Meteo API
const weatherText = document.getElementById('weatherText');

const weatherCodes = {
    0: 'ясно',
    1: 'переважно ясно',
    2: 'мінлива хмарність',
    3: 'хмарно',
    45: 'туман',
    48: 'туман з інеєм',
    51: 'мряка',
    53: 'мряка',
    55: 'сильна мряка',
    61: 'невеликий дощ',
    63: 'дощ',
    65: 'сильний дощ',
    71: 'невеликий сніг',
    73: 'сніг',
    75: 'сильний сніг',
    77: 'снігова крупа',
    80: 'злива',
    81: 'злива',
    82: 'сильна злива',
    85: 'снігопад',
    86: 'сильний снігопад',
    95: 'гроза',
    96: 'гроза з градом',
    99: 'гроза з градом'
};

function loadWeather(date) {
    weatherText.textContent = 'Завантаження прогнозу...';

    const url = 'https://api.open-meteo.com/v1/forecast?latitude=49.99&longitude=36.23' +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
        '&timezone=Europe%2FKyiv&start_date=' + date + '&end_date=' + date;

    fetch(url)
        .then(function (response) {
            if (!response.ok) {
                throw new Error('Помилка ' + response.status);
            }
            return response.json();
        })
        .then(function (data) {
            const day = data.daily;
            const desc = weatherCodes[day.weather_code[0]] || 'без опадів';
            const max = Math.round(day.temperature_2m_max[0]);
            const min = Math.round(day.temperature_2m_min[0]);

            weatherText.innerHTML = '<span class="weather-temp">' + max + '&deg;C</span>' +
                'Вночі ' + min + '&deg;C, ' + desc + '.<br>' +
                'Ймовірність опадів: ' + day.precipitation_probability_max[0] + '%';
        })
        .catch(function () {
            weatherText.textContent = 'Прогноз доступний лише на найближчі 16 днів або сервіс тимчасово недоступний.';
        });
}

dateInput.addEventListener('change', function () {
    if (dateInput.value) {
        loadWeather(dateInput.value);
    }
});

// кнопка нагору
const toTop = document.getElementById('toTop');

window.addEventListener('scroll', function () {
    if (window.scrollY > 600) {
        toTop.classList.add('show');
    } else {
        toTop.classList.remove('show');
    }
});

toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});
