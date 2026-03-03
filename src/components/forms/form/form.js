// Підключення функціоналу "Чертоги Фрілансера"
import { gotoBlock, FLS } from '@js/common/functions.js';
// Підключення функціоналу модуля форм
import { formValidate } from '../_functions.js';
// Підключення функціоналу Яндекс Капчі
import { getCaptchaToken, resetCaptcha } from '@js/common/captcha.js';

import './form.scss';

function formInit() {
	// Відправлення форм
	function formSubmit() {
		const forms = document.forms;
		if (forms.length) {
			for (const form of forms) {
				// Прибираємо вбудовану валідацію
				!form.hasAttribute('data-fls-form-novalidate')
					? form.setAttribute('novalidate', true)
					: null;

				// Подія відправки
				form.addEventListener('submit', function (e) {
					const form = e.target;
					formSubmitAction(form, e);
				});
				// Подія очистки
				form.addEventListener('reset', function (e) {
					const form = e.target;
					formValidate.formClean(form);
					resetCaptcha();
				});
			}
		}
		async function formSubmitAction(form, e) {
			const error = formValidate.getErrors(form);
			if (error === 0) {
				if (form.dataset.flsForm === 'ajax') {
					// Якщо режим ajax
					e.preventDefault();
					const formAction = form.getAttribute('action')
						? form.getAttribute('action').trim()
						: '#';
					const formMethod = form.getAttribute('method')
						? form.getAttribute('method').trim()
						: 'GET';
					const formData = new FormData(form);

					// check captcha
					if (form.hasAttribute('data-fls-recaptcha')) {
						console.log('captcha');
						try {
							const token = await getCaptchaToken();
							formData.append('captchaToken', token);
							console.log('Captcha token added:', token);
						} catch (error) {
							console.error('Captcha error:', error);
							form.classList.remove('--sending');
							return;
						}
					}

					sendForm(form, formAction, formMethod, formData);
				} else if (form.dataset.flsForm === 'dev') {
					// Якщо режим розробки
					e.preventDefault();
					formSent(form);
				}
			} else {
				e.preventDefault();
				if (
					form.querySelector('.--form-error') &&
					form.hasAttribute('data-fls-form-gotoerr')
				) {
					const formGoToErrorClass = form.dataset.flsFormGotoerr
						? form.dataset.flsFormGotoerr
						: '.--form-error';
					gotoBlock(formGoToErrorClass);
				}
			}
		}

		async function sendForm(form, formAction, formMethod, formData) {
			form.classList.add('--sending');
			const response = await fetch(formAction, {
				method: formMethod,
				body: formData,
			});
			if (response.ok) {
				let responseResult = {};
				const contentType = response.headers.get('content-type');
				if (contentType && contentType.includes('application/json')) {
					try {
						responseResult = await response.json();
					} catch (e) {
						FLS('_FLS_FORM_AJAX_ERR: Invalid JSON response');
						responseResult = { raw: await response.text() };
					}
				} else {
					responseResult = { raw: await response.text() };
				}

				console.log(responseResult);
				form.classList.remove('--sending');
				formSent(form, responseResult);
			} else {
				FLS('_FLS_FORM_AJAX_ERR');
				form.classList.remove('--sending');
			}
		}
		// Дії після надсилання форми
		function formSent(form, responseResult = ``) {
			// Створюємо подію відправлення форми
			document.dispatchEvent(
				new CustomEvent('formSent', {
					detail: {
						form: form,
					},
				}),
			);
			// Показуємо попап, якщо підключено модуль попапів
			// та для форми вказано налаштування
			setTimeout(() => {
				if (window.flsPopup) {
					const popup = form.dataset.flsFormPopup;
					popup ? window.flsPopup.open(popup) : null;
				}
			}, 0);
			// Очищуємо форму
			formValidate.formClean(form);
			// Повідомляємо до консолі
			FLS(`_FLS_FORM_SEND`);
		}
	}
	// Робота із полями форми.
	function formFieldsInit() {
		document.body.addEventListener('focusin', function (e) {
			const targetElement = e.target;
			if (
				targetElement.tagName === 'INPUT' ||
				targetElement.tagName === 'TEXTAREA'
			) {
				if (!targetElement.hasAttribute('data-fls-form-nofocus')) {
					targetElement.classList.add('--form-focus');
					targetElement.parentElement.classList.add('--form-focus');
				}
				targetElement.hasAttribute('data-fls-form-validatenow')
					? formValidate.removeError(targetElement)
					: null;
			}
		});
		document.body.addEventListener('focusout', function (e) {
			const targetElement = e.target;
			if (
				targetElement.tagName === 'INPUT' ||
				targetElement.tagName === 'TEXTAREA'
			) {
				if (!targetElement.hasAttribute('data-fls-form-nofocus')) {
					targetElement.classList.remove('--form-focus');
					targetElement.parentElement.classList.remove('--form-focus');
				}
				// Миттєва валідація
				targetElement.hasAttribute('data-fls-form-validatenow')
					? formValidate.validateInput(targetElement)
					: null;
			}
		});
	}

	formSubmit();
	formFieldsInit();
}
document.querySelector('[data-fls-form]')
	? window.addEventListener('DOMContentLoaded', formInit)
	: null;
