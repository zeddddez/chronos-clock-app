/**
 * CHRONOS - Liquid Glass Clock App
 * iOS 26 Inspired Glassmorphism Design
 * Complete Application Logic
 */

// ============================================
// Global State
// ============================================
const state = {
    is24Hour: false,
    showAnalog: true,
    alarms: [],
    cities: [],
    stopwatch: {
        running: false,
        startTime: 0,
        elapsedTime: 0,
        laps: []
    },
    timer: {
        running: false,
        paused: false,
        totalTime: 0,
        remainingTime: 0,
        intervalId: null
    }
};

// ============================================
// DOM Elements
// ============================================
const elements = {
    // Date & Time
    currentDate: document.getElementById('currentDate'),
    digitalHours: document.getElementById('digitalHours'),
    digitalMinutes: document.getElementById('digitalMinutes'),
    digitalSeconds: document.getElementById('digitalSeconds'),
    ampm: document.getElementById('ampm'),
    
    // Analog Clock
    hourHand: document.getElementById('hourHand'),
    minuteHand: document.getElementById('minuteHand'),
    secondHand: document.getElementById('secondHand'),
    
    // Controls
    toggleFormat: document.getElementById('toggleFormat'),
    toggleAnalog: document.getElementById('toggleAnalog'),
    
    // Tabs
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    
    // Alarms
    alarmsList: document.getElementById('alarmsList'),
    addAlarmBtn: document.getElementById('addAlarmBtn'),
    alarmModal: document.getElementById('alarmModal'),
    closeAlarmModal: document.getElementById('closeAlarmModal'),
    cancelAlarmBtn: document.getElementById('cancelAlarmBtn'),
    saveAlarmBtn: document.getElementById('saveAlarmBtn'),
    alarmHourPicker: document.getElementById('alarmHourPicker'),
    alarmMinutePicker: document.getElementById('alarmMinutePicker'),
    alarmSecondPicker: document.getElementById('alarmSecondPicker'),
    alarmLabel: document.getElementById('alarmLabel'),
    alarmRepeat: document.getElementById('alarmRepeat'),
    
    // World Clock
    citiesList: document.getElementById('citiesList'),
    addCityBtn: document.getElementById('addCityBtn'),
    cityModal: document.getElementById('cityModal'),
    closeCityModal: document.getElementById('closeCityModal'),
    citySearch: document.getElementById('citySearch'),
    citiesSearchResults: document.getElementById('citiesSearchResults'),
    localTimezone: document.getElementById('localTimezone'),
    localCityTime: document.getElementById('localCityTime'),
    localCityDate: document.getElementById('localCityDate'),
    
    // Stopwatch
    swTime: document.getElementById('swTime'),
    swMilliseconds: document.getElementById('swMilliseconds'),
    swLaps: document.getElementById('swLaps'),
    swStart: document.getElementById('swStart'),
    swReset: document.getElementById('swReset'),
    swLap: document.getElementById('swLap'),
    
    // Timer
    timerInputs: document.getElementById('timerInputs'),
    timerDisplay: document.getElementById('timerDisplay'),
    timerTime: document.getElementById('timerTime'),
    timerProgress: document.getElementById('timerProgress'),
    timerStart: document.getElementById('timerStart'),
    timerPause: document.getElementById('timerPause'),
    timerCancel: document.getElementById('timerCancel'),
    timerHours: document.getElementById('timerHours'),
    timerMinutes: document.getElementById('timerMinutes'),
    timerSeconds: document.getElementById('timerSeconds')
};

// ============================================
// Utility Functions
// ============================================
function padZero(num) {
    return num.toString().padStart(2, '0');
}

function formatTime(hours, minutes, seconds, is24Hour = false) {
    let displayHours = hours;
    let ampm = '';
    
    if (!is24Hour) {
        ampm = hours >= 12 ? 'PM' : 'AM';
        displayHours = hours % 12 || 12;
    }
    
    return {
        hours: padZero(displayHours),
        minutes: padZero(minutes),
        seconds: padZero(seconds),
        ampm: ampm
    };
}

function formatDate(date) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
}

function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.warn('LocalStorage not available');
    }
}

function loadFromLocalStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.warn('LocalStorage not available');
        return null;
    }
}

