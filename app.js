document.addEventListener('DOMContentLoaded', () => {
    console.log('jsQR disponible:', typeof jsQR !== 'undefined');
    
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const previewContainer = document.getElementById('previewContainer');
    const previewImage = document.getElementById('previewImage');
    const removeBtn = document.getElementById('removeBtn');
    const loading = document.getElementById('loading');
    const resultContainer = document.getElementById('resultContainer');
    const resultIcon = document.getElementById('resultIcon');
    const resultValue = document.getElementById('resultValue');
    const scanBtn = document.getElementById('scanBtn');
    const loadingText = document.querySelector('.loading-text');

    let selectedFile = null;

    uploadArea.addEventListener('click', () => fileInput.click());

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    document.addEventListener('paste', (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;

        for (let item of items) {
            if (item.type.startsWith('image/')) {
                const file = item.getAsFile();
                if (file) {
                    handleFile(file);
                    break;
                }
            }
        }
    });

    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearImage();
    });

    function handleFile(file) {
        const maxSize = 10 * 1024 * 1024;
        
        if (!file.type.startsWith('image/')) {
            showResult('Formato no válido. Selecciona una imagen.', 'error');
            return;
        }

        if (file.size > maxSize) {
            showResult('La imagen es muy grande. Máximo 10MB.', 'error');
            return;
        }

        selectedFile = file;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImage.src = e.target.result;
            previewContainer.style.display = 'block';
            uploadArea.style.display = 'none';
            resultContainer.style.display = 'none';
            scanBtn.style.display = 'block';
            fileInput.value = '';
        };
        reader.readAsDataURL(file);
    }

    function clearImage() {
        selectedFile = null;
        previewImage.src = '';
        previewContainer.style.display = 'none';
        uploadArea.style.display = 'block';
        resultContainer.style.display = 'none';
        scanBtn.style.display = 'none';
        fileInput.value = '';
    }

    scanBtn.addEventListener('click', scanQRCode);

    async function scanQRCode() {
        if (!selectedFile) {
            showResult('Selecciona una imagen primero.', 'error');
            return;
        }

        loading.style.display = 'block';
        resultContainer.style.display = 'none';
        scanBtn.disabled = true;
        scanBtn.textContent = 'Escaneando...';
        loadingText.textContent = 'Cargando imagen...';

        const img = previewImage;
        
        await new Promise((resolve, reject) => {
            if (img.complete && img.naturalWidth > 0) {
                resolve();
            } else {
                img.onload = resolve;
                img.onerror = () => reject(new Error('Error al cargar imagen'));
            }
        });

        const width = img.naturalWidth;
        const height = img.naturalHeight;
        
        loadingText.textContent = `Procesando imagen ${width}x${height}...`;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        loadingText.textContent = 'Analizando código QR...';

        const attempts = [
            { inversionAttempts: 'dontInvert' },
            { inversionAttempts: 'invertFirst' },
        ];

        console.log('Intentando detectar QR...');
        console.log('Ancho:', width, 'Alto:', height);
        console.log('Datos de imagen:', data.length, 'pixeles');

        let result = null;

        for (let i = 0; i < attempts.length; i++) {
            console.log('Intento', i + 1, attempts[i]);
            
            try {
                result = jsQR(data, width, height, attempts[i]);
                
                if (result && result.data) {
                    console.log('QR detectado:', result.data);
                    loading.style.display = 'none';
                    handleResult(result.data);
                    return;
                }
            } catch (e) {
                console.log('Error en intento:', e);
            }
        }

        console.log('No se detectó ningún código QR');

        loading.style.display = 'none';
        scanBtn.disabled = false;
        scanBtn.textContent = 'Escanear imagen';
        loadingText.textContent = 'Escaneando código QR...';

        showResult('No se detectó el código QR. La imagen debe contener un código QR claro y legible.\n\nSi el problema continúa, el código QR podría estar borroso, muy pequeño o tener baja calidad.', 'error');
    }

    function handleResult(text) {
        loading.style.display = 'none';
        scanBtn.disabled = false;
        scanBtn.textContent = 'Escanear imagen';
        
        const urlPattern = /^(https?:\/\/|www\.|mailto:|tel:|wifi:)/i;
        const isUrl = urlPattern.test(text.trim());
        
        if (isUrl) {
            window.location.href = text;
        } else {
            showResult(text, 'success');
        }
    }

    function showResult(text, type) {
        resultContainer.style.display = 'block';
        resultContainer.className = 'result-container ' + type;
        
        if (type === 'success') {
            resultIcon.textContent = '✅';
            resultValue.textContent = text;
        } else {
            resultIcon.textContent = '⚠️';
            resultValue.textContent = text;
        }
        
        scanBtn.disabled = false;
        scanBtn.textContent = 'Escanear imagen';
    }
});