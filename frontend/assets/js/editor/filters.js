// ==========================================
// FILTER CONTROLS (Brightness, Contrast, Blur, Grayscale, Sharpen, Edge)
// ==========================================

import {
    uploadState,
    filterState,
    toggleFilterButton
} from './state.js';
import { showNotification } from '../utils/notifications.js';
import { processImageWithAPI } from '../services/api.js';
import {
    saveState,
    captureStateBeforeChange,
    commitStateChange
} from './history.js';

function updateSliderTrack(slider) {
    if (!slider) return;
    const min = Number(slider.min || 0);
    const max = Number(slider.max || 100);
    const val = Number(slider.value || 0);
    const pct = ((val - min) / (max - min)) * 100;
    const anchor = min < 0 ? ((0 - min) / (max - min)) * 100 : 0;
    slider.style.setProperty('--fill-start', `${Math.min(anchor, pct)}%`);
    slider.style.setProperty('--fill-end', `${Math.max(anchor, pct)}%`);
}

export function syncFilterUIFromState() {
    const sliderBrightness = document.getElementById('slider-brightness');
    const valBrightness = document.getElementById('val-brightness');
    const sliderContrast = document.getElementById('slider-contrast');
    const valContrast = document.getElementById('val-contrast');
    const sliderBlur = document.getElementById('slider-blur');
    const valBlur = document.getElementById('val-blur');

    const btnGrayscale = document.getElementById('btn-filter-grayscale');
    const btnSharpen = document.getElementById('btn-filter-sharpen');
    const btnEdge = document.getElementById('btn-filter-edge');
    const btnFaceBlur = document.getElementById('btn-filter-face-blur');
    const btnFaceBox = document.getElementById('btn-filter-face-box');
    const selectFaceBlurType = document.getElementById('select-face-blur-type');
    const sliderFaceBlur = document.getElementById('slider-face-blur');
    const valFaceBlur = document.getElementById('val-face-blur');
    const badgeFaces = document.getElementById('badge-faces-count');

    if (sliderBrightness && valBrightness) {
        sliderBrightness.value = filterState.brightness;
        valBrightness.textContent = String(filterState.brightness);
        updateSliderTrack(sliderBrightness);
    }
    if (sliderContrast && valContrast) {
        sliderContrast.value = filterState.contrast;
        valContrast.textContent = String(filterState.contrast);
        updateSliderTrack(sliderContrast);
    }
    if (sliderBlur && valBlur) {
        sliderBlur.value = filterState.blur;
        valBlur.textContent = `${filterState.blur}px`;
        updateSliderTrack(sliderBlur);
    }

    if (btnGrayscale) toggleFilterButton(btnGrayscale, filterState.grayscale);
    if (btnSharpen) toggleFilterButton(btnSharpen, filterState.sharpen);
    if (btnEdge) toggleFilterButton(btnEdge, filterState.edgeDetection);

    if (btnFaceBlur) toggleFilterButton(btnFaceBlur, filterState.faceBlur);
    if (btnFaceBox) toggleFilterButton(btnFaceBox, filterState.faceDetectBox);
    if (selectFaceBlurType) selectFaceBlurType.value = filterState.faceBlurType || 'gaussian';
    if (sliderFaceBlur && valFaceBlur) {
        sliderFaceBlur.value = filterState.faceBlurStrength || 30;
        valFaceBlur.textContent = `${filterState.faceBlurStrength || 30}%`;
        updateSliderTrack(sliderFaceBlur);
    }
    if (badgeFaces) {
        if ((filterState.faceBlur || filterState.faceDetectBox) && filterState.facesDetected >= 0) {
            badgeFaces.textContent = `${filterState.facesDetected} khuôn mặt`;
            badgeFaces.classList.remove('hidden');
        } else {
            badgeFaces.classList.add('hidden');
        }
    }
}

function bindFilterSlider(sliderId, labelId, stateKey, suffix = '', shouldProcess = () => true) {
    const slider = document.getElementById(sliderId);
    const label = document.getElementById(labelId);
    if (!slider || !label) return;

    updateSliderTrack(slider);

    slider.addEventListener('input', (e) => {
        if (!uploadState.file) return;
        // Ghi nhớ trạng thái ngay trước thay đổi đầu tiên (hỗ trợ cả kéo chuột, chạm và phím mũi tên)
        captureStateBeforeChange();
        filterState[stateKey] = Number(e.target.value);
        label.textContent = `${e.target.value}${suffix}`;
        updateSliderTrack(slider);
    });
    slider.addEventListener('change', () => {
        if (!uploadState.file) {
            showNotification('Vui lòng tải ảnh lên trước khi điều chỉnh bộ lọc!', 'warning');
            syncFilterUIFromState();
            return;
        }
        commitStateChange();
        if (shouldProcess()) {
            processImageWithAPI();
        }
    });
}

function bindFilterToggle(buttonId, stateKey) {
    const btn = document.getElementById(buttonId);
    if (!btn) return;

    btn.addEventListener('click', () => {
        if (!uploadState.file) {
            showNotification('Vui lòng tải ảnh lên trước khi áp dụng bộ lọc!', 'warning');
            return;
        }
        saveState();
        filterState[stateKey] = !filterState[stateKey];
        toggleFilterButton(btn, filterState[stateKey]);
        processImageWithAPI();
    });
}

export function initFilters() {
    bindFilterSlider('slider-brightness', 'val-brightness', 'brightness');
    bindFilterSlider('slider-contrast', 'val-contrast', 'contrast');
    bindFilterSlider('slider-blur', 'val-blur', 'blur', 'px');
    bindFilterSlider(
        'slider-face-blur',
        'val-face-blur',
        'faceBlurStrength',
        '%',
        () => filterState.faceBlur
    );

    bindFilterToggle('btn-filter-grayscale', 'grayscale');
    bindFilterToggle('btn-filter-sharpen', 'sharpen');
    bindFilterToggle('btn-filter-edge', 'edgeDetection');
    bindFilterToggle('btn-filter-face-blur', 'faceBlur');
    bindFilterToggle('btn-filter-face-box', 'faceDetectBox');

    const selectFaceBlurType = document.getElementById('select-face-blur-type');
    if (selectFaceBlurType) {
        selectFaceBlurType.addEventListener('change', (e) => {
            if (!uploadState.file) {
                filterState.faceBlurType = e.target.value;
                return;
            }
            saveState();
            filterState.faceBlurType = e.target.value;
            if (filterState.faceBlur) {
                processImageWithAPI();
            }
        });
    }
}