// ============================================
// Clock Functionality
// ============================================
function updateClock() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    
    // Update date
    elements.currentDate.textContent = formatDate(now);
    
    // Update digital clock
    const time = formatTime(hours, minutes, seconds, state.is24Hour);
    elements.digitalHours.textContent = time.hours;
    elements.digitalMinutes.textContent = time.minutes;
    elements.digitalSeconds.textContent = time.seconds;
    
    if (!state.is24Hour) {
        elements.ampm.textContent = time.ampm;
        elements.ampm.style.display = 'block';
    } else {
        elements.ampm.style.display = 'none';
    }
    
    // Update analog clock
    const secondDeg = seconds * 6;
    const minuteDeg = minutes * 6 + seconds * 0.1;
    const hourDeg = (hours % 12) * 30 + minutes * 0.5;
    
    elements.secondHand.style.transform = `rotate(${secondDeg}deg)`;
    elements.minuteHand.style.transform = `rotate(${minuteDeg}deg)`;
    elements.hourHand.style.transform = `rotate(${hourDeg}deg)`;
    
    // Check alarms
    checkAlarms(hours, minutes, seconds);
}

function toggleTimeFormat() {
    state.is24Hour = !state.is24Hour;
    saveToLocalStorage('chronos_is24hour', state.is24Hour);
    updateClock();
}

function toggleAnalogDigital() {
    state.showAnalog = !state.showAnalog;
    saveToLocalStorage('chronos_show_analog', state.showAnalog);
    
    const analogClock = document.querySelector('.analog-clock');
    const digitalClock = document.querySelector('.digital-clock');
    
    if (state.showAnalog) {
        analogClock.classList.remove('hidden');
        digitalClock.classList.remove('hidden');
    } else {
        analogClock.classList.add('hidden');
        digitalClock.classList.add('hidden');
    }
}

// ============================================
// Tab Navigation
// ============================================
function initTabs() {
    elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            
            // Update active button
            elements.tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update active panel
            elements.tabPanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.id === `${tabId}-panel`) {
                    panel.classList.add('active');
                }
            });
            
            // Pause timer when switching tabs
            if (state.timer.running && !state.timer.paused) {
                pauseTimer();
            }
        });
    });
}

// ============================================
// Alarm Functionality
// ============================================
function initAlarmPickers() {
    // Generate hours
    for (let i = 0; i < 24; i++) {
        const div = document.createElement('div');
        div.textContent = padZero(i);
        div.dataset.value = i;
        elements.alarmHourPicker.appendChild(div);
    }
    
    // Generate minutes and seconds
    [elements.alarmMinutePicker, elements.alarmSecondPicker].forEach(picker => {
        for (let i = 0; i < 60; i++) {
            const div = document.createElement('div');
            div.textContent = padZero(i);
            div.dataset.value = i;
            picker.appendChild(div);
        }
    });
}

function openAlarmModal() {
    elements.alarmModal.classList.add('active');
}

function closeAlarmModal() {
    elements.alarmModal.classList.remove('active');
    elements.alarmLabel.value = '';
    elements.alarmRepeat.checked = false;
}

function saveAlarm() {
    const selectedHour = elements.alarmHourPicker.querySelector(':hover')?.dataset.value || 8;
    const selectedMinute = elements.alarmMinutePicker.querySelector(':hover')?.dataset.value || 0;
    const selectedSecond = elements.alarmSecondPicker.querySelector(':hover')?.dataset.value || 0;
    
    const alarm = {
        id: Date.now(),
        hour: parseInt(selectedHour),
        minute: parseInt(selectedMinute),
        second: parseInt(selectedSecond),
        label: elements.alarmLabel.value.trim(),
        repeat: elements.alarmRepeat.checked,
        enabled: true,
        triggered: false
    };
    
    state.alarms.push(alarm);
    state.alarms.sort((a, b) => {
        if (a.hour !== b.hour) return a.hour - b.hour;
        if (a.minute !== b.minute) return a.minute - b.minute;
        return a.second - b.second;
    });
    
    saveToLocalStorage('chronos_alarms', state.alarms);
    renderAlarms();
    closeAlarmModal();
}

function deleteAlarm(id) {
    state.alarms = state.alarms.filter(alarm => alarm.id !== id);
    saveToLocalStorage('chronos_alarms', state.alarms);
    renderAlarms();
}

function toggleAlarm(id) {
    const alarm = state.alarms.find(a => a.id === id);
    if (alarm) {
        alarm.enabled = !alarm.enabled;
        saveToLocalStorage('chronos_alarms', state.alarms);
        renderAlarms();
    }
}

