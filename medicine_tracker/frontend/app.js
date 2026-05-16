const API_BASE = (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') && window.location.port === '3000' ? 'http://127.0.0.1:5000/api' : '/api';

// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('ServiceWorker registered'))
            .catch(err => console.log('ServiceWorker registration failed: ', err));
    });
}

let currentUser = null;
let currentPatientId = null;

document.addEventListener('DOMContentLoaded', () => {
    // Check if logged in
    const savedUser = localStorage.getItem('medai_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        initApp();
    } else {
        document.getElementById('auth-screen').style.display = 'flex';
    }

    // Auth events
    document.getElementById('auth-toggle').addEventListener('click', () => {
        const title = document.getElementById('auth-title');
        const phone = document.getElementById('auth-phone-group');
        const role = document.getElementById('auth-role-group');
        const btn = document.getElementById('auth-submit-btn');
        const toggle = document.getElementById('auth-toggle');

        if (title.textContent === 'Welcome Back') {
            title.textContent = 'Create Account';
            phone.style.display = 'flex';
            role.style.display = 'flex';
            btn.textContent = 'Sign Up';
            toggle.textContent = 'Already have an account? Login';
        } else {
            title.textContent = 'Welcome Back';
            phone.style.display = 'none';
            role.style.display = 'none';
            btn.textContent = 'Login';
            toggle.textContent = "Don't have an account? Sign up";
        }
    });

    document.getElementById('auth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('auth-username').value;
        const password = document.getElementById('auth-password').value;
        const isRegister = document.getElementById('auth-title').textContent === 'Create Account';

        if (isRegister) {
            const phone = document.getElementById('auth-phone').value;
            const role = document.getElementById('auth-role').value;
            try {
                const res = await fetch(`${API_BASE}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password, phone_number: phone, role })
                });
                const data = await res.json();
                if (res.ok) {
                    showToast("Account created! Please login.");
                    document.getElementById('auth-toggle').click(); // Switch back to login
                } else showToast(data.error, true);
            } catch (err) { showToast("Server error", true); }
        } else {
            try {
                const res = await fetch(`${API_BASE}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await res.json();
                if (res.ok) {
                    currentUser = data.user;
                    localStorage.setItem('medai_user', JSON.stringify(currentUser));
                    initApp();
                } else showToast(data.error || "Invalid login", true);
            } catch (err) { showToast("Server error", true); }
        }
    });

    document.getElementById('add-med-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('med-name').value;
        const dosage = document.getElementById('med-dosage').value;
        const time = document.getElementById('med-time').value;
        const duration = document.getElementById('med-duration').value;
        const quantity = document.getElementById('med-quantity').value;

        try {
            const bodyData = { 
                name, 
                dosage, 
                time, 
                duration_days: duration,
                initial_quantity: quantity 
            };
            if (currentUser.role === 'doctor' && currentPatientId) {
                bodyData.patient_id = currentPatientId;
            }

            const res = await fetch(`${API_BASE}/medicines`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-User-Id': currentUser.id
                },
                body: JSON.stringify(bodyData)
            });

            if (res.ok) {
                showToast(`Added ${name} successfully!`);
                e.target.reset();
                fetchMedicines();
            } else showToast("Failed to add medicine", true);
        } catch (err) { showToast("Server error", true); }
    });

    document.getElementById('check-btn').addEventListener('click', () => {
        // Toggle view to AI Scan where Symptom Checker is
        document.querySelector('[data-target="view-scan"]').click();
        showToast("Opening AI Symptom Checker...");
        // Scroll to symptom checker section
        setTimeout(() => {
            document.getElementById('symptom-input').focus();
        }, 500);
    });

    // Chatbot Events
    const chatToggle = document.getElementById('chat-toggle-btn');
    const chatWidget = document.getElementById('chat-widget');
    const chatClose = document.getElementById('chat-close');
    const chatInput = document.getElementById('chat-input');
    const chatSend = document.getElementById('chat-send');

    chatToggle.addEventListener('click', () => {
        chatWidget.style.display = chatWidget.style.display === 'flex' ? 'none' : 'flex';
    });

    chatClose.addEventListener('click', () => {
        chatWidget.style.display = 'none';
    });

    chatSend.addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });

    // PDF Export
    document.getElementById('btn-export-pdf').addEventListener('click', exportPDFReport);
});

function initApp() {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('app-layout').style.display = 'flex';

    document.getElementById('profile-name').textContent = currentUser.username;

    // Set dynamic greeting
    updateHeroSection();

    // Role-specific UI setup
    if (currentUser.role === 'doctor') {
        document.getElementById('profile-role').textContent = 'Medical Professor';
        document.getElementById('nav-doctor').style.display = 'flex';
        document.getElementById('add-med-card').querySelector('h2').textContent = "Add Medicine to Patient Profile";
        document.getElementById('schedule-title').textContent = "Patient's Schedule";
        document.getElementById('nav-doctor').click(); // Start on doctor view
        fetchPatients();
    } else {
        document.getElementById('profile-role').textContent = 'Patient Plan';
        document.getElementById('nav-doctor').style.display = 'none';
        document.getElementById('add-med-card').querySelector('h2').textContent = "Add New Medicine";
        document.getElementById('schedule-title').textContent = "Daily Schedule";
        document.getElementById('nav-dashboard').click();
        fetchMedicines();
        fetchPatientRequests();
    }
}

function updateHeroSection() {
    const greetingEl = document.getElementById('hero-greeting');
    const statusEl = document.getElementById('hero-status');
    const hour = new Date().getHours();
    let greeting = "Good Evening";

    if (hour < 12) greeting = "Good Morning";
    else if (hour < 18) greeting = "Good Afternoon";

    greetingEl.textContent = `${greeting}, ${currentUser.username}!`;
}

