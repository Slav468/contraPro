// Підключення функціоналу "Чортоги Фрілансера"
import { addTouchAttr, addLoadedAttr, isMobile, FLS } from "@js/common/functions.js"
import { sliderManager } from "@components/layout/slider/slider.js"

import "./projectscontent.scss"

// Ініціалізація взаємодії мініатюр з основним зображенням
function initThumbnailsInteraction() {
	const projectBlocks = document.querySelectorAll('[data-fls-projectscontent] .projectscontent__body');

	projectBlocks.forEach((block, blockIndex) => {
		const thumbnailsContainer = block.querySelector('.projectscontent__thumbnails');
		const mainImageContainer = block.querySelector('.projectscontent__main-image');
		
		if (!thumbnailsContainer || !mainImageContainer) return;

		const sliderId = `projectsThumbnailsSlider-${blockIndex}`;
		const swiper = sliderManager.getSlider(sliderId);

		if (!swiper) {
			setTimeout(() => {
				const retrySwiper = sliderManager.getSlider(sliderId);
				if (retrySwiper) {
					bindThumbnailClicks(block, retrySwiper, mainImageContainer);
				}
			}, 500);
		} else {
			bindThumbnailClicks(block, swiper, mainImageContainer);
		}
	});
}

// Прив'язка обробників кліків до мініатюр
function bindThumbnailClicks(block, swiper, mainImageContainer) {
	const thumbnails = block.querySelectorAll('.projectscontent__thumb');
	const mainImage = mainImageContainer.querySelector('img');

	thumbnails.forEach((thumb, index) => {
		thumb.addEventListener('click', (e) => {
			e.preventDefault();
			swiper.slideTo(index);
			updateMainImage(thumb, mainImage);
		});
	});

	// Оновлення при зміні слайду
	swiper.on('slideChange', () => {
		const activeIndex = swiper.realIndex;
		const activeThumb = thumbnails[activeIndex];
		if (activeThumb) {
			updateMainImage(activeThumb, mainImage);
		}
	});
}

// Оновлення головного зображення
function updateMainImage(thumb, mainImage) {
	const thumbImg = thumb.querySelector('img');
	if (thumbImg && thumbImg.src) {
		mainImage.style.opacity = '0';
		setTimeout(() => {
			mainImage.src = thumbImg.src;
			mainImage.style.opacity = '1';
		}, 200);
	}
}

document.addEventListener('DOMContentLoaded', () => {
	setTimeout(initThumbnailsInteraction, 100);
});

export { initThumbnailsInteraction };