function renderAlarms() {
    if (state.alarms.length === 0) {
        elements.alarmsList.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">⏰</span>
                <p>No alarms set</p>
                <span class="empty-hint">Tap + to add an alarm</span>
            </div>
        `;
        return;
    }
    
    elements.alarmsList.innerHTML = state.alarms.map(alarm => {
        const time = formatTime(alarm.hour, alarm.minute, alarm.second, state.is24Hour);
        return `
            <div class="alarm-item" data-id="${alarm.id}">
                <div>
                    <div class="alarm-time">${time.hours}:${time.minutes}</div>
                    ${alarm.label ? `<div class="alarm-label">${alarm.label}</div>` : ''}
                </div>
                <div class="alarm-actions">
                    <label class="toggle-switch">
                        <input type="checkbox" ${alarm.enabled ? 'checked' : ''} onchange="toggleAlarm(${alarm.id})">
                        <span class="toggle-slider"></span>
                    </label>
                    <button class="delete-btn" onclick="deleteAlarm(${alarm.id})">×</button>
                </div>
            </div>
        `;
    }).join('');
}

function checkAlarms(hours, minutes, seconds) {
    state.alarms.forEach(alarm => {
        if (alarm.enabled && !alarm.triggered) {
            if (alarm.hour === hours && alarm.minute === minutes && alarm.second === seconds) {
                triggerAlarm(alarm);
            }
        }
    });
}

function triggerAlarm(alarm) {
    // Visual notification
    alert(`⏰ Alarm: ${alarm.label || 'Time\'s up!'}`);
    
    // Mark as triggered
    alarm.triggered = true;
    
    if (!alarm.repeat) {
        alarm.enabled = false;
    } else {
        alarm.triggered = false;
    }
    
    saveToLocalStorage('chronos_alarms', state.alarms);
    renderAlarms();
}

// ============================================
// World Clock Functionality
// ============================================
const predefinedCities = [
    { name: 'New York', timezone: 'America/New_York' },
    { name: 'London', timezone: 'Europe/London' },
    { name: 'Paris', timezone: 'Europe/Paris' },
    { name: 'Tokyo', timezone: 'Asia/Tokyo' },
    { name: 'Sydney', timezone: 'Australia/Sydney' },
    { name: 'Dubai', timezone: 'Asia/Dubai' },
    { name: 'Singapore', timezone: 'Asia/Singapore' },
    { name: 'Los Angeles', timezone: 'America/Los_Angeles' },
    { name: 'Hong Kong', timezone: 'Asia/Hong_Kong' },
    { name: 'Mumbai', timezone: 'Asia/Kolkata' }
];

function initWorldClock() {
    // Load saved cities
    const savedCities = loadFromLocalStorage('chronos_cities');
    if (savedCities) {
        state.cities = savedCities;
    }
    
    // Set local timezone
    const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    elements.localTimezone.textContent = localTimezone;
    
    renderCities();
}

function openCityModal() {
    elements.cityModal.classList.add('active');
    elements.citySearch.value = '';
    elements.citiesSearchResults.innerHTML = '';
}

function closeCityModalFunc() {
    elements.cityModal.classList.remove('active');
}

function searchCities(query) {
    if (!query) {
        elements.citiesSearchResults.innerHTML = '';
        return;
    }
    
    const filtered = predefinedCities.filter(city => 
        city.name.toLowerCase().includes(query.toLowerCase())
    );
    
    elements.citiesSearchResults.innerHTML = filtered.map(city => `
        <div class="search-result-item" data-timezone="${city.timezone}" data-name="${city.name}">
            <strong>${city.name}</strong>
            <div style="font-size: 0.8rem; color: var(--text-muted);">${city.timezone}</div>
        </div>
    `).join('');
    
    // Add click handlers
    elements.citiesSearchResults.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
            addCity({
                name: item.dataset.name,
                timezone: item.dataset.timezone
            });
            closeCityModalFunc();
        });
    });
}

function addCity(city) {
    if (!state.cities.find(c => c.timezone === city.timezone)) {
        state.cities.push(city);
        saveToLocalStorage('chronos_cities', state.cities);
        renderCities();
    }
}

function removeCity(timezone) {
    state.cities = state.cities.filter(c => c.timezone !== timezone);
    saveToLocalStorage('chronos_cities', state.cities);
    renderCities();
}

function renderCities() {
    let html = `
        <div class="city-card" data-city="local">
            <div class="city-info">
                <span class="city-name">Local Time</span>
                <span class="city-timezone" id="localTimezone">${elements.localTimezone.textContent}</span>
            </div>
            <div class="city-time" id="localCityTime">--:--</div>
            <div class="city-date" id="localCityDate">--</div>
        </div>
    `;
    
    state.cities.forEach(city => {
        html += `
            <div class="city-card" data-timezone="${city.timezone}">
                <div class="city-info">
                    <span class="city-name">${city.name}</span>
                    <span class="city-timezone">${city.timezone}</span>
                </div>
                <div class="city-time" data-timezone="${city.timezone}">--:--</div>
                <div class="city-date" data-date-timezone="${city.timezone}">--</div>
                <button class="delete-btn" onclick="removeCity('${city.timezone}')">×</button>
            </div>
        `;
    });
    
    elements.citiesList.innerHTML = html;
}

function updateWorldClock() {
    // Update local time
    const now = new Date();
    elements.localCityTime.textContent = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: !state.is24Hour 
    });
    elements.localCityDate.textContent = now.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
    });
    
    // Update city times
    state.cities.forEach(city => {
        try {
            const cityTime = new Date().toLocaleTimeString('en-US', {
                timeZone: city.timezone,
                hour: '2-digit',
                minute: '2-digit',
                hour12: !state.is24Hour
            });
            
            const cityDate = new Date().toLocaleDateString('en-US', {
                timeZone: city.timezone,
                month: 'short',
                day: 'numeric'
            });
            
            const timeEl = document.querySelector(`[data-timezone="${city.timezone}"]`);
            const dateEl = document.querySelector(`[data-date-timezone="${city.timezone}"]`);
            
            if (timeEl) timeEl.textContent = cityTime;
            if (dateEl) dateEl.textContent = cityDate;
        } catch (e) {
            console.warn(`Could not get time for ${city.timezone}`);
        }
    });
}

// ============================================
// Stopwatch Functionality
// ============================================
function startStopwatch() {
    if (state.stopwatch.running) return;
    
    state.stopwatch.running = true;
    state.stopwatch.startTime = Date.now() - state.stopwatch.elapsedTime;
    
    const interval = setInterval(() => {
        if (!state.stopwatch.running) {
            clearInterval(interval);
            return;
        }
        
        state.stopwatch.elapsedTime = Date.now() - state.stopwatch.startTime;
        updateStopwatchDisplay();
    }, 10);
    
    state.stopwatch.intervalId = interval;
    
    elements.swStart.innerHTML = '<span>⏸</span><span class="btn-label">Pause</span>';
    elements.swStart.classList.add('running');
}

function pauseStopwatch() {
    state.stopwatch.running = false;
    if (state.stopwatch.intervalId) {
        clearInterval(state.stopwatch.intervalId);
    }
    
    elements.swStart.innerHTML = '<span>▶</span><span class="btn-label">Resume</span>';
    elements.swStart.classList.remove('running');
}

function resetStopwatch() {
    state.stopwatch.running = false;
    state.stopwatch.elapsedTime = 0;
    state.stopwatch.laps = [];
    
    if (state.stopwatch.intervalId) {
        clearInterval(state.stopwatch.intervalId);
    }
    
    updateStopwatchDisplay();
    elements.swLaps.innerHTML = '';
    elements.swStart.innerHTML = '<span>▶</span><span class="btn-label">Start</span>';
    elements.swStart.classList.remove('running');
}

function lapStopwatch() {
    if (!state.stopwatch.running) return;
    
    const lapTime = state.stopwatch.elapsedTime;
    state.stopwatch.laps.unshift(lapTime);
    
    const lapCount = state.stopwatch.laps.length;
    const lapItem = document.createElement('div');
    lapItem.className = 'lap-item';
    lapItem.innerHTML = `
        <span>Lap ${lapCount}</span>
        <span>${formatStopwatchTime(lapTime)}</span>
    `;
    
    elements.swLaps.insertBefore(lapItem, elements.swLaps.firstChild);
}

function formatStopwatchTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);
    
    return `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}.${padZero(centiseconds)}`;
}

function updateStopwatchDisplay() {
    const totalSeconds = Math.floor(state.stopwatch.elapsedTime / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((state.stopwatch.elapsedTime % 1000) / 10);
    
    elements.swTime.textContent = `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
    elements.swMilliseconds.textContent = `.${padZero(centiseconds)}`;
}