function logout() {
    localStorage.removeItem('medai_user');
    currentUser = null;
    currentPatientId = null;
    location.reload();
}

async function fetchPatients() {
    try {
        const res = await fetch(`${API_BASE}/patients`, {
            headers: { 'X-User-Id': currentUser.id }
        });
        const patients = await res.json();
        const list = document.getElementById('patients-list');
        list.innerHTML = '';

        if (patients.length === 0) list.innerHTML = '<p class="placeholder-text">No patients registered.</p>';

        patients.forEach(p => {
            const li = document.createElement('li');
            li.className = 'med-item';
            const isApproved = p.status === 'approved';
            
            li.style.opacity = isApproved ? '1' : '0.7';
            li.style.cursor = isApproved ? 'pointer' : 'default';
            
            li.innerHTML = `
                <div class="med-info" style="flex:1">
                    <h3 style="display:flex; align-items:center; gap:8px;">
                        ${p.username} 
                        ${isApproved ? '<span class="badge" style="background:var(--success); font-size:10px;">Linked</span>' : '<span class="badge" style="background:var(--warning); font-size:10px;">Pending Approval</span>'}
                    </h3>
                    <p>Phone: ${p.phone || 'N/A'} • ${p.medicines.length} Active Meds</p>
                </div>
                ${isApproved ? '<button class="btn btn-secondary" style="font-size:12px; padding:6px 10px;">Manage Profile</button>' : '<p style="font-size:12px; font-style:italic; color:var(--warning)">Waiting for patient...</p>'}
            `;
            
            if (isApproved) {
                li.addEventListener('click', () => {
                    currentPatientId = p.id;
                    document.getElementById('reports-patient-title').textContent = `📊 Health Report for ${p.username}`;
                    showToast(`Managing ${p.username}`);
                    document.getElementById('nav-dashboard').click();
                });
            }
            list.appendChild(li);
        });
    } catch (err) {
        console.error(err);
    }
}

async function fetchMedicines() {
    try {
        let url = `${API_BASE}/medicines`;
        if (currentUser.role === 'doctor' && currentPatientId) {
            url += `?patient_id=${currentPatientId}`;
        }

        const res = await fetch(url, { headers: { 'X-User-Id': currentUser.id } });
        if (!res.ok) return;

        const allMeds = await res.json();
        
        const meds = allMeds.filter(m => m.status === 'approved');
        const pendingMeds = allMeds.filter(m => m.status === 'pending');

        const list = document.getElementById('med-list');
        list.innerHTML = '';
        
        const pendingCard = document.getElementById('pending-prescriptions-card');
        const pendingList = document.getElementById('pending-med-list');
        if (pendingList) pendingList.innerHTML = '';
        
        // Handle pending meds
        if (currentUser.role !== 'doctor' && pendingMeds.length > 0 && pendingCard) {
            pendingCard.style.display = 'flex';
            pendingCard.style.flexDirection = 'column';
            pendingMeds.forEach(m => {
                const li = document.createElement('li');
                li.className = 'med-item';
                li.innerHTML = `
                    <div style="flex:1">
                        <h3>Prescription: ${m.name}</h3>
                        <p>${m.dosage} • ${m.time} • ${m.duration_days} days</p>
                    </div>
                    <div style="display:flex; gap:10px;">
                        <button class="btn btn-primary" onclick="respondMedicineStatus(${m.id}, 'approved')" style="padding:8px 12px; font-size:12px;">Accept</button>
                        <button class="btn btn-secondary" onclick="respondMedicineStatus(${m.id}, 'rejected')" style="padding:8px 12px; font-size:12px; border:1px solid var(--danger); color:var(--danger)">Reject</button>
                    </div>
                `;
                pendingList.appendChild(li);
            });
        } else if (pendingCard) {
            pendingCard.style.display = 'none';
        }

        if (meds.length === 0) {
            list.innerHTML = '<p class="placeholder-text">No active medicines added for this account.</p>';
            // Reset schedule view list as well
            const fullScheduleList = document.getElementById('full-med-list');
            if (fullScheduleList) fullScheduleList.innerHTML = '<p class="placeholder-text">No active medicines added for this account.</p>';
            resetInteractionBanner();
            if (document.getElementById('hero-status')) {
                document.getElementById('hero-status').textContent = `You have 0 active medications tracked in your regimen.`;
            }
            return;
        }

        const fullScheduleList = document.getElementById('full-med-list');
        if (fullScheduleList) fullScheduleList.innerHTML = '';

        meds.forEach(m => {
            const isLow = m.remaining_quantity <= 3;
            const medHTML = `
                <div class="med-info" style="width: 100%;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h3>${m.name}</h3>
                            <p>${m.dosage} • <span style="color:var(--accent); font-weight:600;">${m.remaining_days} days left</span></p>
                            <div style="margin-top:5px; font-size:12px; color: ${isLow ? 'var(--danger)' : 'var(--text-muted)'}">
                                <ion-icon name="cube-outline"></ion-icon> 
                                Stock: <strong>${m.remaining_quantity} pills</strong> ${isLow ? '(Low Stock!)' : ''}
                            </div>
                        </div>
                        <div style="display: flex; align-items: center; gap: 16px;">
                            <div class="med-time">
                                <ion-icon name="time-outline"></ion-icon>
                                ${m.time}
                            </div>
                            <button class="btn btn-primary" onclick="logDose(${m.id})" style="padding: 5px 10px; font-size: 11px;">Log Dose</button>
                            <button class="delete-btn" onclick="deleteMedicine(${m.id}, '${m.name}')" title="Delete">
                                <ion-icon name="trash-outline"></ion-icon>
                            </button>
                        </div>
                    </div>
                    <div class="side-effects mt-10 effects-container-${m.id}" style="font-size: 13px; color: var(--text-muted); background: rgba(0,0,0,0.15); padding: 8px; border-radius: 6px;">
                        Loading side effects...
                    </div>
                </div>
            `;

            // Dashboard list
            const li1 = document.createElement('li');
            li1.className = 'med-item';
            li1.innerHTML = medHTML;
            list.appendChild(li1);

            // Full schedule list
            if (fullScheduleList) {
                const li2 = document.createElement('li');
                li2.className = 'med-item';
                li2.innerHTML = medHTML;
                fullScheduleList.appendChild(li2);
            }
            
            // Asynchronously fetch side effects for all containers with this ID class
            fetchSideEffects(m.id, m.name);
        });

        // Whenever medicines update, we automatically run a check if there's >1
        if (meds.length >= 2) {
            checkInteractions();
        } else {
            resetInteractionBanner();
        }

        // Update hero status
        const statusEl = document.getElementById('hero-status');
        if (statusEl) {
            statusEl.textContent = `You have ${meds.length} active medications tracked in your regimen.`;
        }
    } catch (err) {
        console.error("Error fetching medicines", err);
    }
}

