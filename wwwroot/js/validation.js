// Career Path - Client Side Validation
// Soft, non-aggressive validation with progressive feedback

// Utility functions
const ValidationUtils = {
    // Debounce function to prevent excessive validation calls
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Show error message
    showError: (field, message) => {
        // Try to find asp-validation-for span first
        let errorSpan = document.querySelector(`[data-valmsg-for="${field.name}"]`);

        // If not found, try to find custom error span by field name
        if (!errorSpan) {
            errorSpan = field.parentElement.querySelector('.field-error');
        }

        if (errorSpan) {
            errorSpan.textContent = message;
            errorSpan.style.display = 'block';
            field.classList.add('input-validation-error', 'is-invalid');
            field.classList.remove('input-validation-valid');
        }
    },

    // Clear error message
    clearError: (field) => {
        // Try to find asp-validation-for span first
        let errorSpan = document.querySelector(`[data-valmsg-for="${field.name}"]`);

        // If not found, try to find custom error span by field name
        if (!errorSpan) {
            errorSpan = field.parentElement.querySelector('.field-error');
        }

        if (errorSpan) {
            errorSpan.textContent = '';
            errorSpan.style.display = 'none';
        }
        field.classList.remove('input-validation-error', 'is-invalid');
        field.classList.add('input-validation-valid');
    },

    // Check if field has been touched (blurred before)
    hasBeenTouched: (field) => {
        return field.dataset.touched === 'true';
    },

    // Mark field as touched
    markAsTouched: (field) => {
        field.dataset.touched = 'true';
    },

    // Check if field is currently showing error
    isShowingError: (field) => {
        // Try to find asp-validation-for span first
        let errorSpan = document.querySelector(`[data-valmsg-for="${field.name}"]`);

        // If not found, try to find custom error span by field name
        if (!errorSpan) {
            errorSpan = field.parentElement.querySelector('.field-error');
        }

        return errorSpan && errorSpan.style.display !== 'none' && errorSpan.textContent.trim() !== '';
    },

    // Scroll to first error field
    scrollToFirstError: (form) => {
        const firstError = form.querySelector('.input-validation-error, .is-invalid');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstError.focus();
            return true;
        }
        return false;
    },

    // Async email availability check
    checkEmailAvailability: async (email) => {
        // MOCK: The backend API /Auth/CheckEmailAvailability does not currently exist. 
        // Returning true by default to bypass 404 connection refused errors.
        return true;
    }
};

// Validation rules
const ValidationRules = {
    // Required field validation
    required: (field) => {
        const value = field.value.trim();
        const fieldName = field.name.toLowerCase();

        if (!value) {
            const messages = {
                'email': 'Please enter your email address.',
                'password': 'Please enter your password.',
                'confirmpassword': 'Please confirm your password.',
                'firstname': 'Please enter your first name.',
                'lastname': 'Please enter your last name.',
                'username': 'Please enter your username.',
                'companyname': 'Please enter your company name.',
                'phonenumber': 'Please enter your phone number.',
                'address': 'Please enter your address.'
            };

            return messages[fieldName] || `Please enter the ${field.name}.`;
        }
        return null;
    },

    // Email validation with smart checking
    email: (field) => {
        const value = field.value.trim();

        if (!value) return null; // Let required validator handle empty

        // If user hasn't typed @ yet, don't show format error
        if (!value.includes('@')) {
            return null;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            return 'Please enter a valid email (e.g. you@example.com).';
        }

        return null;
    },

    // Password validation with progressive rules
    password: (field) => {
        const value = field.value;

        if (!value) return null; // Let required validator handle empty

        // Rule 1: Minimum length
        if (value.length < 8) {
            return 'Password must be at least 8 characters.';
        }

        // Rule 2: Must contain number or symbol
        const hasNumberOrSymbol = /[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value);
        if (!hasNumberOrSymbol) {
            return 'Add at least one number or symbol to continue.';
        }

        return null;
    },

    // Password confirmation validation
    confirmPassword: (field, passwordField) => {
        const value = field.value;
        const passwordValue = passwordField ? passwordField.value : '';

        if (!value) return null; // Let required validator handle empty

        if (value !== passwordValue) {
            return 'Passwords do not match.';
        }

        return null;
    },

    // Name validation
    name: (field) => {
        const value = field.value.trim();

        if (!value) return null; // Let required validator handle empty

        if (value.length < 2) {
            return 'Name must be at least 2 characters.';
        }

        if (!/^[a-zA-Z\s'-]+$/.test(value)) {
            return 'Name can only contain letters, spaces, hyphens, and apostrophes.';
        }

        return null;
    },

    // Username validation
    username: (field) => {
        const value = field.value.trim();

        if (!value) return null; // Let required validator handle empty

        if (value.length < 3) {
            return 'Username must be at least 3 characters.';
        }

        if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
            return 'Username can only contain letters, numbers, hyphens, and underscores.';
        }

        return null;
    },

    // Phone number validation
    phone: (field) => {
        const value = field.value.trim();

        if (!value) return null; // Let required validator handle empty

        const phoneRegex = /^[\d\s\-\+\(\)]+$/;
        if (!phoneRegex.test(value)) {
            return 'Please enter a valid phone number.';
        }

        if (value.replace(/\D/g, '').length < 10) {
            return 'Phone number must have at least 10 digits.';
        }

        return null;
    }
};

