document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const editBtn = document.getElementById('edit-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const profileForm = document.getElementById('profile-form');
    const actionButtons = document.getElementById('action-buttons');
    const changePhotoBtn = document.getElementById('change-photo-btn');
    
    const displayName = document.getElementById('display-name');
    const displayLocation = document.getElementById('display-location').querySelector('span');
    const profileAvatar = document.getElementById('profile-avatar');

    // Input Fields
    const inputs = {
        name: document.getElementById('p-name'),
        village: document.getElementById('p-village'),
        land: document.getElementById('p-land'),
        soil: document.getElementById('p-soil'),
        crops: document.getElementById('p-crops')
    };

    let isEditing = false;
    let currentUserUid = null;

    let savedProfile = {
        name: 'Farmer',
        village: 'Not Set',
        land: '',
        soil: '',
        crops: ''
    };

    // Firebase Auth State Listener
    if (!window.mockFirebase) {
        auth.onAuthStateChanged((user) => {
            if (user) {
                currentUserUid = user.uid;
                fetchProfileFromFirestore(user.uid, user.phoneNumber);
            }
        });
    } else {
        // Fallback for mock environment
        savedProfile = JSON.parse(localStorage.getItem('krishi_profile')) || savedProfile;
        loadProfile();
    }

    async function fetchProfileFromFirestore(uid, phoneNumber) {
        try {
            const docRef = db.collection('users').doc(uid);
            const docSnap = await docRef.get();
            
            if (docSnap.exists) {
                const data = docSnap.data();
                savedProfile.name = data.name || 'Farmer';
                savedProfile.village = data.city || data.village || 'Not Set';
                savedProfile.land = data.land || '';
                savedProfile.soil = data.soil || '';
                savedProfile.crops = data.crops || '';
            } else if (phoneNumber) {
                // User logged in with Phone, create a basic doc
                savedProfile.name = 'Farmer';
                savedProfile.village = 'Not Set';
            }
            loadProfile();
        } catch (error) {
            console.error("Error fetching profile:", error);
            loadProfile(); // Load defaults on error
        }
    }

    function loadProfile() {
        // Load into inputs
        inputs.name.value = savedProfile.name !== 'Farmer' ? savedProfile.name : '';
        inputs.village.value = savedProfile.village !== 'Not Set' ? savedProfile.village : '';
        inputs.land.value = savedProfile.land || '';
        inputs.soil.value = savedProfile.soil || '';
        inputs.crops.value = savedProfile.crops || '';

        updateHeaderDisplay();
    }

    function updateHeaderDisplay() {
        const nameToDisplay = savedProfile.name || 'Farmer';
        displayName.textContent = nameToDisplay;
        displayLocation.textContent = savedProfile.village || 'Not Set';
        
        // Update avatar API
        profileAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(nameToDisplay)}&background=2ecc71&color=fff&size=120`;
        
        // Update index.html welcome text via localstorage flag
        localStorage.setItem('krishi_farmer_name', nameToDisplay);
    }

    // Toggle Edit Mode
    function toggleEditMode(edit) {
        isEditing = edit;
        
        // Toggle disabled state of all inputs
        Object.values(inputs).forEach(input => {
            input.disabled = !isEditing;
            const wrapper = input.closest('.input-wrapper');
            if (isEditing) {
                wrapper.classList.add('active');
            } else {
                wrapper.classList.remove('active');
            }
        });

        // Toggle UI elements
        if (isEditing) {
            editBtn.classList.add('hidden');
            actionButtons.classList.remove('hidden');
            changePhotoBtn.classList.remove('hidden');
            inputs.name.focus();
        } else {
            editBtn.classList.remove('hidden');
            actionButtons.classList.add('hidden');
            changePhotoBtn.classList.add('hidden');
        }
    }

    // Event Listeners
    editBtn.addEventListener('click', () => toggleEditMode(true));

    cancelBtn.addEventListener('click', () => {
        loadProfile(); // Revert changes
        toggleEditMode(false);
    });

    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const saveBtn = document.getElementById('save-btn');
        saveBtn.textContent = 'Saving...';
        saveBtn.disabled = true;
        
        // Save to object
        savedProfile = {
            name: inputs.name.value.trim(),
            village: inputs.village.value.trim(),
            land: inputs.land.value,
            soil: inputs.soil.value,
            crops: inputs.crops.value.trim()
        };

        // Persist to local storage as backup
        localStorage.setItem('krishi_profile', JSON.stringify(savedProfile));

        // Persist to Firestore
        if (!window.mockFirebase && currentUserUid) {
            try {
                await db.collection('users').doc(currentUserUid).set({
                    name: savedProfile.name,
                    village: savedProfile.village,
                    land: savedProfile.land,
                    soil: savedProfile.soil,
                    crops: savedProfile.crops
                }, { merge: true });
            } catch (error) {
                console.error("Error saving profile to Firestore:", error);
            }
        }

        // Update UI
        updateHeaderDisplay();
        toggleEditMode(false);
        saveBtn.textContent = 'Save Changes';
        saveBtn.disabled = false;
        
        // Show success toast
        if (typeof showToast === 'function') {
            showToast('Profile updated successfully!');
        } else {
            alert('Profile updated successfully!');
        }
    });

    // Handle photo change click
    changePhotoBtn.addEventListener('click', () => {
        alert('Photo upload feature will be available in the next update.');
    });
});