async function logDose(id) {
    try {
        const res = await fetch(`${API_BASE}/medicines/log_dose`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
            body: JSON.stringify({ medicine_id: id })
        });
        const data = await res.json();
        if (res.ok) {
            showToast("Dose logged! Pill count updated.");
            fetchMedicines(); // Refresh UI
        } else {
            showToast(data.error || "Failed to log dose", true);
        }
    } catch (err) {
        showToast("Server error logging dose", true);
    }
}

async function respondMedicineStatus(id, status) {
    try {
        const res = await fetch(`${API_BASE}/medicines/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
            body: JSON.stringify({ status })
        });
        if (res.ok) {
            showToast(`Prescription ${status}`);
            fetchMedicines(); // Refresh lists
        } else {
            showToast("Failed to respond to prescription", true);
        }
    } catch (err) {
        showToast("Error updating status", true);
    }
}

async function deleteMedicine(id, name) {
    try {
        const res = await fetch(`${API_BASE}/medicines/${id}`, {
            method: 'DELETE',
            headers: { 'X-User-Id': currentUser.id }
        });
        if (res.ok) {
            showToast(`Deleted ${name}`);
            fetchMedicines();
        }
    } catch (err) {
        console.error(err);
    }
}

async function requestPatient() {
    const input = document.getElementById('request-patient-username');
    const username = input.value.trim();
    if (!username) return;

    try {
        const res = await fetch(`${API_BASE}/doctors/request_patient`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
            body: JSON.stringify({ username })
        });
        const data = await res.json();
        if (res.ok) {
            showToast("Request sent to patient!");
            input.value = '';
        } else showToast(data.error, true);
    } catch (err) {
        showToast("Server error", true);
    }
}

async function fetchPatientRequests() {
    try {
        const res = await fetch(`${API_BASE}/patients/requests`, {
            headers: { 'X-User-Id': currentUser.id }
        });
        if (!res.ok) return;

        const requests = await res.json();
        const card = document.getElementById('patient-requests-card');
        const list = document.getElementById('pending-requests-list');
        list.innerHTML = '';

        if (requests.length === 0) {
            card.style.display = 'none';
        } else {
            card.style.display = 'flex';
            card.style.flexDirection = 'column';
            requests.forEach(req => {
                const li = document.createElement('li');
                li.className = 'med-item';
                li.innerHTML = `
                    <div style="flex:1">
                        <h3>Dr. ${req.doctor_username}</h3>
                        <p>Requests access to manage your medicines</p>
                    </div>
                    <div style="display:flex; gap:10px;">
                        <button class="btn btn-primary" onclick="respondRequest(${req.link_id}, 'approved')" style="padding:8px 12px; font-size:12px;">Approve</button>
                        <button class="btn btn-secondary" onclick="respondRequest(${req.link_id}, 'rejected')" style="padding:8px 12px; font-size:12px; border:1px solid var(--danger); color:var(--danger)">Reject</button>
                    </div>
                `;
                list.appendChild(li);
            });
        }
    } catch(err) {
        console.error("Error fetching requests");
    }
}

async function respondRequest(linkId, status) {
    try {
        const res = await fetch(`${API_BASE}/patients/respond_request`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
            body: JSON.stringify({ link_id: linkId, status })
        });
        if (res.ok) {
            showToast(`Request ${status}`);
            fetchPatientRequests();
        }
    } catch (err) {
        showToast("Error updating request", true);
    }
}

async function fetchSideEffects(targetId, medicineName) {
    try {
        const lang = document.getElementById('lang-select') ? document.getElementById('lang-select').value : 'en-US';
        const res = await fetch(`${API_BASE}/side_effects?medicine=${encodeURIComponent(medicineName)}&lang=${encodeURIComponent(lang)}`);
        const data = await res.json();
        
        // Update all containers for this medicine (could be in dashboard and full schedule)
        const containers = document.querySelectorAll(`.effects-container-${targetId}`);
        containers.forEach(div => {
            div.innerHTML = `<span style="color:var(--warning); font-weight:600;">Side Effects:</span> ${data.side_effects}`;
        });
    } catch(err) {
        console.error("Error fetching side effects", err);
        const containers = document.querySelectorAll(`.effects-container-${targetId}`);
        containers.forEach(div => {
            div.textContent = "Could not load side effects.";
        });
    }
}

async function checkInteractions() {
    const banner = document.getElementById('interaction-banner');
    const details = document.getElementById('interaction-details');
    const icon = banner.querySelector('ion-icon');
    const h3 = banner.querySelector('h3');
    const p = banner.querySelector('p');

    // First fetch current medicines
    let url = `${API_BASE}/medicines`;
    if (currentUser.role === 'doctor' && currentPatientId) url += `?patient_id=${currentPatientId}`;

    const res = await fetch(url, { headers: { 'X-User-Id': currentUser.id } });
    const meds = await res.json();

    if (meds.length < 2) {
        showToast("Add at least 2 medicines to check interactions.");
        return;
    }

    // Extract names for the api
    const medNames = meds.map(m => m.name);

    try {
        const checkRes = await fetch(`${API_BASE}/check_interaction`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ medicines: medNames })
        });

        const data = await checkRes.json();

        // Update UI based on interaction level
        banner.className = 'status-banner'; // reset
        if (data.level === 'Severe') {
            banner.classList.add('severe');
            icon.name = 'warning';
            h3.textContent = 'Severe Warning';
        } else if (data.level === 'Moderate') {
            banner.classList.add('moderate');
            icon.name = 'alert-circle';
            h3.textContent = 'Moderate Interaction';
        } else {
            banner.classList.add('safe');
            icon.name = 'shield-checkmark';
            h3.textContent = 'Safe';
            data.advice = 'No adverse interactions detected for the current schedule.';
        }

        p.textContent = data.advice;

    } catch (err) {
        console.error(err);
        showToast("Error checking interaction. Ensure backend is running.", true);
    }
}

function resetInteractionBanner() {
    const banner = document.getElementById('interaction-banner');
    banner.className = 'status-banner safe';
    banner.querySelector('ion-icon').name = 'shield-checkmark-outline';
    banner.querySelector('h3').textContent = 'Safe Mode';
    banner.querySelector('p').textContent = 'No interactions detected. Need at least 2 drugs.';
}

function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    const msg = document.getElementById('toast-message');
    const icon = toast.querySelector('ion-icon');

    msg.textContent = message;

    if (isError) {
        toast.style.borderLeftColor = 'var(--danger)';
        icon.name = 'close-circle';
        icon.style.color = 'var(--danger)';
    } else {
        toast.style.borderLeftColor = 'var(--success)';
        icon.name = 'checkmark-circle';
        icon.style.color = 'var(--success)';
    }

    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================
// New Advanced AI & Accessibility Features
// ============================

// 1. Elderly Mode Toggle
document.getElementById('elderly-toggle').addEventListener('change', (e) => {
    if (e.target.checked) {
        document.body.classList.add('elderly-mode');
    } else {
        document.body.classList.remove('elderly-mode');
    }
});

// 2. Voice Medicine Reminders
// Periodically check with backend if any medicines are due right now
setInterval(async () => {
    try {
        const res = await fetch(`${API_BASE}/due_reminders`);
        const due = await res.json();
        if (due && due.length > 0) {
            const lang = document.getElementById('lang-select') ? document.getElementById('lang-select').value : 'en-US';
            const isHindi = lang === 'hi-IN';

            due.forEach(med => {
                const speech = new SpeechSynthesisUtterance();
                
                if (isHindi) {
                    speech.text = `नमस्ते! आपकी दवा लेने का समय हो गया है। कृपया अपनी ${med.name}, खुराक ${med.dosage} लें।`;
                    speech.lang = 'hi-IN';
                } else {
                    speech.text = `Reminder! It is time to take your ${med.name}, dose of ${med.dosage}.`;
                    speech.lang = 'en-US';
                }

                speech.volume = 1;
                speech.rate = 0.9;
                speech.pitch = 1;
                window.speechSynthesis.speak(speech);
                
                // Also trigger a visual and audio alert
                const alertMsg = isHindi ? 
                    `अलार्म: ${med.name} (${med.dosage}) लेने का समय हो गया है` : 
                    `ALARM: It is time to take ${med.name} (${med.dosage})`;
                
                showToast(alertMsg, false);
                try {
                    const audio = new Audio("https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg");
                    audio.play();
                } catch(e) {}
            });
        }
    } catch (err) {
        // Silent catch to prevent spam
    }
}, 60000); // Check every 60 seconds

// 3. Prescription Scan Real AI Integrated
document.getElementById('prescription-upload').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    showToast("Uploading to AI Scanner...");
    const resultsDiv = document.getElementById('scan-results');
    const laser = document.getElementById('scan-animation-container');
    
    resultsDiv.textContent = "Processing... this may take 10-15 seconds depending on AI server load.";
    laser.style.display = 'block';

    // Simulate File Upload
    const formData = new FormData();
    formData.append('image', file);

    try {
        const res = await fetch(`${API_BASE}/scan_image`, {
            method: 'POST',
            body: formData
        });
        const data = await res.json();

        if (data.success) {
            showToast("Scan complete!");
            
            // Refined Neat Formatting for Prescription Results
            let medListHtml = "";
            
            if (data.extracted_medicines && data.extracted_medicines.length > 0) {
                medListHtml = `<div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 12px; margin-top: 15px; border-left: 4px solid var(--accent);">`;
                medListHtml += `<h4 style="margin-bottom: 10px; color: var(--accent);"><ion-icon name="checkmark-done-circle"></ion-icon> Detected Regimen:</h4>`;
                
                data.extracted_medicines.forEach(med => {
                    // Fuzzy matching for keys (handles partial matches or dosage differences)
                    const medLower = med.toLowerCase().trim();
                    const medKey = Object.keys(data.ai_analysis || {}).find(k => {
                        const kLower = k.toLowerCase().trim();
                        return kLower.includes(medLower) || medLower.includes(kLower);
                    });
                    
                    let info = medKey ? data.ai_analysis[medKey] : null;
                    
                    if (!info) {
                        // Secondary Fallback: Try to extract a snippet from raw_text if analysis object failed
                        const raw = data.raw_text || "";
                        const idx = raw.toLowerCase().indexOf(med.toLowerCase().trim());
                        if (idx !== -1) {
                            const snippet = raw.substring(idx, idx + 100).replace(/\n/g, ' ') + "...";
                            info = { use: snippet, side_effects: "AI structured analysis failed. Check raw text below." };
                        } else {
                            info = { use: "Detailed analysis unavailable", side_effects: "Analysis for this specific item could not be separated." };
                        }
                    }
                    
                    medListHtml += `<div style="padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; flex-direction: column; gap: 6px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span style="font-weight: 700; color: white; display: flex; align-items: center; gap: 8px; font-size: 16px;">
                                <ion-icon name="medical" style="color: var(--accent)"></ion-icon> ${med}
                            </span>
                        </div>
                        <div style="padding-left: 28px; display: flex; flex-direction: column; gap: 4px;">
                            <div style="font-size: 13px; line-height: 1.4;">
                                <span style="color: var(--accent); font-weight: 600;">Medical Use:</span> 
                                <span style="color: var(--text-muted);">${info.use || "Consult professional"}</span>
                            </div>
                            <div style="font-size: 13px; line-height: 1.4;">
                                <span style="color: var(--warning); font-weight: 600;">Side Effects:</span> 
                                <span style="color: var(--text-muted);">${info.side_effects || "Check prescribing info"}</span>
                            </div>
                            <div style="font-size: 13px; line-height: 1.4;">
                                <span style="color: #00f5d4; font-weight: 600;">✨ Med-Simplify (Simple Advice):</span> 
                                <span style="color: var(--text-muted); font-style: italic;">${info.simplified_advice || "Preparing simplified explanation..."}</span>
                            </div>
                        </div>
                    </div>`;
                });
                medListHtml += `</div>`;
            }

            resultsDiv.innerHTML = `
                ${medListHtml}
                <div style="margin-top: 15px; padding: 10px; background: rgba(0,0,0,0.2); border-radius: 8px; font-size: 11px; color: rgba(255,255,255,0.3); font-style: italic;">
                    <strong>Raw AI Process:</strong> ${data.raw_text.substring(0, 100).replace(/\n/g, ' ')}...
                </div>
            `;

            // Pre-fill the add form with the first detected medicine
            if (data.extracted_medicines.length > 0) {
                document.getElementById('med-name').value = data.extracted_medicines[0];
            }
        } else {
            showToast("API Error: " + data.error, true);
        }
    } catch (err) {
        showToast("Error scanning image.", true);
        resultsDiv.textContent = "Error during scan.";
    } finally {
        laser.style.display = 'none';
    }
});



