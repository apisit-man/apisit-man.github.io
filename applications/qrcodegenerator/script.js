document.addEventListener('DOMContentLoaded', () => {
    'use strict';
    const isEn = document.documentElement.lang === 'en';

    // Enable full UTF-8 support (including Thai text) in qrcode-generator
    if (typeof qrcode === 'function' && qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) {
        qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    }

    const qrInput = document.getElementById('qr-input');
    const clearBtn = document.getElementById('clear-btn');
    const eccSelect = document.getElementById('ecc-select');
    const sizeSelect = document.getElementById('size-select');

    // Center Logo Controls
    const logoInput = document.getElementById('logo-input');
    const logoFileLabel = document.getElementById('logo-file-label');
    const removeLogoBtn = document.getElementById('remove-logo-btn');
    const logoSizeSelect = document.getElementById('logo-size-select');
    const logoShapeSelect = document.getElementById('logo-shape-select');

    const qrcodeContainer = document.getElementById('qrcode-container');
    const qrPlaceholder = document.getElementById('qr-placeholder');
    const qrPreviewCanvas = document.getElementById('qr-preview');

    const statusBox = document.getElementById('status-box');
    const statusIcon = document.getElementById('status-icon');
    const statusMessage = document.getElementById('status-message');
    const densityBadge = document.getElementById('density-badge');

    const statVersion = document.getElementById('stat-version');
    const statModules = document.getElementById('stat-modules');
    const statBytes = document.getElementById('stat-bytes');
    const statSummary = document.getElementById('stat-summary');

    const downloadPngBtn = document.getElementById('download-png-btn');
    const downloadSvgBtn = document.getElementById('download-svg-btn');
    const copyPngBtn = document.getElementById('copy-png-btn');
    const copyBtnText = document.getElementById('copy-btn-text');

    const projectorBtn = document.getElementById('projector-btn');
    const projectorModal = document.getElementById('projector-modal');
    const projectorCanvas = document.getElementById('projector-canvas');
    const projectorCaption = document.getElementById('projector-caption');
    const closeProjectorBtn = document.getElementById('close-projector-btn');

    const themeToggleBtn = document.getElementById('theme-toggle');

    let matrix = null;
    let logoImage = null;      // HTMLImageElement when user uploads a logo
    let logoDataUrl = null;    // Base64 Data URL for embedding into SVG export
    let mockLogoImage = null;  // Mock "LOGO" badge image for sample preview

    // Generate a clean SVG Data URL for the mock "LOGO" center badge
    const mockLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
            <linearGradient id="mockGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#7c3aed"/>
                <stop offset="100%" stop-color="#4f46e5"/>
            </linearGradient>
        </defs>
        <rect x="10" y="10" width="180" height="180" rx="36" fill="url(#mockGrad)"/>
        <rect x="20" y="20" width="160" height="160" rx="28" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="12 8" opacity="0.65"/>
        <text x="100" y="116" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="800" font-size="46" fill="#ffffff" text-anchor="middle" letter-spacing="2">LOGO</text>
    </svg>`;
    const mockLogoDataUrl = 'data:image/svg+xml;utf8,' + encodeURIComponent(mockLogoSvg);

    /**
     * Calculate the central logo exclusion zone in module coordinates (0..n-1)
     * so we don't draw half-cut dark modules behind the logo.
     */
    function getLogoModuleZone(n, activeLogoImg) {
        const img = activeLogoImg !== undefined ? activeLogoImg : logoImage;
        if (!img) return null;
        const ratio = Number(logoSizeSelect.value) || 0.21;
        // Ensure an odd number of modules centered on the grid so it aligns symmetrically
        let span = Math.round(n * ratio);
        if (span % 2 !== n % 2) span += 1;
        span = Math.max(3, Math.min(span, Math.floor(n * 0.30)));

        const start = Math.floor((n - span) / 2);
        const end = start + span - 1;
        return { start, end, span, ratio };
    }

    /**
     * Helper to draw a rounded rectangle path on a 2D canvas context
     */
    function traceRoundedRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    /**
     * Draw pixel-snapped QR code onto a canvas with a 4-module standard quiet zone,
     * plus optional high-resolution center logo badge.
     */
    function drawQRToCanvas(canvas, px, overrideLogoImg) {
        if (!matrix || !canvas) return;
        const activeLogo = overrideLogoImg !== undefined ? overrideLogoImg : logoImage;
        canvas.width = px;
        canvas.height = px;
        const ctx = canvas.getContext('2d');

        // Pure white quiet zone & background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, px, px);

        const n = matrix.getModuleCount();
        const totalModules = n + 8; // 4-module quiet zone on each side
        const unit = px / totalModules;
        const zone = getLogoModuleZone(n, activeLogo);

        // High-contrast dark modules (skipping modules inside the logo safe zone)
        ctx.fillStyle = '#111111';
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                if (zone && r >= zone.start && r <= zone.end && c >= zone.start && c <= zone.end) {
                    continue;
                }
                if (matrix.isDark(r, c)) {
                    const x0 = Math.round((c + 4) * unit);
                    const x1 = Math.round((c + 5) * unit);
                    const y0 = Math.round((r + 4) * unit);
                    const y1 = Math.round((r + 5) * unit);
                    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
                }
            }
        }

        // Draw optional center logo with a clean white protective frame
        if (activeLogo && zone) {
            const boxX = Math.round((zone.start + 4) * unit);
            const boxY = Math.round((zone.start + 4) * unit);
            const boxSize = Math.round((zone.end + 5) * unit) - boxX;
            const shape = logoShapeSelect.value || 'rounded';

            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = Math.max(1, Math.round(px * 0.003));

            if (shape === 'circle') {
                const cx = boxX + boxSize / 2;
                const cy = boxY + boxSize / 2;
                ctx.beginPath();
                ctx.arc(cx, cy, boxSize / 2, 0, Math.PI * 2);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.clip();
            } else if (shape === 'rounded') {
                const r = Math.round(boxSize * 0.18);
                traceRoundedRect(ctx, boxX, boxY, boxSize, boxSize, r);
                ctx.fill();
                ctx.stroke();
                ctx.clip();
            } else {
                ctx.fillRect(boxX, boxY, boxSize, boxSize);
                ctx.strokeRect(boxX, boxY, boxSize, boxSize);
                ctx.beginPath();
                ctx.rect(boxX, boxY, boxSize, boxSize);
                ctx.clip();
            }

            // Inner margin so the logo doesn't touch the dark modules
            const pad = Math.max(2, Math.round(unit * 0.65));
            const availW = boxSize - pad * 2;
            const availH = boxSize - pad * 2;

            // Preserve aspect ratio (object-fit: contain)
            const imgW = activeLogo.naturalWidth || activeLogo.width || 1;
            const imgH = activeLogo.naturalHeight || activeLogo.height || 1;
            const scale = Math.min(availW / imgW, availH / imgH);
            const drawW = imgW * scale;
            const drawH = imgH * scale;
            const drawX = boxX + (boxSize - drawW) / 2;
            const drawY = boxY + (boxSize - drawH) / 2;

            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(activeLogo, drawX, drawY, drawW, drawH);
            ctx.restore();
        }
    }

    function setStatus(type, icon, message) {
        statusIcon.textContent = icon;
        statusMessage.textContent = message;

        statusBox.className = 'mb-6 rounded-xl p-3.5 text-xs sm:text-sm border transition-all flex items-start gap-2.5 ';
        if (type === 'ok') {
            statusBox.className += 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300';
        } else if (type === 'warn') {
            statusBox.className += 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300';
        } else {
            statusBox.className += 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-300';
        }
    }

    function setDensityBadge(level) {
        densityBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-semibold border ';
        if (level === 'low') {
            densityBadge.textContent = isEn ? 'Low Density • Easy Scan' : 'ความหนาแน่นต่ำ • สแกนไกลดีเยี่ยม';
            densityBadge.className += 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-800';
        } else if (level === 'medium') {
            densityBadge.textContent = isEn ? 'Medium Density' : 'ความหนาแน่นปานกลาง';
            densityBadge.className += 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300/60 dark:border-amber-800';
        } else if (level === 'high') {
            densityBadge.textContent = isEn ? 'High Density • Shorten URL' : 'ความหนาแน่นสูง • ควรย่อลิงก์';
            densityBadge.className += 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300/60 dark:border-rose-800';
        } else if (level === 'sample') {
            densityBadge.textContent = isEn ? 'Sample Preview' : 'ภาพจำลองตัวอย่าง';
            densityBadge.className += 'bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border-brand-300/60 dark:border-brand-800';
        } else {
            densityBadge.textContent = isEn ? 'Waiting' : 'รอข้อมูล';
            densityBadge.className += 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700';
        }
    }

    function setControlsEnabled(enabled) {
        downloadPngBtn.disabled = !enabled;
        downloadSvgBtn.disabled = !enabled;
        copyPngBtn.disabled = !enabled;
        projectorBtn.disabled = !enabled;
    }

    function makeQR() {
        const rawData = qrInput.value;
        const trimmedData = rawData.trim();
        const isSample = trimmedData.length === 0;
        const data = isSample ? 'https://example.com' : trimmedData;
        const activeLogo = logoImage || (isSample ? mockLogoImage : null);

        clearBtn.style.display = rawData.length > 0 ? 'inline-flex' : 'none';

        try {
            if (typeof qrcode !== 'function') {
                throw new Error(isEn ? 'Failed to load QR library. Check your internet connection.' : 'โหลดไลบรารีสร้าง QR ไม่สำเร็จ โปรดตรวจสอบการเชื่อมต่ออินเทอร์เน็ต');
            }

            // TypeNumber 0 = auto-select minimum QR version (1..40)
            // When rendering the mock sample with "LOGO", use ECC 'H' so the center badge is crisp and scannable
            const ecc = isSample ? 'H' : (eccSelect.value || 'M');
            const qr = qrcode(0, ecc);
            qr.addData(data, 'Byte');
            qr.make();
            matrix = qr;

            // Update container UI
            qrcodeContainer.classList.remove('border-dashed', 'border-slate-300', 'dark:border-slate-700');
            qrcodeContainer.classList.add('active', 'border-solid', 'border-brand-500/60');
            qrPlaceholder.style.display = 'none';
            qrPreviewCanvas.style.display = 'block';

            // Render crisp 512x512 preview
            drawQRToCanvas(qrPreviewCanvas, 512, activeLogo);
            setControlsEnabled(true);

            // Compute diagnostics
            const n = qr.getModuleCount();
            const version = (n - 17) / 4;
            const utf8Bytes = new TextEncoder().encode(data).length;

            statVersion.textContent = `V${version}`;
            statModules.textContent = `${n} × ${n}`;
            statBytes.textContent = `${utf8Bytes} B`;

            if (isSample) {
                setDensityBadge('sample');
                statSummary.textContent = isEn ? `Sample Preview (${n}×${n} modules with "LOGO") • Type your URL above` : `ตัวอย่างจำลอง QR Code (${n}×${n} โมดูล พร้อมโลโก้จำลอง "LOGO") • พิมพ์ลิงก์ของคุณเพื่อสร้างจริง`;
                setStatus('ok', '✨', isEn ? 'Showing Sample QR Code (with center LOGO badge) — enter your URL or text above.' : 'แสดงตัวอย่างจำลอง QR Code (พร้อมโลโก้ LOGO ตรงกลาง) — พิมพ์ลิงก์ URL หรือข้อความของคุณในช่องด้านบนได้เลย');
                return;
            }

            statSummary.textContent = isEn ? `Grid ${n}×${n} + 4-module quiet zone • ECC ${ecc}${logoImage ? ' • Center Logo' : ''}` : `ตาราง ${n}×${n} โมดูล + ขอบขาว 4 โมดูล • ECC ระดับ ${ecc}${logoImage ? ' • มีโลโก้ตรงกลาง' : ''}`;

            // Check if logo is used with low ECC (L or M)
            if (logoImage && (ecc === 'L' || ecc === 'M')) {
                setDensityBadge(n <= 29 ? 'low' : n <= 41 ? 'medium' : 'high');
                setStatus(
                    'warn',
                    '⚠️',
                    isEn ? `Center logo with ECC ${ecc} may reduce scan reliability. Switch to ECC H (30%) or Q (25%).` : `คุณใส่โลโก้ตรงกลางแต่เลือก ECC ระดับ ${ecc} ซึ่งอาจทำให้สแกนติดยาก แนะนำให้เปลี่ยนระดับ ECC เป็น H (30%) หรือ Q (25%)`
                );
                return;
            }

            if (n <= 29) {
                setDensityBadge('low');
                setStatus('ok', '✅', isEn ? 'Large, crisp modules — easy to scan from both close and far distances (never expires).' : 'เม็ด QR มีขนาดใหญ่และโปร่ง สแกนติดง่ายมากทั้งระยะใกล้และระยะไกล (ใช้ได้ตลอดไม่หมดอายุ)');
            } else if (n <= 41) {
                setDensityBadge('medium');
                setStatus('ok', '👍', isEn ? 'Medium density — scans reliably. Enlarge on presentation slides for large rooms.' : 'ความหนาแน่นปานกลาง สแกนได้ดี แนะนำให้ขยายภาพ QR บนสไลด์ให้ใหญ่ชัดเจนเมื่อใช้ในห้องประชุม');
            } else {
                setDensityBadge('high');
                const tipEcc = (!logoImage && ecc !== 'L') ? (isEn ? ' or switch ECC to M / L' : ' หรือปรับ ECC เป็นระดับ M / L') : '';
                setStatus('warn', '⚠️', isEn ? `Long payload (${utf8Bytes} bytes, ${n}×${n} grid). Consider shortening the URL${tipEcc} for better distance scanning.` : `ข้อมูลค่อนข้างยาว (${utf8Bytes} bytes, ตาราง ${n}×${n}) เม็ด QR มีความถี่สูง แนะนำให้ใช้ลิงก์สั้นลง${tipEcc} เพื่อให้สแกนจากระยะไกลง่ายขึ้น`);
            }
        } catch (err) {
            matrix = null;
            setControlsEnabled(false);
            setDensityBadge('idle');
            setStatus('error', '❌', err.message || (isEn ? 'Unable to generate QR Code (data exceeds max capacity).' : 'ไม่สามารถสร้าง QR Code ได้ (ข้อมูลอาจยาวเกินความจุสูงสุด)'));
        }
    }

    function saveBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function getActiveLogoImage() {
        const isSample = qrInput.value.trim().length === 0;
        return logoImage || (isSample ? mockLogoImage : null);
    }

    function getActiveLogoDataUrl() {
        const isSample = qrInput.value.trim().length === 0;
        return logoDataUrl || (isSample ? mockLogoDataUrl : null);
    }

    function buildSVGString() {
        if (!matrix) return '';
        const n = matrix.getModuleCount();
        const total = n + 8;
        const activeLogo = getActiveLogoImage();
        const activeDataUrl = getActiveLogoDataUrl();
        const zone = getLogoModuleZone(n, activeLogo);

        let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}">`;
        out += `<rect width="100%" height="100%" fill="#ffffff"/>`;
        out += `<g fill="#111111" shape-rendering="crispEdges">`;
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                if (zone && r >= zone.start && r <= zone.end && c >= zone.start && c <= zone.end) {
                    continue;
                }
                if (matrix.isDark(r, c)) {
                    out += `<rect x="${c + 4}" y="${r + 4}" width="1" height="1"/>`;
                }
            }
        }
        out += `</g>`;

        // Embed optional logo in SVG
        if (activeLogo && activeDataUrl && zone) {
            const boxX = zone.start + 4;
            const boxY = zone.start + 4;
            const boxSize = zone.span;
            const pad = 0.65;
            const imgX = boxX + pad;
            const imgY = boxY + pad;
            const imgSize = Math.max(1, boxSize - pad * 2);
            const shape = logoShapeSelect.value || 'rounded';

            if (shape === 'circle') {
                const cx = boxX + boxSize / 2;
                const cy = boxY + boxSize / 2;
                const r = boxSize / 2;
                out += `<defs><clipPath id="logoClip"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>`;
                out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.12"/>`;
            } else if (shape === 'rounded') {
                const rx = (boxSize * 0.18).toFixed(2);
                out += `<defs><clipPath id="logoClip"><rect x="${boxX}" y="${boxY}" width="${boxSize}" height="${boxSize}" rx="${rx}"/></clipPath></defs>`;
                out += `<rect x="${boxX}" y="${boxY}" width="${boxSize}" height="${boxSize}" rx="${rx}" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.12"/>`;
            } else {
                out += `<defs><clipPath id="logoClip"><rect x="${boxX}" y="${boxY}" width="${boxSize}" height="${boxSize}"/></clipPath></defs>`;
                out += `<rect x="${boxX}" y="${boxY}" width="${boxSize}" height="${boxSize}" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.12"/>`;
            }
            out += `<image href="${activeDataUrl}" x="${imgX}" y="${imgY}" width="${imgSize}" height="${imgSize}" preserveAspectRatio="xMidYMid meet" clip-path="url(#logoClip)"/>`;
        }

        out += `</svg>`;
        return out;
    }

    // Handle Center Logo Upload
    logoInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (ev) => {
            const dataUrl = ev.target.result;
            const img = new Image();
            img.onload = () => {
                logoImage = img;
                logoDataUrl = dataUrl;
                logoFileLabel.textContent = file.name;
                removeLogoBtn.style.display = 'inline-flex';
                logoSizeSelect.disabled = false;
                logoShapeSelect.disabled = false;

                // Automatically switch ECC to H so the QR remains reliable with a center logo
                if (eccSelect.value === 'L' || eccSelect.value === 'M') {
                    eccSelect.value = 'H';
                }
                makeQR();
            };
            img.onerror = () => {
                setStatus('error', '❌', isEn ? 'Could not read image file. Please select PNG, JPG, or SVG.' : 'ไม่สามารถอ่านไฟล์รูปภาพโลโก้ได้ กรุณาเลือกไฟล์ PNG, JPG หรือ SVG');
            };
            img.src = dataUrl;
        };
        reader.readAsDataURL(file);
    });

    removeLogoBtn.addEventListener('click', () => {
        logoImage = null;
        logoDataUrl = null;
        logoInput.value = '';
        logoFileLabel.textContent = isEn ? 'Choose Logo Image...' : 'เลือกรูปโลโก้จากเครื่อง...';
        removeLogoBtn.style.display = 'none';
        logoSizeSelect.disabled = true;
        logoShapeSelect.disabled = true;

        // Return ECC to M (balanced default for distance scanning) when logo is removed
        if (eccSelect.value === 'H') {
            eccSelect.value = 'M';
        }
        makeQR();
    });

    logoSizeSelect.addEventListener('change', () => {
        if (Number(logoSizeSelect.value) >= 0.25 && eccSelect.value !== 'H') {
            eccSelect.value = 'H';
        }
        makeQR();
    });

    logoShapeSelect.addEventListener('change', makeQR);

    // Input & Settings Listeners
    qrInput.addEventListener('input', makeQR);
    eccSelect.addEventListener('change', makeQR);
    sizeSelect.addEventListener('change', () => {
        if (matrix) drawQRToCanvas(qrPreviewCanvas, 512, getActiveLogoImage());
    });

    clearBtn.addEventListener('click', () => {
        qrInput.value = '';
        qrInput.focus();
        makeQR();
    });

    downloadPngBtn.addEventListener('click', () => {
        if (!matrix) return;
        const targetPx = Number(sizeSelect.value) || 1024;
        const exportCanvas = document.createElement('canvas');
        drawQRToCanvas(exportCanvas, targetPx, getActiveLogoImage());
        exportCanvas.toBlob((blob) => {
            if (blob) saveBlob(blob, `qrcode-${targetPx}px.png`);
        }, 'image/png');
    });

    downloadSvgBtn.addEventListener('click', () => {
        if (!matrix) return;
        const svgStr = buildSVGString();
        const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        saveBlob(blob, 'qrcode-vector.svg');
    });

    copyPngBtn.addEventListener('click', async () => {
        if (!matrix) return;
        try {
            const targetPx = Number(sizeSelect.value) || 1024;
            const exportCanvas = document.createElement('canvas');
            drawQRToCanvas(exportCanvas, targetPx, getActiveLogoImage());
            const blob = await new Promise((resolve) => exportCanvas.toBlob(resolve, 'image/png'));
            if (blob && navigator.clipboard && window.ClipboardItem) {
                await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                const originalText = copyBtnText.textContent;
                copyBtnText.textContent = isEn ? 'Copied! ✓' : 'คัดลอกสำเร็จ! ✓';
                setTimeout(() => {
                    copyBtnText.textContent = originalText;
                }, 1800);
            } else {
                throw new Error('Clipboard API not supported');
            }
        } catch (_) {
            setStatus('warn', 'ℹ️', isEn ? 'Direct image copy is not supported in this browser. Use "Download PNG" instead.' : 'เบราว์เซอร์นี้ไม่รองรับการคัดลอกภาพโดยตรง กรุณากดปุ่ม "ดาวน์โหลด PNG" แทน');
        }
    });

    // Fullscreen Projector Modal
    function openProjectorModal() {
        if (!matrix) return;
        drawQRToCanvas(projectorCanvas, 1024, getActiveLogoImage());
        projectorCaption.textContent = qrInput.value.trim() || (isEn ? 'Sample QR Code (https://example.com)' : 'ตัวอย่างจำลอง QR Code (https://example.com)');
        projectorModal.classList.remove('hidden');
        projectorModal.classList.add('flex');
    }

    function closeProjectorModal() {
        projectorModal.classList.add('hidden');
        projectorModal.classList.remove('flex');
    }

    projectorBtn.addEventListener('click', openProjectorModal);
    closeProjectorBtn.addEventListener('click', closeProjectorModal);
    projectorModal.addEventListener('click', (e) => {
        if (e.target === projectorModal) closeProjectorModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !projectorModal.classList.contains('hidden')) {
            closeProjectorModal();
        }
    });

    // Theme Toggle
    themeToggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });

    // Check URL parameters (?url=...)
    const urlParams = new URLSearchParams(window.location.search);
    const paramUrl = urlParams.get('url');
    if (paramUrl) {
        qrInput.value = paramUrl;
    }

    // Preload mock "LOGO" badge image and render initial QR preview
    const preloadMockImg = new Image();
    preloadMockImg.onload = () => {
        mockLogoImage = preloadMockImg;
        makeQR();
    };
    preloadMockImg.onerror = () => {
        makeQR();
    };
    preloadMockImg.src = mockLogoDataUrl;
});
