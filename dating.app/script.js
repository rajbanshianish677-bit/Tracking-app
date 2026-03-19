// App state
let currentUser = null;
let users = [];
let matches = [];
let currentPage = 'swipe';
let currentChatUser = null;
let lastSwipedUser = null;
let filters = { ageRange: '18-25', distance: 50, interests: [] };

// Initialize app
function initApp() {
    loadData();
    if (!currentUser) {
        showLoginModal();
    } else {
        showPage('swipe');
    }
    updateNav();
    
    // Close emoji picker when clicking outside
    document.addEventListener('click', function(e) {
        const picker = document.getElementById('emoji-picker');
        const emojiBtn = document.querySelector('[onclick="toggleEmojiPicker()"]');
        if (picker && picker.style.display !== 'none' && !picker.contains(e.target) && e.target !== emojiBtn) {
            picker.style.display = 'none';
        }
    });
}

// Load data from localStorage
function loadData() {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    users = JSON.parse(localStorage.getItem('users')) || generateUsers();
    matches = JSON.parse(localStorage.getItem('matches')) || [];
    filters = JSON.parse(localStorage.getItem('filters')) || filters;
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('matches', JSON.stringify(matches));
    localStorage.setItem('filters', JSON.stringify(filters));
}

// Generate sample users
function generateUsers() {
    return [
        { id: 1, name: "Anish", age: 22, bio: "Love coding and hiking!", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400", interests: ["coding", "hiking"], location: "New York" },
        { id: 2, name: "Suman", age: 24, bio: "Coffee addict and traveler.", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400", interests: ["coffee", "travel"], location: "Los Angeles" },
        { id: 3, name: "Rahul", age: 21, bio: "Guitarist and dreamer.", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400", interests: ["music", "dreaming"], location: "Chicago" },
        { id: 4, name: "Priya", age: 23, bio: "Book lover and chef.", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400", interests: ["books", "cooking"], location: "San Francisco" },
        { id: 5, name: "Vikram", age: 25, bio: "Fitness enthusiast.", img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400", interests: ["fitness", "sports"], location: "Miami" },
        { id: 6, name: "Neha", age: 26, bio: "Artist and nature lover.", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400", interests: ["art", "nature"], location: "Seattle" },
        { id: 7, name: "Arjun", age: 28, bio: "Tech entrepreneur.", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400", interests: ["technology", "business"], location: "Austin" }
    ];
}

// Show login modal
function showLoginModal() {
    const modal = new bootstrap.Modal(document.getElementById('loginModal'));
    modal.show();
}

// Show register
function showRegister() {
    const loginModal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
    loginModal.hide();
    const registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
    registerModal.show();
}

// Logout
function logout() {
    currentUser = null;
    matches = [];
    saveData();
    showLoginModal();
}

// Show page
function showPage(page) {
    // Hide emoji picker when switching pages
    const emojiPicker = document.getElementById('emoji-picker');
    if (emojiPicker) {
        emojiPicker.style.display = 'none';
    }
    
    // Close any open Bootstrap dropdowns
    const dropdowns = document.querySelectorAll('.dropdown-menu.show');
    dropdowns.forEach(dropdown => {
        dropdown.classList.remove('show');
    });
    
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(page).classList.add('active');
    currentPage = page;
    updateNav();
    if (page === 'swipe') {
        createCards();
    }
    if (page === 'matches') renderMatches();
    if (page === 'chat') {
        if (currentChatUser) {
            renderChat();
        } else {
            showPage('matches');
        }
    }
    if (page === 'profile') renderProfile();
    if (page === 'settings') renderSettings();
}

// Update navigation
function updateNav() {
    document.querySelectorAll('.nav-link').forEach(btn => btn.classList.remove('active'));
    const activeLink = document.querySelector(`[data-page="${currentPage}"]`);
    if (activeLink) activeLink.classList.add('active');
}

// Create cards
function createCards() {
    const stack = document.getElementById('stack');
    stack.innerHTML = '';
    const availableUsers = users.filter(u => !matches.some(m => m.id === u.id) && u.id !== currentUser.id && matchesFilter(u));
    availableUsers.forEach((user, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.backgroundImage = `url(${user.img})`;
        card.style.zIndex = availableUsers.length - index;
        card.dataset.userId = user.id;
        
        card.innerHTML = `
            <div class="card-info">
                <h2>${user.name}, ${user.age}</h2>
                <p>${user.bio}</p>
                <p><i class="fas fa-map-marker-alt"></i> ${user.location}</p>
                <p>Interests: ${user.interests.join(', ')}</p>
            </div>
        `;
        stack.appendChild(card);
    });
}

// Check if user matches filters
function matchesFilter(user) {
    const ageRange = filters.ageRange.split('-');
    const minAge = parseInt(ageRange[0]);
    const maxAge = ageRange[1] === '+' ? 100 : parseInt(ageRange[1]);
    if (user.age < minAge || user.age > maxAge) return false;
    if (filters.interests.length > 0 && !filters.interests.some(i => user.interests.includes(i))) return false;
    return true;
}

// Swipe function
function swipe(direction) {
    const cards = document.querySelectorAll('.card');
    if (cards.length === 0) return;
    
    const topCard = cards[0];
    const userId = parseInt(topCard.dataset.userId);
    const user = users.find(u => u.id === userId);
    lastSwipedUser = { user, direction };
    
    if (direction === 'right') {
        matches.push(user);
        saveData();
        showToast(`You matched with ${user.name}!`, 'success');
    }
    
    if (direction === 'left') {
        topCard.classList.add('swipe-left');
    } else if (direction === 'right') {
        topCard.classList.add('swipe-right');
    } else if (direction === 'up') {
        topCard.classList.add('swipe-up');
        showToast(`Super liked ${user.name}!`, 'info');
    }
    
    setTimeout(() => {
        topCard.remove();
        if (document.querySelectorAll('.card').length === 0) {
            showToast('No more profiles to swipe!', 'warning');
        }
    }, 500);
}

// Undo swipe
function undoSwipe() {
    if (!lastSwipedUser) {
        showToast('No swipe to undo', 'warning');
        return;
    }
    const { user, direction } = lastSwipedUser;
    if (direction === 'right') {
        matches = matches.filter(m => m.id !== user.id);
        saveData();
    }
    createCards();
    showToast('Swipe undone', 'info');
    lastSwipedUser = null;
}

// Show filters
function showFilters() {
    const modalHtml = `
        <div class="modal fade filters-modal" id="filtersModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Filters</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">Age Range</label>
                            <select class="form-select" id="filterAgeRange">
                                <option value="18-25">18-25</option>
                                <option value="26-35">26-35</option>
                                <option value="36+">36+</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Distance (km)</label>
                            <input type="range" class="form-range" min="1" max="100" value="${filters.distance}" id="filterDistance">
                            <div class="d-flex justify-content-between">
                                <small>1km</small>
                                <small id="filterDistanceValue">${filters.distance}km</small>
                                <small>100km</small>
                            </div>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Interests</label>
                            <div class="d-flex flex-wrap gap-2">
                                ${['coding', 'hiking', 'coffee', 'travel', 'music', 'books', 'cooking', 'fitness', 'art', 'nature', 'technology', 'business'].map(interest => `
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" value="${interest}" id="interest${interest}" ${filters.interests.includes(interest) ? 'checked' : ''}>
                                        <label class="form-check-label" for="interest${interest}">${interest}</label>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="applyFilters()">Apply</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = new bootstrap.Modal(document.getElementById('filtersModal'));
    modal.show();
    
    document.getElementById('filterDistance').addEventListener('input', function() {
        document.getElementById('filterDistanceValue').textContent = this.value + 'km';
    });
}

// Apply filters
function applyFilters() {
    filters.ageRange = document.getElementById('filterAgeRange').value;
    filters.distance = parseInt(document.getElementById('filterDistance').value);
    filters.interests = Array.from(document.querySelectorAll('#filtersModal input[type="checkbox"]:checked')).map(cb => cb.value);
    saveData();
    const modal = bootstrap.Modal.getInstance(document.getElementById('filtersModal'));
    modal.hide();
    document.getElementById('filtersModal').remove();
    createCards();
    showToast('Filters applied', 'success');
}

// Render matches
function renderMatches() {
    const container = document.getElementById('match-list');
    container.innerHTML = '';
    matches.forEach(match => {
        const item = document.createElement('div');
        item.className = 'match-item list-group-item';
        item.onclick = () => openChat(match);
        item.innerHTML = `
            <img src="${match.img}" alt="${match.name}">
            <div class="flex-grow-1">
                <strong>${match.name}, ${match.age}</strong>
                <p class="mb-0 text-muted">${match.bio}</p>
            </div>
            <i class="fas fa-chevron-right text-muted"></i>
        `;
        container.appendChild(item);
    });
}

// Open chat
function openChat(user) {
    currentChatUser = user;
    showPage('chat');
    renderChat();
}

// Render chat
function renderChat() {
    if (!currentChatUser) return;
    document.getElementById('chat-header').textContent = `Chat with ${currentChatUser.name}`;
    const messages = JSON.parse(localStorage.getItem(`chat_${currentUser.id}_${currentChatUser.id}`)) || [];
    const chatMessages = document.getElementById('chat-messages');
    chatMessages.innerHTML = '';
    messages.forEach(msg => {
        const div = document.createElement('div');
        div.className = `message ${msg.sender === currentUser.id ? 'sent' : 'received'}`;
        
        if (msg.type === 'photo' || msg.image) {
            const img = document.createElement('img');
            img.src = msg.image;
            img.className = 'message-photo';
            img.onclick = () => window.open(img.src, '_blank');
            div.appendChild(img);
        } else if (msg.type === 'bouquet' || msg.bouquet) {
            // For bouquets, create a standalone message without the regular message styling
            const bouquetDiv = document.createElement('div');
            bouquetDiv.className = 'message-bouquet';
            bouquetDiv.innerHTML = `
                <div class="bouquet-emoji">${msg.bouquet.emoji}</div>
                <div class="bouquet-text">${msg.bouquet.message}</div>
                <div class="bouquet-name">${msg.bouquet.name}</div>
            `;
            // Apply sent/received positioning
            if (msg.sender === currentUser.id) {
                bouquetDiv.style.marginLeft = 'auto';
                bouquetDiv.style.marginRight = '0';
            } else {
                bouquetDiv.style.marginLeft = '0';
                bouquetDiv.style.marginRight = 'auto';
            }
            chatMessages.appendChild(bouquetDiv);
            return; // Skip adding to the regular message div
        } else {
            div.textContent = msg.text;
        }
        
        chatMessages.appendChild(div);
    });
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Send message
function sendMessage() {
    const input = document.getElementById('chat-input-text');
    const text = input.value.trim();
    if (!text) return;
    const messages = JSON.parse(localStorage.getItem(`chat_${currentUser.id}_${currentChatUser.id}`)) || [];
    messages.push({ sender: currentUser.id, text, timestamp: Date.now(), type: 'text' });
    localStorage.setItem(`chat_${currentUser.id}_${currentChatUser.id}`, JSON.stringify(messages));
    input.value = '';
    renderChat();
}

// Toggle emoji picker
function toggleEmojiPicker() {
    const picker = document.getElementById('emoji-picker');
    picker.style.display = picker.style.display === 'none' ? 'block' : 'none';
}

// Insert emoji into chat input
function insertEmoji(emoji) {
    const input = document.getElementById('chat-input-text');
    input.value += emoji;
    document.getElementById('emoji-picker').style.display = 'none';
    input.focus();
}

// Send photo
function sendPhoto() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const messages = JSON.parse(localStorage.getItem(`chat_${currentUser.id}_${currentChatUser.id}`)) || [];
                messages.push({ 
                    sender: currentUser.id, 
                    image: e.target.result, 
                    timestamp: Date.now(), 
                    type: 'photo' 
                });
                localStorage.setItem(`chat_${currentUser.id}_${currentChatUser.id}`, JSON.stringify(messages));
                renderChat();
                showToast('Photo sent!', 'success');
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

// Send bouquet
function sendBouquet() {
    if (!currentChatUser) {
        showToast('Please select a chat first', 'error');
        return;
    }
    
    // Show bouquet customization modal
    const modal = new bootstrap.Modal(document.getElementById('bouquetModal'));
    
    // Reset form when modal is shown
    modal.show();
    
    // Attach form handler when modal is shown (in case it wasn't attached before)
    setTimeout(() => {
        const form = document.getElementById('bouquetForm');
        if (form && !form.hasAttribute('data-handler-attached')) {
            form.addEventListener('submit', handleBouquetSubmit);
            form.setAttribute('data-handler-attached', 'true');
        }
        
        // Reset form and clear selections
        form.reset();
        document.querySelectorAll('.emoji-option').forEach(option => {
            option.classList.remove('selected');
        });
        document.getElementById('bouquetEmoji').value = '';
    }, 100);
}

// Handle bouquet form submission
function handleBouquetSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('bouquetName').value.trim();
    const emoji = document.getElementById('bouquetEmoji').value.trim();
    const message = document.getElementById('bouquetMessage').value.trim();
    
    if (!name || !emoji || !message) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    const customBouquet = {
        name: name,
        emoji: emoji,
        message: message
    };
    
    const messages = JSON.parse(localStorage.getItem(`chat_${currentUser.id}_${currentChatUser.id}`)) || [];
    messages.push({ 
        sender: currentUser.id, 
        bouquet: customBouquet,
        timestamp: Date.now(), 
        type: 'bouquet' 
    });
    localStorage.setItem(`chat_${currentUser.id}_${currentChatUser.id}`, JSON.stringify(messages));
    renderChat();
    showToast(`Bouquet "${name}" sent! 💐`, 'success');
    
    // Close modal and reset form
    const modalElement = document.getElementById('bouquetModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
    
    // Reset form after a short delay to ensure modal is hidden
    setTimeout(() => {
        const form = document.getElementById('bouquetForm');
        if (form) {
            form.reset();
        }
        // Clear emoji selection
        document.querySelectorAll('.emoji-option').forEach(option => {
            option.classList.remove('selected');
        });
        const emojiInput = document.getElementById('bouquetEmoji');
        if (emojiInput) {
            emojiInput.value = '';
        }
    }, 300);
}

// Select bouquet emoji
function selectBouquetEmoji(emoji, element) {
    const emojiInput = document.getElementById('bouquetEmoji');
    if (emojiInput) {
        emojiInput.value = emoji;
        
        // Remove selected class from all emoji options
        document.querySelectorAll('.emoji-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Add selected class to clicked emoji
        if (element) {
            element.classList.add('selected');
        }
    }
}

// Render profile
function renderProfile() {
    if (!currentUser) return;
    document.getElementById('profile-img').src = currentUser.image || currentUser.img || 'https://via.placeholder.com/150';
    document.getElementById('profile-name').textContent = `${currentUser.name}, ${currentUser.age}`;
    document.getElementById('profile-bio').textContent = currentUser.bio || 'No bio yet';
    
    // Display interests
    const interestsContainer = document.getElementById('profile-interests');
    if (interestsContainer && currentUser.interests) {
        interestsContainer.innerHTML = currentUser.interests.map(interest => 
            `<span class="badge bg-primary me-1">${interest}</span>`
        ).join('');
    }
}

// Edit profile
function editProfile() {
    showPage('settings');
}

// Render settings
function renderSettings() {
    // Profile fields
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profileAge').value = currentUser.age || '';
    document.getElementById('profileBio').value = currentUser.bio || '';
    
    // Profile image preview
    const profileImagePreview = document.getElementById('profileImagePreview');
    if (currentUser.image) {
        profileImagePreview.src = currentUser.image;
        profileImagePreview.style.display = 'block';
    } else {
        profileImagePreview.style.display = 'none';
    }
    
    // Add image preview listener
    document.getElementById('profileImage').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                profileImagePreview.src = e.target.result;
                profileImagePreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Profile interests
    const profileInterestContainer = document.getElementById('profileInterests');
    profileInterestContainer.innerHTML = '';
    ['coding', 'hiking', 'coffee', 'travel', 'music', 'books', 'cooking', 'fitness', 'art', 'nature', 'technology', 'business'].forEach(interest => {
        const div = document.createElement('div');
        div.className = 'form-check';
        div.innerHTML = `
            <input class="form-check-input" type="checkbox" value="${interest}" id="profileInterest${interest}" ${currentUser.interests && currentUser.interests.includes(interest) ? 'checked' : ''}>
            <label class="form-check-label" for="profileInterest${interest}">${interest}</label>
        `;
        profileInterestContainer.appendChild(div);
    });
    
    // Filter settings
    document.getElementById('ageRange').value = filters.ageRange;
    document.getElementById('distanceRange').value = filters.distance;
    document.getElementById('distanceValue').textContent = filters.distance + 'km';
    
    const interestContainer = document.getElementById('interestFilters');
    interestContainer.innerHTML = '';
    ['coding', 'hiking', 'coffee', 'travel', 'music', 'books', 'cooking', 'fitness', 'art', 'nature', 'technology', 'business'].forEach(interest => {
        const div = document.createElement('div');
        div.className = 'form-check';
        div.innerHTML = `
            <input class="form-check-input" type="checkbox" value="${interest}" id="settingInterest${interest}" ${filters.interests.includes(interest) ? 'checked' : ''}>
            <label class="form-check-label" for="settingInterest${interest}">${interest}</label>
        `;
        interestContainer.appendChild(div);
    });
}

// Save settings
function saveSettings() {
    filters.ageRange = document.getElementById('ageRange').value;
    filters.distance = parseInt(document.getElementById('distanceRange').value);
    filters.interests = Array.from(document.querySelectorAll('#interestFilters input[type="checkbox"]:checked')).map(cb => cb.value);
    saveData();
    showToast('Settings saved', 'success');
}

// Save profile
function saveProfile() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    currentUser.name = document.getElementById('profileName').value;
    currentUser.age = document.getElementById('profileAge').value;
    currentUser.bio = document.getElementById('profileBio').value;
    
    // Handle profile image
    const imageInput = document.getElementById('profileImage');
    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            currentUser.image = e.target.result;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showToast('Profile saved', 'success');
            renderProfile(); // Update profile display
        };
        reader.readAsDataURL(imageInput.files[0]);
        return; // Exit early, save will happen in onload
    }
    
    // Handle interests
    currentUser.interests = [];
    ['coding', 'hiking', 'coffee', 'travel', 'music', 'books', 'cooking', 'fitness', 'art', 'nature', 'technology', 'business'].forEach(interest => {
        if (document.getElementById(`profileInterest${interest}`).checked) {
            currentUser.interests.push(interest);
        }
    });
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showToast('Profile saved', 'success');
    renderProfile(); // Update profile display
}

// Show toast notification
function showToast(message, type) {
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${type} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    if (!document.querySelector('.toast-container')) {
        document.body.insertAdjacentHTML('beforeend', '<div class="toast-container position-fixed top-0 end-0 p-3"></div>');
    }
    document.querySelector('.toast-container').insertAdjacentHTML('beforeend', toastHtml);
    const toast = new bootstrap.Toast(document.querySelector('.toast:last-child'));
    toast.show();
}

// Update distance value in settings
document.addEventListener('input', function(e) {
    if (e.target.id === 'distanceRange') {
        document.getElementById('distanceValue').textContent = e.target.value + 'km';
    }
});

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        if (email && password) {
            currentUser = { id: Date.now(), name: email.split('@')[0], email, age: 25, bio: "New user", interests: [], image: 'https://via.placeholder.com/150' };
            saveData();
            const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
            modal.hide();
            showPage('profile');
            showToast('Welcome back!', 'success');
        }
    });

    document.getElementById('registerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        if (name && email && password) {
            currentUser = { id: Date.now(), name, email, age: 25, bio: "New user", interests: [], image: 'https://via.placeholder.com/150' };
            saveData();
            const modal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
            modal.hide();
            showPage('profile');
            showToast('Account created successfully!', 'success');
        }
    });

    initApp();
});