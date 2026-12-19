// Підключення функціоналу "Чертоги Фрілансера"
import { gotoBlock, FLS } from '@js/common/functions.js';
// Підключення функціоналу модуля форм
import { formValidate } from '../_functions.js';

import './form.scss';

// ================== UNIVERSAL FORM HANDLER ==================

// ===============================
// SMARTCAPTCHA + AJAX FORM MODULE
// ===============================
(function () {
	let captchaInstance = null;
	let currentForm = null;

	// Инициализация капчи
	window.smartCaptchaInit = function () {
		captchaInstance = smartCaptcha.render('smartcaptcha-container', {
			sitekey: 'ysc1_GAUfrssqaPpUwXVQCANq7u3GKc8bXp8WUlLaAv2d9c984901',
			invisible: true,
			callback: onCaptchaSuccess,
		});
	};

	// Когда капча вернула токен
	function onCaptchaSuccess(token) {
		if (!currentForm) return;

		console.log('[SmartCaptcha]: Токен получен →', token);

		const formData = new FormData(currentForm);
		formData.append('smart-token', token);

		sendAjaxForm(currentForm, formData);

		smartCaptcha.reset(captchaInstance);
		currentForm = null;
	}

	// Перехват отправки форм
	document.addEventListener('submit', function (e) {
		const form = e.target.closest("form[data-fls-form='ajax']");
		if (!form) return;

		e.preventDefault();

		const needCaptcha = form.hasAttribute('data-fls-form-captcha');

		console.log('[Form]: Сабмит формы', form);
		console.log('[Form]: Ошибок валидации:', formValidate.getErrors(form));

		if (formValidate.getErrors(form) > 0) return;

		if (needCaptcha) {
			console.log('[SmartCaptcha]: Токена нет → запускаю проверку…');
			currentForm = form;
			smartCaptcha.execute(captchaInstance);
		} else {
			const formData = new FormData(form);
			sendAjaxForm(form, formData);
		}
	});

	// AJAX отправка
	async function sendAjaxForm(form, formData) {
		console.log('[Форма]: Отправляю AJAX…');

		const action = form.getAttribute('action');
		const method = form.getAttribute('method') || 'POST';

		try {
			const response = await fetch(action, {
				method: method.toUpperCase(),
				body: formData,
			});

			if (!response.ok) {
				console.error('[Форма]: Ошибка отправки:', response.status);
				return;
			}

			console.log('[Форма]: Успешно отправлено');

			// Очищаем
			formValidate.formClean(form);

			// Открываем попап
			if (window.flsPopup) {
				const popup = form.dataset.flsFormPopup;
				popup && window.flsPopup.open(popup);
			}

			// Событие
			document.dispatchEvent(new CustomEvent('formSent', { detail: { form } }));
		} catch (err) {
			console.error('[Форма]: Ошибка сети:', err);
		}
	}

	// Ждём загрузки капчи
	document.addEventListener('DOMContentLoaded', () => {
		if (window.smartCaptcha) smartCaptchaInit();
		else document.addEventListener('smartCaptchaReady', smartCaptchaInit);
	});
})();