// 4. AI Symptom Checker
let sosMap = null;
let sosMarker = null;

document.getElementById('symptom-btn').addEventListener('click', async () => {
    const symptomText = document.getElementById('symptom-input').value;
    const lang = document.getElementById('lang-select').value;
    if (!symptomText) return;

    const btn = document.getElementById('symptom-btn');
    btn.textContent = '...';
    btn.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/symptom_checker`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ symptoms: symptomText, language: lang })
        });
        const data = await res.json();

        const resultDiv = document.getElementById('symptom-result');
        resultDiv.style.display = 'flex';

        resultDiv.className = 'status-banner'; // reset
        const icon = resultDiv.querySelector('ion-icon');
        const h3 = resultDiv.querySelector('#symptom-urgency');
        const p = resultDiv.querySelector('#symptom-advice');

        h3.textContent = data.urgency + " Urgency";
        p.textContent = data.advice;

        const mapContainer = document.getElementById('sos-map-container');
        if(mapContainer) mapContainer.style.display = 'none'; // hide by default

        if (data.urgency === 'High') {
            resultDiv.classList.add('severe');
            icon.name = 'warning';
            
            // SOS Map Integration
            if(mapContainer) {
                mapContainer.style.display = 'block';
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition((pos) => {
                        const lat = pos.coords.latitude;
                        const lng = pos.coords.longitude;
                        
                        if (!sosMap) {
                            sosMap = L.map('sos-map').setView([lat, lng], 14);
                            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                                attribution: '© OpenStreetMap contributors'
                            }).addTo(sosMap);
                            sosMarker = L.marker([lat, lng]).addTo(sosMap).bindPopup("Your Location").openPopup();
                        } else {
                            sosMap.setView([lat, lng], 14);
                            if(sosMarker) sosMarker.setLatLng([lat, lng]);
                        }
                        
                        // Add mock nearby hospitals based on current coordinate offset for demo
                        L.circleMarker([lat + 0.005, lng + 0.005], {color: 'red', radius: 8}).addTo(sosMap).bindPopup("<b>City Hospital (Emergency)</b><br>0.5km away").openPopup();
                        L.circleMarker([lat - 0.006, lng + 0.002], {color: 'red', radius: 8}).addTo(sosMap).bindPopup("<b>General Clinic</b><br>1.2km away");
                        // Force resize update to prevent map loading bug
                        setTimeout(() => sosMap.invalidateSize(), 500);
                    }, () => {
                        showToast("Geolocation access denied. Cannot load SOS map.", true);
                    });
                } else {
                    showToast("Geolocation not supported by this browser.", true);
                }
            }
        } else if (data.urgency === 'Moderate') {
            resultDiv.classList.add('moderate');
            icon.name = 'alert-circle';
        } else {
            resultDiv.classList.add('safe');
            icon.name = 'information-circle';
        }
    } catch (err) {
        showToast("AI Checking Failed.", true);
    } finally {
        btn.textContent = 'Evaluate';
        btn.disabled = false;
    }
});

// Alternative Medicine Finder
const altBtn = document.getElementById('alternative-btn');
if(altBtn) {
    altBtn.addEventListener('click', async () => {
        const medInput = document.getElementById('alternative-input').value;
        const lang = document.getElementById('lang-select').value;
        if (!medInput) return;
        
        altBtn.textContent = '...';
        altBtn.disabled = true;
        
        const resultsDiv = document.getElementById('alternative-results');
        resultsDiv.textContent = 'Analyzing global pharmaceutical database via AI...';

        try {
            const res = await fetch(`${API_BASE}/alternatives`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ medicine: medInput, language: lang })
            });
            const data = await res.json();
            
            if (data.success) {
                // Parse markdown basic bold formatting from gemini to HTML
                let formattedStr = data.alternatives.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                resultsDiv.innerHTML = formattedStr.replace(/\n/g, '<br>');
            } else {
                resultsDiv.innerHTML = `<span style="color:var(--danger)">Error: ${data.alternatives || data.error}</span>`;
            }
        } catch (err) {
            showToast("Error finding alternatives.", true);
            resultsDiv.textContent = 'Service unavailable.';
        } finally {
            altBtn.textContent = 'Find Alternatives';
            altBtn.disabled = false;
        }
    });
}

// ============================
// Navigation & Sidebar Logic
// ============================

const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.content-view');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();

        // Remove active from all nav items
        navItems.forEach(nav => nav.classList.remove('active'));
        // Add active to clicked
        item.classList.add('active');

        // Hide all views
        views.forEach(view => {
            view.style.display = 'none';
            view.classList.remove('active-view');
        });

        // Show target view
        const targetId = item.getAttribute('data-target');
        const targetView = document.getElementById(targetId);
        if (targetView) {
            targetView.style.display = 'grid'; // because it uses dashboard-grid
            targetView.classList.add('active-view');

            // Trigger staggered animations for children
            const cards = targetView.querySelectorAll('.card');
            cards.forEach((card, index) => {
                card.style.animation = 'none';
                card.offsetHeight; // force reflow
                card.style.animation = `slideUp 0.6s ease-out ${index * 0.1}s backwards`;
            });

            // Auto fetch if hitting reports
            if (targetId === 'view-reports') {
                fetchReports();
            }

            if (targetId === 'view-dashboard') {
                updateHeroSection();
                fetchMedicines();
            }

            if (targetId === 'view-rag') {
                document.getElementById('rag-results').style.display = 'none';
                document.getElementById('rag-loading').style.display = 'none';
            }
        }
    });
});

// Global Chart Instance variables
let pieChartInstance = null;
let barChartInstance = null;

// AI Reports Fetching & Chart.js Generation
async function fetchReports() {
    try {
        let url = `${API_BASE}/reports`;
        if (currentUser.role === 'doctor' && currentPatientId) url += `?patient_id=${currentPatientId}`;

        const res = await fetch(url, { headers: { 'X-User-Id': currentUser.id } });
        const data = await res.json();

        document.getElementById('report-total').textContent = data.metrics.total_meds;
        document.getElementById('report-status').textContent = data.status;
        document.getElementById('report-summary').textContent = data.summary;

        // Fetch ML Predictive Adherence
        fetchAdherencePrediction();

        // Update dashboard widgets if they exist
        const scoreVal = document.getElementById('health-score-value');
        const progressVal = document.getElementById('adherence-progress');
        const pctVal = document.getElementById('adherence-pct');

        if (scoreVal) scoreVal.textContent = data.metrics.health_score || 0;
        if (progressVal) progressVal.style.width = (data.metrics.adherence_rate || 0) + '%';
        if (pctVal) pctVal.textContent = (data.metrics.adherence_rate || 0) + '%';

        if (data.status === 'Excellent' || data.status === 'Healthy') {
            document.getElementById('report-status').style.color = 'var(--success)';
        } else {
            document.getElementById('report-status').style.color = 'var(--warning)';
        }

        // --- Render Data Visualizations ---
        if (window.Chart) {
            const total = data.metrics.total_meds;

            // Generate some mock statistical data based on total count
            const takenCount = total * 12; // e.g. 12 adherence events per med
            const missedCount = total > 0 ? (total * 2) - 1 : 0; // occasional missed

            // Pie Chart
            const pieCtx = document.getElementById('adherencePieChart').getContext('2d');
            if (pieChartInstance) pieChartInstance.destroy(); // Clear old chart

            pieChartInstance = new Chart(pieCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Doses Taken', 'Doses Missed'],
                    datasets: [{
                        data: [takenCount, missedCount],
                        backgroundColor: ['#2ea043', '#f85149'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom', labels: { color: '#c9d1d9' } },
                        title: { display: true, text: '30-Day Adherence', color: '#c9d1d9' }
                    }
                }
            });

            // Bar Chart (Weekly mock breakdown)
            const barCtx = document.getElementById('adherenceBarChart').getContext('2d');
            if (barChartInstance) barChartInstance.destroy();

            barChartInstance = new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                    datasets: [{
                        label: 'Successful Intakes',
                        data: total > 0 ? [7 * total, 6 * total, 7 * total, Math.ceil(5.5 * total)] : [0, 0, 0, 0],
                        backgroundColor: '#58a6ff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#c9d1d9' } },
                        x: { grid: { display: false }, ticks: { color: '#c9d1d9' } }
                    },
                    plugins: {
                        legend: { display: false },
                        title: { display: true, text: 'Weekly Activity', color: '#c9d1d9' }
                    }
                }
            });
        }

    } catch (err) {
        console.error("Error fetching reports", err);
        showToast("Error loading reports data.", true);
    }
}

async function fetchAdherencePrediction() {
    const container = document.getElementById('ml-prediction-container');
    if (!container) return;

    try {
        const res = await fetch(`${API_BASE}/adherence_prediction`, {
            headers: { 'X-User-Id': currentUser.id }
        });
        const result = await res.json();

        if (result.success) {
            container.style.display = 'block';
            const data = result.data;
            document.getElementById('ml-taken-prob').textContent = `${data.prediction.taken_probability}%`;
            
            const riskLabel = document.getElementById('ml-risk-label');
            const riskBox = document.getElementById('ml-risk-box');
            const advice = document.getElementById('ml-advice');

            riskLabel.textContent = `${data.prediction.risk_factor} Risk of Missing`;
            advice.textContent = data.ml_insights;

            // Styling based on risk
            if (data.prediction.risk_factor === 'High') {
                riskBox.style.borderLeftColor = 'var(--danger)';
                riskLabel.style.color = 'var(--danger)';
            } else if (data.prediction.risk_factor === 'Moderate') {
                riskBox.style.borderLeftColor = 'var(--warning)';
                riskLabel.style.color = 'var(--warning)';
            } else {
                riskBox.style.borderLeftColor = 'var(--success)';
                riskLabel.style.color = 'var(--success)';
            }
        }
    } catch (err) {
        console.error("ML Prediction Error", err);
    }
}

async function analyzeMedicalReport() {
    const fileInput = document.getElementById('rag-upload');
    const file = fileInput.files[0];
    if (!file) return;

    const loading = document.getElementById('rag-loading');
    const results = document.getElementById('rag-results');
    
    loading.style.display = 'block';
    results.style.display = 'none';
    showToast("AI is analyzing your medical report...");

    const formData = new FormData();
    formData.append('document', file);

    try {
        const res = await fetch(`${API_BASE}/analyze_report`, {
            method: 'POST',
            headers: { 'X-User-Id': currentUser.id },
            body: formData
        });
        const data = await res.json();

        if (data.success) {
            const analysis = data.analysis;
            document.getElementById('rag-summary').textContent = analysis.report_summary;
            
            // Render Lists
            const abnormalitiesList = document.getElementById('rag-abnormalities');
            abnormalitiesList.innerHTML = '';
            analysis.abnormalities.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                abnormalitiesList.appendChild(li);
            });

            // Risks
            analysis.interactions_risks.forEach(item => {
                const li = document.createElement('li');
                li.style.color = 'var(--danger)';
                li.style.fontWeight = 'bold';
                li.textContent = `Risk: ${item}`;
                abnormalitiesList.appendChild(li);
            });

            const recommendationsList = document.getElementById('rag-recommendations');
            recommendationsList.innerHTML = '';
            analysis.recommendations.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                recommendationsList.appendChild(li);
            });

            results.style.display = 'block';
            showToast("Analysis Complete!");
        } else {
            showToast(data.error || "Analysis failed", true);
        }
    } catch (err) {
        showToast("Server error analyzing document", true);
    } finally {
        loading.style.display = 'none';
    }
}

// ============================
// 5. Intelligent Voice Assistant Integration
// ============================

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const micBtn = document.getElementById('voice-assistant-btn');

function speakOutLoud(text) {
    const speech = new SpeechSynthesisUtterance();
    speech.text = text;
    speech.lang = document.getElementById('lang-select') ? document.getElementById('lang-select').value : 'en-US';
    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;
    window.speechSynthesis.speak(speech);
}

if (SpeechRecognition && micBtn) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    micBtn.addEventListener('click', () => {
        try {
            recognition.lang = document.getElementById('lang-select') ? document.getElementById('lang-select').value : 'en-US';
            if (micBtn.classList.contains('listening')) {
                recognition.stop();
            } else {
                // Ensure speech synthesis is "warmed up" on user click
                const lang = recognition.lang;
                if (window.speechSynthesis.getVoices().length === 0) {
                    window.speechSynthesis.onvoiceschanged = () => {}; 
                }
                recognition.start();
            }
        } catch (err) {
            console.error("Speech Recognition Toggle Error", err);
            // If already started, just ignore or stop
            if (err.name === 'InvalidStateError') recognition.stop();
        }
    });

    recognition.onstart = () => {
        micBtn.classList.add('listening');
        showToast("Voice Assistant Listening...");
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        showToast(`You said: "${transcript}"`);

        const lang = document.getElementById('lang-select') ? document.getElementById('lang-select').value : 'en-US';
        const isHindi = lang === 'hi-IN';
        
        // Advanced Final Year Project NLP Intent Matching with Bilingual Support
        if (transcript.includes('dashboard') || transcript.includes('home') || transcript.includes('डैशबोर्ड') || transcript.includes('होम')) {
            document.querySelector('[data-target="view-dashboard"]').click();
            speakOutLoud(isHindi ? "मैं आपका डैशबोर्ड खोल रहा हूँ" : "Opening your dashboard");
        }
        else if (transcript.includes('scan') || transcript.includes('prescription') || transcript.includes('स्कैन') || transcript.includes('पर्ची') || transcript.includes('दवा')) {
            document.querySelector('[data-target="view-scan"]').click();
            speakOutLoud(isHindi ? "एआई स्कैनर खोल रहा हूँ। कृपया फोटो अपलोड करें।" : "Opening the AI scanner. Please upload a photo.");
        }
        else if (transcript.includes('report') || transcript.includes('status') || transcript.includes('health') || transcript.includes('रिपोर्ट') || transcript.includes('स्वास्थ्य')) {
            document.querySelector('[data-target="view-reports"]').click();
            speakOutLoud(isHindi ? "आपकी स्वास्थ्य रिपोर्ट खोल रहा हूँ" : "Opening your dynamic health reports");
        }
        else if (transcript.includes('elderly') || transcript.includes('senior') || transcript.includes('big') || transcript.includes('large') || transcript.includes('बुजुर्ग') || transcript.includes('बड़ा') || transcript.includes('बड़े')) {
            const toggle = document.getElementById('elderly-toggle');
            toggle.checked = !toggle.checked;
            toggle.dispatchEvent(new Event('change'));
            speakOutLoud(isHindi ? (toggle.checked ? "बुजुर्ग मोड चालू कर दिया गया है" : "बुजुर्ग मोड बंद कर दिया गया है") : (toggle.checked ? "Elderly accessibility mode activated" : "Elderly mode deactivated"));
        }
        else if (transcript.includes('fever') || transcript.includes('headache') || transcript.includes('pain') || transcript.includes('sick') || transcript.includes('chest') || transcript.includes('बुखार') || transcript.includes('सिरदर्द') || transcript.includes('दर्द') || transcript.includes('बीमार')) {
            document.querySelector('[data-target="view-scan"]').click();
            document.getElementById('symptom-input').value = transcript;
            speakOutLoud(isHindi ? "मैं आपके लक्षणों की जाँच कर रहा हूँ।" : "I am checking those symptoms for you now using advanced zero-shot classification.");
            document.getElementById('symptom-btn').click();
        }
        else {
            // New: Integrate with Chatbot if no navigation command matched
            speakOutLoud(isHindi ? "मैं इसके बारे में सोच रहा हूँ..." : "Let me think about that...");
            
            // Open chat widget if not open
            const chatWidget = document.getElementById('chat-widget');
            if (chatWidget && chatWidget.style.display !== 'flex') {
                chatWidget.style.display = 'flex';
                chatWidget.classList.add('active');
            }
            
            // Send to chatbot
            sendVoiceToChat(transcript, lang);
        }
    };

    // Helper for Voice to Chat integration
    async function sendVoiceToChat(message, lang) {
        try {
            appendMessage('user', message);
            const res = await fetch(`${API_BASE}/ai_chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-User-Id': currentUser.id
                },
                body: JSON.stringify({ message: message, language: lang })
            });
            const data = await res.json();
            appendMessage('bot', data.response);
            speakOutLoud(data.response);
        } catch (err) {
            console.error("Voice Chat Error", err);
            speakOutLoud(lang === 'hi-IN' ? "क्षमा करें, मैं अभी जुड़ नहीं पा रहा हूँ।" : "I'm sorry, I couldn't process that request right now.");
        }
    }

    recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        showToast("Voice command error: " + event.error, true);
        speakOutLoud("Voice recognition encountered an error. Please ensure microphone permissions are granted.");
        micBtn.classList.remove('listening');
    };

    recognition.onend = () => {
        micBtn.classList.remove('listening');
    };
} else if (micBtn) {
    micBtn.addEventListener('click', () => {
        showToast("Speech Recognition API not supported in this browser.", true);
        speakOutLoud("I am sorry, but voice commands are not supported on this browser. Try using Google Chrome.");
    });
    console.warn("Speech Recognition API not supported in this browser.");
}
// ============================
// AI Chatbot & Export Logic
// ============================

