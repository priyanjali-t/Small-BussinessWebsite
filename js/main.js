// Main JavaScript file for Beauty Haven Salon website

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    // Mobile Navigation Toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Set minimum date for booking form to today
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    // Contact Form Validation
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();
            
            // Reset errors
            clearErrors(['name', 'email', 'message']);
            
            let isValid = true;
            
            // Validate name
            if (!validateName(name)) {
                showError('name', 'Name must be at least 2 characters long');
                isValid = false;
            }
            
            // Validate email
            if (!validateEmail(email)) {
                showError('email', 'Please enter a valid email address');
                isValid = false;
            }
            
            // Validate message
            if (!validateMessage(message)) {
                showError('message', 'Message must be at least 10 characters long');
                isValid = false;
            }
            
            if (isValid) {
                // Submit form data to backend
                submitContactForm({ name, email, message });
            }
        });
    }

    // Booking Form Validation
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('booking-name').value.trim();
            const email = document.getElementById('booking-email').value.trim();
            const service = document.getElementById('service').value;
            const date = document.getElementById('date').value;
            const time = document.getElementById('time').value;
            const phone = document.getElementById('phone').value.trim();
            const notes = document.getElementById('notes').value.trim();
            
            // Reset errors
            clearErrors(['booking-name', 'booking-email', 'service', 'date', 'time']);
            
            let isValid = true;
            
            // Validate name
            if (!validateName(name)) {
                showError('booking-name', 'Name must be at least 2 characters long');
                isValid = false;
            }
            
            // Validate email
            if (!validateEmail(email)) {
                showError('booking-email', 'Please enter a valid email address');
                isValid = false;
            }
            
            // Validate service selection
            if (!service) {
                showError('service', 'Please select a service');
                isValid = false;
            }
            
            // Validate date
            if (!date) {
                showError('date', 'Please select a date');
                isValid = false;
            } else if (!validateFutureDate(date)) {
                showError('date', 'Please select a future date');
                isValid = false;
            }
            
            // Validate time
            if (!time) {
                showError('time', 'Please select a time');
                isValid = false;
            }
            
            if (isValid) {
                // Submit booking data to backend
                submitBookingForm({
                    name,
                    email,
                    service,
                    date,
                    time,
                    phone,
                    notes
                });
            }
        });
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Validation Functions
function validateName(name) {
    return name.length >= 2 && /^[a-zA-Z\s'-]+$/.test(name);
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validateMessage(message) {
    return message.length >= 10;
}

function validateFutureDate(dateString) {
    const selectedDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today;
}

// Error Handling Functions
function showError(fieldId, message) {
    const errorElement = document.getElementById(fieldId + '-error');
    if (errorElement) {
        errorElement.textContent = message;
    }
}

function clearErrors(fieldIds) {
    fieldIds.forEach(id => {
        const errorElement = document.getElementById(id + '-error');
        if (errorElement) {
            errorElement.textContent = '';
        }
    });
}

// Form Submission Functions
async function submitContactForm(data) {
    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            // Show success message
            showNotification('Thank you! Your message has been sent successfully.', 'success');
            document.getElementById('contactForm').reset();
        } else {
            throw new Error('Failed to send message');
        }
    } catch (error) {
        console.error('Error submitting contact form:', error);
        showNotification('Sorry, there was an error sending your message. Please try again.', 'error');
    }
}

async function submitBookingForm(data) {
    try {
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            // Show success message
            showNotification('Thank you! Your booking has been confirmed. We will contact you shortly.', 'success');
            document.getElementById('bookingForm').reset();
        } else {
            throw new Error('Failed to create booking');
        }
    } catch (error) {
        console.error('Error submitting booking form:', error);
        showNotification('Sorry, there was an error processing your booking. Please try again.', 'error');
    }
}

// Notification Function
function showNotification(message, type) {
    // Remove any existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Add styles for notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 20px',
        borderRadius: '5px',
        color: 'white',
        fontWeight: 'bold',
        zIndex: '10000',
        maxWidth: '400px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    });

    if (type === 'success') {
        notification.style.backgroundColor = '#28a745';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#dc3545';
    }

    // Add to page
    document.body.appendChild(notification);

    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);

    // Allow manual close
    notification.addEventListener('click', () => {
        notification.remove();
    });
}

// Utility function to format dates
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Utility function to format time
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    let hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minutes} ${ampm}`;
}