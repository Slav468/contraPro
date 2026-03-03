// Конфігурація reCAPTCHA
// Ключ береться з .env через vite.config.js define
export const RECAPTCHA_SITE_KEY = '6LeDT30sAAAAAHuTz8WkqQby3sAUeSBHz8qSomMu';

// Функція для отримання токена reCAPTCHA
export async function getRecaptchaToken(action = 'submit') {
	const token = await grecaptcha.execute(RECAPTCHA_SITE_KEY, {
		action: action,
	});
	return token;
}