function initStopwatch() {
    elements.swStart.addEventListener('click', () => {
        if (state.stopwatch.running) {
            pauseStopwatch();
        } else {
            startStopwatch();
        }
    });
    
    elements.swReset.addEventListener('click', resetStopwatch);
    elements.swLap.addEventListener('click', lapStopwatch);
}

// ============================================
// Timer Functionality
// ============================================
function startTimer() {
    const hours = parseInt(elements.timerHours.value) || 0;
    const minutes = parseInt(elements.timerMinutes.value) || 0;
    const seconds = parseInt(elements.timerSeconds.value) || 0;
    
    const totalTime = (hours * 3600 + minutes * 60 + seconds) * 1000;
    
    if (totalTime <= 0) return;
    
    state.timer.totalTime = totalTime;
    state.timer.remainingTime = totalTime;
    state.timer.running = true;
    state.timer.paused = false;
    
    elements.timerInputs.style.display = 'none';
    elements.timerDisplay.style.display = 'block';
    elements.timerStart.style.display = 'none';
    elements.timerPause.style.display = 'flex';
    elements.timerCancel.style.display = 'flex';
    
    updateTimerDisplay();
    
    const interval = setInterval(() => {
        if (!state.timer.running) {
            clearInterval(interval);
            return;
        }
        
        state.timer.remainingTime -= 100;
        
        if (state.timer.remainingTime <= 0) {
            state.timer.remainingTime = 0;
            timerComplete();
            return;
        }
        
        updateTimerDisplay();
    }, 100);
    
    state.timer.intervalId = interval;
}

