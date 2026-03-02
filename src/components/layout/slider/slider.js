/*
Документація по роботі у шаблоні: 
Документація слайдера: https://swiperjs.com/
Сніппет(HTML): swiper
*/

// Підключаємо слайдер Swiper з node_modules
import Swiper from 'swiper';
import {
	Navigation,
	Pagination,
	Autoplay,
	EffectFade,
	Thumbs,
} from 'swiper/modules';

// Стилі Swiper
import './slider.scss';

// Конфигурация для всех слайдеров
const slidersConfig = {
	// Основной слайдер на главной
	'stagework-slider': {
		modules: [Navigation, Pagination, Autoplay],
		observer: true,
		observeParents: true,
		slidesPerView: 1,
		spaceBetween: 20,
		speed: 800,
		loop: false,
		autoplay: {
			delay: 5000,
			disableOnInteraction: false,
		},
		pagination: {
			el: '.default-pagination',
			type: 'progressbar',
			progressbarOpposite: false,
			clickable: false,
		},
		navigation: {
			prevEl: '.default-button-prev',
			nextEl: '.default-button-next',
		},
		// Инициализировать только на desktop
		initOn: 'mobile-tablet', // 'always', 'desktop', 'mobile', 'tablet'
	},

	// Слайдер этапов работы (карусель на мобильных)
	'stages-work': {
		modules: [Navigation],
		observer: true,
		observeParents: true,
		slidesPerView: 1,
		spaceBetween: 20,
		speed: 600,
		navigation: {
			prevEl: '.stages-button-prev',
			nextEl: '.stages-button-next',
		},
		// Инициализировать только на мобильных и планшетах
		initOn: 'mobile-tablet',
		breakpoints: {
			320: {
				slidesPerView: 1,
				spaceBetween: 15,
			},
			768: {
				slidesPerView: 2,
				spaceBetween: 20,
			},
			992: {
				slidesPerView: 3,
				spaceBetween: 20,
				enabled: false, // Отключаем слайдер на десктопе
			},
		},
		on: {
			init: function () {
				console.log('Stages slider initialized');
			},
		},
	},

	// Галерея продуктов
	'products-gallery': {
		modules: [Navigation, Thumbs],
		observer: true,
		observeParents: true,
		slidesPerView: 2,
		spaceBetween: 30,
		speed: 800,
		navigation: {
			prevEl: '.default-button-prev',
			nextEl: '.default-button-next',
		},
		// Всегда инициализировать
		initOn: 'always',
		breakpoints: {
			320: {
				slidesPerView: 1,
				spaceBetween: 10,
			},
			576: {
				slidesPerView: 2,
				spaceBetween: 15,
			},
			768: {
				slidesPerView: 3,
				spaceBetween: 20,
			},
			1200: {
				slidesPerView: 3,
				spaceBetween: 30,
			},
		},
	},

	// Слайдер отзывов
	testimonials: {
		modules: [Navigation, Pagination],
		observer: true,
		observeParents: true,
		slidesPerView: 1,
		spaceBetween: 30,
		speed: 700,
		loop: false,
		pagination: {
			el: '.default-pagination',
			type: 'progressbar',
			clickable: true,
		},
		navigation: {
			prevEl: '.default-button-prev',
			nextEl: '.default-button-next',
		},
		initOn: 'always',
		breakpoints: {
			320: {
				slidesPerView: 1,
				spaceBetween: 15,
			},
			768: {
				slidesPerView: 1,
				spaceBetween: 20,
			},
			1024: {
				slidesPerView: 1,
				spaceBetween: 30,
			},
		},
	},
	// Слайдер сфер применения
	'areas-application-slider': {
		modules: [Pagination],
		observer: true,
		observeParents: true,
		slidesPerView: 1,
		speed: 700,
		loop: false,
		pagination: {
			el: '.default-pagination',
			type: 'progressbar',
			progressbarOpposite: false,
			clickable: false,
		},
		initOn: 'always',
		breakpoints: {
			320: {
				slidesPerView: 1,
			},
			768: {
				slidesPerView: 2,
			},
			992: {
				slidesPerView: 3,
			},
		},
	},
	// Конфигурация для превью проектов (будет использоваться как шаблон)
	'projectsThumbnailsSlider': {
		modules: [Navigation, Pagination],
		observer: true,
		observeParents: true,
		slidesPerView: 3,
		spaceBetween: 10,
		speed: 700,
		loop: false,
		pagination: {
			el: '.default-pagination',
			type: 'progressbar',
			clickable: true,
		},
		navigation: {
			prevEl: '.default-button-prev',
			nextEl: '.default-button-next',
		},
		initOn: 'always',
		breakpoints: {
			320: {
				slidesPerView: 2,
				spaceBetween: 8,
			},
			768: {
				slidesPerView: 3,
				spaceBetween: 10,
			},
			1024: {
				slidesPerView: 3,
				spaceBetween: 15,
			},
		},
	},
};

