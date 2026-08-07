// ========================================
// THE PATH IS YOU — cinematic descent
// ========================================

const CONFIG = {
    airtableApiUrl: '/api/submit-form', // Vercel serverless function endpoint
    source: 'thepathisyou_next_edition'
};

// ========================================
// DOM ELEMENTS
// ========================================

const form = document.getElementById('audiobook-form');
const submitBtn = document.getElementById('submit-btn');
const successMessage = document.getElementById('success-message');
const stickyCta = document.getElementById('sticky-cta');

const emailInput = document.getElementById('email');
const firstNameInput = document.getElementById('firstName');
const commitmentInput = document.getElementById('commitment');

const emailError = document.getElementById('email-error');
const firstNameError = document.getElementById('firstName-error');
const commitmentError = document.getElementById('commitment-error');

// ========================================
// VALIDATION FUNCTIONS
// ========================================

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateRequired(value) {
    return value.trim().length > 0;
}

function showError(input, errorElement, message) {
    input.classList.add('error');
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

function hideError(input, errorElement) {
    input.classList.remove('error');
    errorElement.textContent = '';
    errorElement.classList.remove('show');
}

function validateForm() {
    let isValid = true;

    const emailValue = emailInput.value.trim();
    if (!validateRequired(emailValue)) {
        showError(emailInput, emailError, 'Email address is required');
        isValid = false;
    } else if (!validateEmail(emailValue)) {
        showError(emailInput, emailError, 'Please enter a valid email address');
        isValid = false;
    } else {
        hideError(emailInput, emailError);
    }

    const firstNameValue = firstNameInput.value.trim();
    if (!validateRequired(firstNameValue)) {
        showError(firstNameInput, firstNameError, 'First name is required');
        isValid = false;
    } else if (firstNameValue.length < 2) {
        showError(firstNameInput, firstNameError, 'First name must be at least 2 characters');
        isValid = false;
    } else {
        hideError(firstNameInput, firstNameError);
    }

    if (!commitmentInput.checked) {
        showError(commitmentInput, commitmentError, 'Please confirm to continue');
        isValid = false;
    } else {
        hideError(commitmentInput, commitmentError);
    }

    return isValid;
}

function checkFormCompletion() {
    const emailFilled = emailInput.value.trim().length > 0;
    const firstNameFilled = firstNameInput.value.trim().length > 0;
    const commitmentChecked = commitmentInput.checked;

    if (emailFilled && firstNameFilled && commitmentChecked) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('disabled');
    } else {
        submitBtn.disabled = true;
        submitBtn.classList.add('disabled');
    }
}

// Real-time validation
emailInput.addEventListener('blur', () => {
    const emailValue = emailInput.value.trim();
    if (emailValue && !validateEmail(emailValue)) {
        showError(emailInput, emailError, 'Please enter a valid email address');
    } else if (emailValue) {
        hideError(emailInput, emailError);
    }
});

firstNameInput.addEventListener('blur', () => {
    const firstNameValue = firstNameInput.value.trim();
    if (firstNameValue && firstNameValue.length < 2) {
        showError(firstNameInput, firstNameError, 'First name must be at least 2 characters');
    } else if (firstNameValue) {
        hideError(firstNameInput, firstNameError);
    }
});

emailInput.addEventListener('input', () => {
    hideError(emailInput, emailError);
    checkFormCompletion();
});

firstNameInput.addEventListener('input', () => {
    hideError(firstNameInput, firstNameError);
    checkFormCompletion();
});

commitmentInput.addEventListener('change', () => {
    hideError(commitmentInput, commitmentError);
    checkFormCompletion();
});

// ========================================
// FORM SUBMISSION
// ========================================

async function submitToAirtable(formData) {
    try {
        const response = await fetch(CONFIG.airtableApiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Server error: ${response.status}`);
        }

        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error('Submission error:', error);
        return { success: false, error: error.message };
    }
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) {
        return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('loading');

    const formData = {
        email: emailInput.value.trim(),
        firstName: firstNameInput.value.trim(),
        commitment: commitmentInput.checked,
        source: CONFIG.source,
        timestamp: new Date().toISOString(),
        website: document.getElementById('website').value // Honeypot field
    };

    const result = await submitToAirtable(formData);

    if (result.success) {
        form.style.display = 'none';
        successMessage.style.display = 'block';

        if (window.gtag) {
            window.gtag('event', 'conversion', {
                'event_category': 'Lead',
                'event_label': 'Waitlist Signup',
                'value': 1
            });
        }

        successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
        alert(`There was an error submitting your request: ${result.error}\n\nPlease try again or contact support.`);
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
    }
});

// ========================================
// THE LUMINOUS THREAD — draw on scroll
// ========================================

const threadPath = document.getElementById('thread-path');

function updateThread() {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (threadPath) {
        // Reveal a little ahead of the scroll so the tip leads the eye down.
        const draw = Math.min(1, progress * 1.08 + 0.06);
        threadPath.style.setProperty('--draw', draw.toFixed(4));
    }
}

// ========================================
// STICKY CTA BEHAVIOR (mobile)
// ========================================

function handleStickyCtaVisibility() {
    const bookSection = document.getElementById('s05');
    if (!bookSection) return;
    const rect = bookSection.getBoundingClientRect();
    const bookVisible = rect.top < window.innerHeight && rect.bottom > 0;

    if (window.scrollY > window.innerHeight && !bookVisible && window.innerWidth <= 768) {
        stickyCta.classList.add('visible');
    } else {
        stickyCta.classList.remove('visible');
    }
}

// ========================================
// SCROLL — throttled via rAF
// ========================================

let ticking = false;
window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            updateThread();
            handleStickyCtaVisibility();
            ticking = false;
        });
        ticking = true;
    }
});

// ========================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#' || targetId === '#privacy') return; // privacy handled by modal
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            e.preventDefault();
            const offsetTop = targetElement.getBoundingClientRect().top + window.pageYOffset;
            window.scrollTo({ top: offsetTop, behavior: 'smooth' });
        }
    });
});

// ========================================
// SCROLL REVEAL (Intersection Observer)
// ========================================

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ========================================
// PRIVACY POLICY MODAL
// ========================================

const privacyModal = document.getElementById('privacy-modal');
const modalOverlay = document.getElementById('modal-overlay');
const modalClose = document.getElementById('modal-close');
const privacyLinks = document.querySelectorAll('a[href="#privacy"]');

function openPrivacyModal(e) {
    e.preventDefault();
    privacyModal.classList.add('active');
    privacyModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closePrivacyModal() {
    privacyModal.classList.remove('active');
    privacyModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

privacyLinks.forEach(link => link.addEventListener('click', openPrivacyModal));
modalClose.addEventListener('click', closePrivacyModal);
modalOverlay.addEventListener('click', closePrivacyModal);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && privacyModal.classList.contains('active')) {
        closePrivacyModal();
    }
});

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    updateThread();
    handleStickyCtaVisibility();
    console.log('The Path Is You — cinematic descent initialized');
});

// ========================================
// ERROR HANDLING
// ========================================

window.addEventListener('error', (e) => console.error('Global error:', e.error));
window.addEventListener('unhandledrejection', (e) => console.error('Unhandled promise rejection:', e.reason));
