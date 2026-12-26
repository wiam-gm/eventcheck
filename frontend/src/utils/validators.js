const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  if (!email?.trim()) return 'Email address is required.';
  if (!EMAIL_REGEX.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(password, { minLength = 8 } = {}) {
  if (!password) return 'Password is required.';
  if (password.length < minLength) return `Password must be at least ${minLength} characters.`;
  return '';
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  if (!password) errors.password = 'Password is required.';
  return errors;
}

export function validateRegisterForm({ fullName, email, password, confirmPassword }) {
  const errors = {};
  if (!fullName?.trim() || fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  const pwdErr = validatePassword(password);
  if (pwdErr) errors.password = pwdErr;
  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function validateEventForm(values) {
  const errors = {};
  if (!values.title?.trim() || values.title.trim().length < 3) {
    errors.title = 'Event title must be at least 3 characters.';
  }
  if (!values.clubName?.trim()) {
    errors.clubName = 'Hosting club or association name is required.';
  }
  if (!values.description?.trim() || values.description.trim().length < 20) {
    errors.description = 'Description must be at least 20 characters.';
  }
  if (!values.category?.trim()) {
    errors.category = 'Select an event category.';
  }
  if (!values.date) {
    errors.date = 'Event date and start time are required.';
  }
  if (!values.location?.trim()) {
    errors.location = 'Venue / location is required.';
  }
  if (values.coverImage && !/^https?:\/\/.+/i.test(values.coverImage.trim())) {
    errors.coverImage = 'Cover image must be a valid http(s) URL.';
  }
  if (values.isOutdoor) {
    const lat = Number(values.latitude);
    const lon = Number(values.longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      errors.latitude = 'Enter a valid latitude (-90 to 90).';
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      errors.longitude = 'Enter a valid longitude (-180 to 180).';
    }
  }
  if (!Array.isArray(values.ticketCategories) || values.ticketCategories.length === 0) {
    errors.ticketCategories = 'Add at least one ticket category.';
  } else {
    const tierError = values.ticketCategories.find(
      (tier) => !tier.name?.trim() || Number(tier.quota) < 1 || Number(tier.price) < 0
    );
    if (tierError) {
      errors.ticketCategories =
        'Each category needs a name, quota of at least 1, and non-negative price.';
    }
  }
  return errors;
}