// Утилиты для определения типа устройства
const DeviceChecker = {
	isMobile: () => window.innerWidth < 768,
	isTablet: () => window.innerWidth >= 768 && window.innerWidth < 992,
	isDesktop: () => window.innerWidth >= 992,

	checkDeviceType() {
		if (this.isMobile()) return 'mobile';
		if (this.isTablet()) return 'tablet';
		return 'desktop';
	},

	shouldInitialize(initOn) {
		switch (initOn) {
			case 'always':
				return true;
			case 'mobile':
				return this.isMobile();
			case 'tablet':
				return this.isTablet();
			case 'desktop':
				return this.isDesktop();
			case 'mobile-tablet':
				return this.isMobile() || this.isTablet();
			case 'tablet-desktop':
				return this.isTablet() || this.isDesktop();
			default:
				return true;
		}
	},
};

// Класс для управления слайдерами
class SliderManager {
	constructor() {
		this.sliders = new Map();
		this.initializedSliders = new Set();
	}

	// Инициализация конкретного слайдера
	initSlider(sliderElement, config, sliderId = null) {
		if (!sliderElement) {
			console.warn('Slider element not found');
			return null;
		}

		// Генерируем ID если не передан
		if (!sliderId) {
			sliderId = sliderElement.getAttribute('data-slider') || 
					   `slider-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
		}

		// Проверяем, нужно ли инициализировать на текущем устройстве
		if (!DeviceChecker.shouldInitialize(config.initOn || 'always')) {
			// Если слайдер уже был инициализирован и больше не нужен - уничтожаем
			if (this.sliders.has(sliderId)) {
				this.destroySlider(sliderId);
			}
			return null;
		}

		// Если слайдер уже инициализирован - пропускаем
		if (this.initializedSliders.has(sliderId)) {
			return this.sliders.get(sliderId);
		}

		try {
			// Находим элементы навигации и пагинации внутри этого слайдера
			const sliderContainer = sliderElement.closest('.projectscontent__info');
			let navigationConfig = config.navigation;
			let paginationConfig = config.pagination;
			
			// Ищем кнопки навигации внутри контейнера слайдера
			if (sliderContainer && config.navigation) {
				const prevEl = sliderContainer.querySelector('.default-button-prev');
				const nextEl = sliderContainer.querySelector('.default-button-next');
				
				if (prevEl && nextEl) {
					navigationConfig = {
						prevEl: prevEl,
						nextEl: nextEl
					};
				}
			}
			
			// Ищем пагинацию внутри контейнера слайдера
			if (sliderContainer && config.pagination) {
				const paginationEl = sliderContainer.querySelector('.default-pagination');
				
				if (paginationEl) {
					paginationConfig = {
						...config.pagination,
						el: paginationEl
					};
				}
			}

			// Создаем экземпляр Swiper
			const swiperInstance = new Swiper(sliderElement, {
				modules: config.modules || [],
				observer: config.observer || true,
				observeParents: config.observeParents || true,
				slidesPerView: config.slidesPerView || 1,
				spaceBetween: config.spaceBetween || 0,
				speed: config.speed || 800,
				loop: config.loop || false,
				autoplay: config.autoplay || false,
				pagination: paginationConfig || false,
				navigation: navigationConfig || false,
				breakpoints: config.breakpoints || undefined,
				on: config.on || {},

				// Дополнительные настройки
				...config.options,
			});

			// Сохраняем экземпляр
			this.sliders.set(sliderId, swiperInstance);
			this.initializedSliders.add(sliderId);

			console.log(
				`Slider "${sliderId}" initialized on ${DeviceChecker.checkDeviceType()}`
			);
			return swiperInstance;
		} catch (error) {
			console.error(`Error initializing slider "${sliderId}":`, error);
			return null;
		}
	}

	// Уничтожение слайдера
	destroySlider(sliderId) {
		if (this.sliders.has(sliderId)) {
			const swiperInstance = this.sliders.get(sliderId);
			if (swiperInstance && swiperInstance.destroy) {
				swiperInstance.destroy(true, true);
			}
			this.sliders.delete(sliderId);
			this.initializedSliders.delete(sliderId);
			console.log(`Slider "${sliderId}" destroyed`);
		}
	}

	// Инициализация всех слайдеров по data-slider атрибутам
	initAllSliders() {
		// Инициализируем слайдеры из конфига
		Object.entries(slidersConfig).forEach(([sliderId, config]) => {
			const sliderElements = document.querySelectorAll(`[data-slider="${sliderId}"]`);
			
			if (sliderElements.length > 0) {
				// Если есть несколько элементов с одинаковым data-slider, инициализируем каждый
				sliderElements.forEach((sliderElement, index) => {
					// Создаем уникальный ID для каждого слайдера
					const uniqueId = `${sliderId}-${index}`;
					this.initSlider(sliderElement, config, uniqueId);
				});
			}
		});
		
		// Также инициализируем проектные слайдеры
		this.initProjectThumbnailsSliders();
	}

	// Специальная инициализация для слайдеров превью проектов
	initProjectThumbnailsSliders() {
		const projectThumbnailsSliders = document.querySelectorAll('.projectscontent__thumbnails[data-slider]');
		
		if (projectThumbnailsSliders.length > 0) {
			projectThumbnailsSliders.forEach((sliderElement, index) => {
				const sliderId = `projectsThumbnailsSlider-${index}`;
				this.initSlider(sliderElement, slidersConfig['projectsThumbnailsSlider'], sliderId);
			});
		}
	}

	// Переинициализация при изменении размера окна
	handleResize() {
		// Сначала уничтожаем все слайдеры
		this.initializedSliders.forEach(sliderId => {
			this.destroySlider(sliderId);
		});
		
		// Затем инициализируем заново
		this.initAllSliders();
	}

	// Добавить новый слайдер динамически
	addSlider(sliderId, config) {
		slidersConfig[sliderId] = config;
		
		const sliderElements = document.querySelectorAll(`[data-slider="${sliderId}"]`);
		if (sliderElements.length > 0) {
			sliderElements.forEach((sliderElement, index) => {
				const uniqueId = `${sliderId}-${index}`;
				this.initSlider(sliderElement, config, uniqueId);
			});
		}
	}

	// Получить экземпляр слайдера
	getSlider(sliderId) {
		return this.sliders.get(sliderId);
	}
}

// Создаем глобальный экземпляр менеджера
const sliderManager = new SliderManager();

// Инициализация при загрузке страницы
function initSliders() {
	// Инициализируем все слайдеры
	sliderManager.initAllSliders();

	// Добавляем обработчик ресайза
	let resizeTimeout;
	window.addEventListener('resize', () => {
		clearTimeout(resizeTimeout);
		resizeTimeout = setTimeout(() => {
			sliderManager.handleResize();
		}, 250);
	});

	// Экспортируем менеджер для глобального доступа
	window.SliderManager = sliderManager;
}

// Запускаем инициализацию
document.addEventListener('DOMContentLoaded', function() {
	if (document.querySelector('[data-slider]')) {
		initSliders();
	}
});

// Экспорт для использования в других модулях
export { sliderManager, DeviceChecker };