function pauseTimer() {
    state.timer.paused = !state.timer.paused;
    state.timer.running = !state.timer.paused;
    
    if (state.timer.paused) {
        elements.timerPause.innerHTML = '<span>▶</span><span class="btn-label">Resume</span>';
    } else {
        elements.timerPause.innerHTML = '<span>⏸</span><span class="btn-label">Pause</span>';
    }
}

function cancelTimer() {
    state.timer.running = false;
    if (state.timer.intervalId) {
        clearInterval(state.timer.intervalId);
    }
    
    elements.timerInputs.style.display = 'flex';
    elements.timerDisplay.style.display = 'none';
    elements.timerStart.style.display = 'flex';
    elements.timerPause.style.display = 'none';
    elements.timerCancel.style.display = 'none';
    elements.timerPause.innerHTML = '<span>⏸</span><span class="btn-label">Pause</span>';
}

function timerComplete() {
    state.timer.running = false;
    if (state.timer.intervalId) {
        clearInterval(state.timer.intervalId);
    }
    
    alert('⏳ Timer Complete!');
    cancelTimer();
}

function updateTimerDisplay() {
    const totalSeconds = Math.floor(state.timer.remainingTime / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    elements.timerTime.textContent = `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
    
    // Update progress ring
    const circumference = 2 * Math.PI * 90;
    const progress = state.timer.remainingTime / state.timer.totalTime;
    const offset = circumference * (1 - progress);
    
    elements.timerProgress.style.strokeDashoffset = offset;
}

function initTimer() {
    elements.timerStart.addEventListener('click', startTimer);
    elements.timerPause.addEventListener('click', pauseTimer);
    elements.timerCancel.addEventListener('click', cancelTimer);
}

// ============================================
// Initialize Application
// ============================================
function init() {
    // Load saved preferences
    const saved24Hour = loadFromLocalStorage('chronos_is24hour');
    if (saved24Hour !== null) {
        state.is24Hour = saved24Hour;
    }
    
    const savedShowAnalog = loadFromLocalStorage('chronos_show_analog');
    if (savedShowAnalog !== null) {
        state.showAnalog = savedShowAnalog;
    }
    
    const savedAlarms = loadFromLocalStorage('chronos_alarms');
    if (savedAlarms) {
        state.alarms = savedAlarms;
    }
    
    // Initialize UI
    initTabs();
    initAlarmPickers();
    initWorldClock();
    initStopwatch();
    initTimer();
    
    // Event listeners
    elements.toggleFormat.addEventListener('click', toggleTimeFormat);
    elements.toggleAnalog.addEventListener('click', toggleAnalogDigital);
    
    // Alarm modal
    elements.addAlarmBtn.addEventListener('click', openAlarmModal);
    elements.closeAlarmModal.addEventListener('click', closeAlarmModal);
    elements.cancelAlarmBtn.addEventListener('click', closeAlarmModal);
    elements.saveAlarmBtn.addEventListener('click', saveAlarm);
    
    // City modal
    elements.addCityBtn.addEventListener('click', openCityModal);
    elements.closeCityModal.addEventListener('click', closeCityModalFunc);
    elements.citySearch.addEventListener('input', (e) => searchCities(e.target.value));
    
    // Close modals on backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });
    
    // Handle analog/digital visibility
    if (!state.showAnalog) {
        const analogClock = document.querySelector('.analog-clock');
        const digitalClock = document.querySelector('.digital-clock');
        analogClock.classList.add('hidden');
        digitalClock.classList.add('hidden');
    }
    
    // Render alarms
    renderAlarms();
    
    // Start clock updates
    updateClock();
    setInterval(updateClock, 1000);
    
    // Update world clock more frequently
    setInterval(updateWorldClock, 1000);
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Service Worker Registration for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment below when you have a service worker file
        // navigator.serviceWorker.register('/sw.js');
    });
}