async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    if (!msg) return;

    const lang = document.getElementById('lang-select') ? document.getElementById('lang-select').value : 'en-US';

    appendMessage('user', msg);
    input.value = '';

    try {
        const res = await fetch(`${API_BASE}/ai_chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': currentUser.id
            },
            body: JSON.stringify({ message: msg, language: lang })
        });
        const data = await res.json();
        appendMessage('bot', data.response);
    } catch (err) {
        appendMessage('bot', "I'm having trouble connecting to my medical database. Please try again later.");
    }
}

function appendMessage(sender, text) {
    const chatMessages = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function exportPDFReport() {
    showToast("Generating PDF Report...");
    try {
        let url = `${API_BASE}/export_pdf`;
        if (currentUser.role === 'doctor' && currentPatientId) url += `?patient_id=${currentPatientId}`;

        const res = await fetch(url, {
            headers: { 'X-User-Id': currentUser.id }
        });

        if (res.ok) {
            const blob = await res.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = `MedAI_Report_${currentUser.username}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            showToast("Report Downloaded!");
        } else {
            showToast("Failed to generate PDF", true);
        }
    } catch (err) {
        showToast("Error exporting PDF", true);
    }
}

// --- Event Listeners for UI Features ---
document.addEventListener('DOMContentLoaded', () => {
    // 1. Language selector updates UI
    const langSelect = document.getElementById('lang-select');
    if (langSelect) {
        langSelect.addEventListener('change', () => {
            if (currentUser) {
                fetchMedicines(); // Refresh UI translation for side effects
                speakOutLoud("Language updated");
            }
        });
    }

    // 2. Elderly mode toggle
    const elderlyToggle = document.getElementById('elderly-toggle');
    if (elderlyToggle) {
        elderlyToggle.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('elderly-mode');
            } else {
                document.body.classList.remove('elderly-mode');
            }
        });
    }

    // 3. Chatbot UI
    const chatBtn = document.getElementById('chat-toggle-btn');
    const chatWidget = document.getElementById('chat-widget');
    const chatClose = document.getElementById('chat-close');
    const chatSend = document.getElementById('chat-send');
    const chatInput = document.getElementById('chat-input');

    if (chatBtn) chatBtn.addEventListener('click', () => {
        chatWidget.style.display = 'flex';
        chatWidget.classList.add('active');
    });
    if (chatClose) chatClose.addEventListener('click', () => {
        chatWidget.style.display = 'none';
        chatWidget.classList.remove('active');
    });
    if (chatSend) chatSend.addEventListener('click', sendChatMessage);
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChatMessage();
        });
    }

    // 5. Request Patient Enter Key Listener
    const requestInput = document.getElementById('request-patient-username');
    if (requestInput) {
        requestInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') requestPatient();
        });
    }

    // 4. RAG Upload Listener
    const ragUpload = document.getElementById('rag-upload');
    if (ragUpload) {
        ragUpload.addEventListener('change', analyzeMedicalReport);
    }
});