// Form validation initializers
const FormValidation = {
    // Register form validation
    initRegisterValidation: () => {
        const form = document.getElementById('registerForm');
        if (!form) return;

        const emailField = form.querySelector('input[name="Email"]');
        const passwordField = form.querySelector('input[name="Password"]');
        const confirmPasswordField = form.querySelector('input[name="ConfirmPassword"]');
        const firstNameField = form.querySelector('input[name="FirstName"]');
        const lastNameField = form.querySelector('input[name="LastName"]');

        let emailCheckPromise = null;

        // Email validation
        const validateEmail = ValidationUtils.debounce(async () => {
            if (!ValidationUtils.hasBeenTouched(emailField) && !ValidationUtils.isShowingError(emailField)) return;

            // Check required
            const requiredError = ValidationRules.required(emailField);
            if (requiredError) {
                ValidationUtils.showError(emailField, requiredError);
                return;
            }

            // Check format
            const formatError = ValidationRules.email(emailField);
            if (formatError) {
                ValidationUtils.showError(emailField, formatError);
                return;
            }

            // Async availability check
            if (emailField.value.includes('@')) {
                ValidationUtils.showError(emailField, 'Checking availability...');

                if (emailCheckPromise) {
                    emailCheckPromise.abort();
                }

                const controller = new AbortController();
                emailCheckPromise = { controller, abort: () => controller.abort() };

                try {
                    const isAvailable = await ValidationUtils.checkEmailAvailability(emailField.value);
                    if (!isAvailable) {
                        ValidationUtils.showError(emailField, 'This email is already in use.');
                    } else {
                        ValidationUtils.clearError(emailField);
                    }
                } catch (error) {
                    if (error.name !== 'AbortError') {
                        ValidationUtils.clearError(emailField);
                    }
                }
            } else {
                ValidationUtils.clearError(emailField);
            }
        }, 300);

        // Password validation
        const validatePassword = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(passwordField) && !ValidationUtils.isShowingError(passwordField)) return;

            const error = ValidationRules.password(passwordField);
            if (error) {
                ValidationUtils.showError(passwordField, error);
            } else {
                ValidationUtils.clearError(passwordField);
            }

            // Re-validate confirm password if it has value
            if (confirmPasswordField.value) {
                validateConfirmPassword();
            }
        }, 300);

        // Confirm password validation
        const validateConfirmPassword = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(confirmPasswordField) && !ValidationUtils.isShowingError(confirmPasswordField)) return;

            const error = ValidationRules.confirmPassword(confirmPasswordField, passwordField);
            if (error) {
                ValidationUtils.showError(confirmPasswordField, error);
            } else {
                ValidationUtils.clearError(confirmPasswordField);
            }
        }, 300);

        // Name validation
        const validateFirstName = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(firstNameField) && !ValidationUtils.isShowingError(firstNameField)) return;

            const error = ValidationRules.name(firstNameField);
            if (error) {
                ValidationUtils.showError(firstNameField, error);
            } else {
                ValidationUtils.clearError(firstNameField);
            }
        }, 300);

        const validateLastName = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(lastNameField) && !ValidationUtils.isShowingError(lastNameField)) return;

            const error = ValidationRules.name(lastNameField);
            if (error) {
                ValidationUtils.showError(lastNameField, error);
            } else {
                ValidationUtils.clearError(lastNameField);
            }
        }, 300);

        // Event listeners
        emailField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(emailField);
            validateEmail();
        });

        emailField?.addEventListener('input', validateEmail);

        passwordField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(passwordField);
            validatePassword();
        });

        passwordField?.addEventListener('input', validatePassword);

        confirmPasswordField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(confirmPasswordField);
            validateConfirmPassword();
        });

        confirmPasswordField?.addEventListener('input', validateConfirmPassword);

        firstNameField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(firstNameField);
            validateFirstName();
        });

        firstNameField?.addEventListener('input', validateFirstName);

        lastNameField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(lastNameField);
            validateLastName();
        });

        lastNameField?.addEventListener('input', validateLastName);

        // Form submission
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Mark all fields as touched
            [emailField, passwordField, confirmPasswordField, firstNameField, lastNameField].forEach(field => {
                if (field) ValidationUtils.markAsTouched(field);
            });

            // Validate all fields
            validateEmail();
            validatePassword();
            validateConfirmPassword();
            validateFirstName();
            validateLastName();

            // Wait for async email check if in progress
            if (emailCheckPromise) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }

            // Check for errors
            if (form.querySelector('.input-validation-error')) {
                ValidationUtils.scrollToFirstError(form);
                return;
            }

            // Submit form
            form.submit();
        });
    },

    // Login form validation
    initLoginValidation: () => {
        const form = document.getElementById('loginForm');
        if (!form) return;

        const emailField = form.querySelector('input[name="Email"]');
        const passwordField = form.querySelector('input[name="Password"]');

        // Email validation
        const validateEmail = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(emailField) && !ValidationUtils.isShowingError(emailField)) return;

            // Check required
            const requiredError = ValidationRules.required(emailField);
            if (requiredError) {
                ValidationUtils.showError(emailField, requiredError);
                return;
            }

            // Check format (smart validation)
            const formatError = ValidationRules.email(emailField);
            if (formatError) {
                ValidationUtils.showError(emailField, formatError);
                return;
            }

            ValidationUtils.clearError(emailField);
        }, 300);

        // Password validation
        const validatePassword = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(passwordField) && !ValidationUtils.isShowingError(passwordField)) return;

            const error = ValidationRules.required(passwordField);
            if (error) {
                ValidationUtils.showError(passwordField, error);
            } else {
                ValidationUtils.clearError(passwordField);
            }
        }, 300);

        // Event listeners
        emailField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(emailField);
            validateEmail();
        });

        emailField?.addEventListener('input', validateEmail);

        passwordField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(passwordField);
            validatePassword();
        });

        passwordField?.addEventListener('input', validatePassword);

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Mark all fields as touched
            [emailField, passwordField].forEach(field => {
                if (field) ValidationUtils.markAsTouched(field);
            });

            // Validate all fields
            validateEmail();
            validatePassword();

            // Check for errors
            if (form.querySelector('.input-validation-error')) {
                ValidationUtils.scrollToFirstError(form);
                return;
            }

            // Submit form
            form.submit();
        });
    },

    // Company registration form validation
    initCompanyRegisterValidation: () => {
        const form = document.getElementById('companyRegisterForm');
        if (!form) return;

        const emailField = form.querySelector('input[name="Email"]');
        const passwordField = form.querySelector('input[name="Password"]');
        const confirmPasswordField = form.querySelector('input[name="ConfirmPassword"]');
        const companyNameField = form.querySelector('input[name="CompanyName"]');
        const phoneNumberField = form.querySelector('input[name="PhoneNumber"]');
        const addressField = form.querySelector('input[name="Address"]');

        let emailCheckPromise = null;

        // Email validation (same as register)
        const validateEmail = ValidationUtils.debounce(async () => {
            if (!ValidationUtils.hasBeenTouched(emailField) && !ValidationUtils.isShowingError(emailField)) return;

            const requiredError = ValidationRules.required(emailField);
            if (requiredError) {
                ValidationUtils.showError(emailField, requiredError);
                return;
            }

            const formatError = ValidationRules.email(emailField);
            if (formatError) {
                ValidationUtils.showError(emailField, formatError);
                return;
            }

            if (emailField.value.includes('@')) {
                ValidationUtils.showError(emailField, 'Checking availability...');

                if (emailCheckPromise) {
                    emailCheckPromise.abort();
                }

                const controller = new AbortController();
                emailCheckPromise = { controller, abort: () => controller.abort() };

                try {
                    const isAvailable = await ValidationUtils.checkEmailAvailability(emailField.value);
                    if (!isAvailable) {
                        ValidationUtils.showError(emailField, 'This email is already in use.');
                    } else {
                        ValidationUtils.clearError(emailField);
                    }
                } catch (error) {
                    if (error.name !== 'AbortError') {
                        ValidationUtils.clearError(emailField);
                    }
                }
            } else {
                ValidationUtils.clearError(emailField);
            }
        }, 300);

        // Password validation (same as register)
        const validatePassword = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(passwordField) && !ValidationUtils.isShowingError(passwordField)) return;

            const error = ValidationRules.password(passwordField);
            if (error) {
                ValidationUtils.showError(passwordField, error);
            } else {
                ValidationUtils.clearError(passwordField);
            }

            if (confirmPasswordField.value) {
                validateConfirmPassword();
            }
        }, 300);

        // Confirm password validation
        const validateConfirmPassword = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(confirmPasswordField) && !ValidationUtils.isShowingError(confirmPasswordField)) return;

            const error = ValidationRules.confirmPassword(confirmPasswordField, passwordField);
            if (error) {
                ValidationUtils.showError(confirmPasswordField, error);
            } else {
                ValidationUtils.clearError(confirmPasswordField);
            }
        }, 300);

        // Company name validation
        const validateCompanyName = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(companyNameField) && !ValidationUtils.isShowingError(companyNameField)) return;

            const error = ValidationRules.required(companyNameField);
            if (error) {
                ValidationUtils.showError(companyNameField, error);
            } else {
                ValidationUtils.clearError(companyNameField);
            }
        }, 300);

        // Phone number validation
        const validatePhoneNumber = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(phoneNumberField) && !ValidationUtils.isShowingError(phoneNumberField)) return;

            const error = ValidationRules.phone(phoneNumberField);
            if (error) {
                ValidationUtils.showError(phoneNumberField, error);
            } else {
                ValidationUtils.clearError(phoneNumberField);
            }
        }, 300);

        // Address validation
        const validateAddress = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(addressField) && !ValidationUtils.isShowingError(addressField)) return;

            const error = ValidationRules.required(addressField);
            if (error) {
                ValidationUtils.showError(addressField, error);
            } else {
                ValidationUtils.clearError(addressField);
            }
        }, 300);

        // Event listeners
        emailField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(emailField);
            validateEmail();
        });
        emailField?.addEventListener('input', validateEmail);

        passwordField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(passwordField);
            validatePassword();
        });
        passwordField?.addEventListener('input', validatePassword);

        confirmPasswordField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(confirmPasswordField);
            validateConfirmPassword();
        });
        confirmPasswordField?.addEventListener('input', validateConfirmPassword);

        companyNameField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(companyNameField);
            validateCompanyName();
        });
        companyNameField?.addEventListener('input', validateCompanyName);

        phoneNumberField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(phoneNumberField);
            validatePhoneNumber();
        });
        phoneNumberField?.addEventListener('input', validatePhoneNumber);

        addressField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(addressField);
            validateAddress();
        });
        addressField?.addEventListener('input', validateAddress);

        // Form submission
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Mark all fields as touched
            [emailField, passwordField, confirmPasswordField, companyNameField, phoneNumberField, addressField].forEach(field => {
                if (field) ValidationUtils.markAsTouched(field);
            });

            // Validate all fields
            validateEmail();
            validatePassword();
            validateConfirmPassword();
            validateCompanyName();
            validatePhoneNumber();
            validateAddress();

            // Wait for async email check if in progress
            if (emailCheckPromise) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }

            // Check for errors
            if (form.querySelector('.input-validation-error')) {
                ValidationUtils.scrollToFirstError(form);
                return;
            }

            // Submit form
            form.submit();
        });
    },

    // Edit basic info form validation
    initEditBasicInfoValidation: () => {
        const form = document.getElementById('editBasicInfoForm');
        if (!form) return;

        const firstNameField = form.querySelector('input[name="FirstName"]');
        const lastNameField = form.querySelector('input[name="LastName"]');
        const phoneNumberField = form.querySelector('input[name="PhoneNumber"]');

        // Name validation
        const validateFirstName = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(firstNameField) && !ValidationUtils.isShowingError(firstNameField)) return;

            const error = ValidationRules.name(firstNameField);
            if (error) {
                ValidationUtils.showError(firstNameField, error);
            } else {
                ValidationUtils.clearError(firstNameField);
            }
        }, 300);

        const validateLastName = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(lastNameField) && !ValidationUtils.isShowingError(lastNameField)) return;

            const error = ValidationRules.name(lastNameField);
            if (error) {
                ValidationUtils.showError(lastNameField, error);
            } else {
                ValidationUtils.clearError(lastNameField);
            }
        }, 300);

        // Phone number validation (optional)
        const validatePhoneNumber = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(phoneNumberField) && !ValidationUtils.isShowingError(phoneNumberField)) return;

            if (phoneNumberField.value.trim()) {
                const error = ValidationRules.phone(phoneNumberField);
                if (error) {
                    ValidationUtils.showError(phoneNumberField, error);
                } else {
                    ValidationUtils.clearError(phoneNumberField);
                }
            } else {
                ValidationUtils.clearError(phoneNumberField);
            }
        }, 300);

        // Event listeners
        firstNameField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(firstNameField);
            validateFirstName();
        });
        firstNameField?.addEventListener('input', validateFirstName);

        lastNameField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(lastNameField);
            validateLastName();
        });
        lastNameField?.addEventListener('input', validateLastName);

        phoneNumberField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(phoneNumberField);
            validatePhoneNumber();
        });
        phoneNumberField?.addEventListener('input', validatePhoneNumber);

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Mark all fields as touched
            [firstNameField, lastNameField, phoneNumberField].forEach(field => {
                if (field) ValidationUtils.markAsTouched(field);
            });

            // Validate all fields
            validateFirstName();
            validateLastName();
            validatePhoneNumber();

            // Check for errors
            if (form.querySelector('.input-validation-error, .is-invalid')) {
                ValidationUtils.scrollToFirstError(form);
                return;
            }

            // Submit form
            form.submit();
        });
    },

    // Forgot password form validation
    initForgotPasswordValidation: () => {
        const form = document.getElementById('forgotForm');
        if (!form) return;

        const emailField = form.querySelector('input[name="Email"]');

        // Email validation
        const validateEmail = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(emailField) && !ValidationUtils.isShowingError(emailField)) return;

            // Check required
            const requiredError = ValidationRules.required(emailField);
            if (requiredError) {
                ValidationUtils.showError(emailField, requiredError);
                return;
            }

            // Check format (smart validation)
            const formatError = ValidationRules.email(emailField);
            if (formatError) {
                ValidationUtils.showError(emailField, formatError);
                return;
            }

            ValidationUtils.clearError(emailField);
        }, 300);

        // Event listeners
        emailField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(emailField);
            validateEmail();
        });

        emailField?.addEventListener('input', validateEmail);

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Mark field as touched
            if (emailField) ValidationUtils.markAsTouched(emailField);

            // Validate field
            validateEmail();

            // Check for errors
            if (form.querySelector('.input-validation-error, .is-invalid')) {
                ValidationUtils.scrollToFirstError(form);
                return;
            }

            // Submit form
            form.submit();
        });
    },

    // Change password form validation
    initChangePasswordValidation: () => {
        const form = document.getElementById('changePasswordForm');
        if (!form) return;

        const currentPasswordField = form.querySelector('input[name="CurrentPassword"]');
        const newPasswordField = form.querySelector('input[name="NewPassword"]');
        const confirmNewPasswordField = form.querySelector('input[name="ConfirmNewPassword"]');

        // Current password validation
        const validateCurrentPassword = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(currentPasswordField) && !ValidationUtils.isShowingError(currentPasswordField)) return;

            const error = ValidationRules.required(currentPasswordField);
            if (error) {
                ValidationUtils.showError(currentPasswordField, 'Please enter your current password.');
            } else {
                ValidationUtils.clearError(currentPasswordField);
            }
        }, 300);

        // New password validation
        const validateNewPassword = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(newPasswordField) && !ValidationUtils.isShowingError(newPasswordField)) return;

            const error = ValidationRules.password(newPasswordField);
            if (error) {
                ValidationUtils.showError(newPasswordField, error);
            } else {
                ValidationUtils.clearError(newPasswordField);
            }

            if (confirmNewPasswordField.value) {
                validateConfirmNewPassword();
            }
        }, 300);

        // Confirm new password validation
        const validateConfirmNewPassword = ValidationUtils.debounce(() => {
            if (!ValidationUtils.hasBeenTouched(confirmNewPasswordField) && !ValidationUtils.isShowingError(confirmNewPasswordField)) return;

            const error = ValidationRules.confirmPassword(confirmNewPasswordField, newPasswordField);
            if (error) {
                ValidationUtils.showError(confirmNewPasswordField, error);
            } else {
                ValidationUtils.clearError(confirmNewPasswordField);
            }
        }, 300);

        // Event listeners
        currentPasswordField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(currentPasswordField);
            validateCurrentPassword();
        });
        currentPasswordField?.addEventListener('input', validateCurrentPassword);

        newPasswordField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(newPasswordField);
            validateNewPassword();
        });
        newPasswordField?.addEventListener('input', validateNewPassword);

        confirmNewPasswordField?.addEventListener('blur', () => {
            ValidationUtils.markAsTouched(confirmNewPasswordField);
            validateConfirmNewPassword();
        });
        confirmNewPasswordField?.addEventListener('input', validateConfirmNewPassword);

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Mark all fields as touched
            [currentPasswordField, newPasswordField, confirmNewPasswordField].forEach(field => {
                if (field) ValidationUtils.markAsTouched(field);
            });

            // Validate all fields
            validateCurrentPassword();
            validateNewPassword();
            validateConfirmNewPassword();

            // Check for errors
            if (form.querySelector('.input-validation-error')) {
                ValidationUtils.scrollToFirstError(form);
                return;
            }

            // Submit form
            form.submit();
        });
    }
};

// Auto-initialize validation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize based on page content
    if (document.getElementById('registerForm')) {
        FormValidation.initRegisterValidation();
    }
    if (document.getElementById('loginForm')) {
        FormValidation.initLoginValidation();
    }
    if (document.getElementById('companyRegisterForm')) {
        FormValidation.initCompanyRegisterValidation();
    }
    if (document.getElementById('editBasicInfoForm')) {
        FormValidation.initEditBasicInfoValidation();
    }
    if (document.getElementById('changePasswordForm')) {
        FormValidation.initChangePasswordValidation();
    }
    if (document.getElementById('forgotForm')) {
        FormValidation.initForgotPasswordValidation();
    }
});

// Export for manual initialization if needed
window.FormValidation = FormValidation;
