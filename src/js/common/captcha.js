// Конфигурация Яндекс Смарт-капчи
// Ключ берётся из .env через vite.config.js define или указать тут
export const SITE_KEY = 'ysc1_GAUfrssqaPpUwXVQCANq7u3GKc8bXp8WUlLaAv2d9c984901';

let captchaToken = null;
let captchaWidgetId = null;

/**
 * Инициализация невидимой капчи (вызывается один раз при загрузке)
 */
export function initCaptcha() {
	if (!window.smartCaptcha || captchaWidgetId) {
		return;
	}

	// Создаём невидимый контейнер для капчи
	let container = document.getElementById('ysc-captcha-container');
	if (!container) {
		container = document.createElement('div');
		container.id = 'ysc-captcha-container';
		container.style.display = 'none';
		document.body.appendChild(container);
	}

	// Рендерим невидимую капчу
	captchaWidgetId = window.smartCaptcha.render('ysc-captcha-container', {
		sitekey: SITE_KEY,
		invisible: true,
		callback: handleCaptchaCallback,
		'expired-callback': handleCaptchaExpired,
		'error-callback': handleCaptchaError,
	});
}

/**
 * Функция для получения токена Яндекс Капчи
 * @param {string} action - Действие (например, 'submit')
 * @returns {Promise<string>} Токен капчи
 */
export async function getCaptchaToken(action = 'submit') {
	return new Promise((resolve, reject) => {
		if (!window.smartCaptcha) {
			reject(new Error('Яндекс капча не загружена'));
			return;
		}

		// Инициализируем капчу если нужно
		if (!captchaWidgetId) {
			initCaptcha();
		}

		try {
			// Выполняем капчу для получения токена
			window.smartCaptcha.execute(captchaWidgetId, {
				action: action,
			});

			// Ждём получения токена через callback
			const checkToken = setInterval(() => {
				if (captchaToken) {
					clearInterval(checkToken);
					resolve(captchaToken);
				}
			}, 100);

			// Таймаут на случай ошибки
			setTimeout(() => {
				clearInterval(checkToken);
				if (!captchaToken) {
					reject(new Error('Captcha timeout'));
				}
			}, 10000);
		} catch (error) {
			reject(error);
		}
	});
}

/**
 * Сброс токена капчи (вызывать после отправки формы)
 */
export function resetCaptcha() {
	captchaToken = null;
}

/**
 * Обработчик успешного получения токена
 * @param {string} token - Токен капчи
 */
function handleCaptchaCallback(token) {
	captchaToken = token;
	console.log('Captcha token received:', token);
}

/**
 * Обработчик истечения срока действия токена
 */
function handleCaptchaExpired() {
	captchaToken = null;
	console.log('Captcha token expired');
}

/**
 * Обработчик ошибок капчи
 * @param {Error} error - Ошибка
 */
function handleCaptchaError(error) {
	console.error('Captcha error:', error);
}
