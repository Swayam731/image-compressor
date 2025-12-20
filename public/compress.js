// ------------------ ELEMENT REFERENCES ------------------
const qualitySlider = document.getElementById('quality');
const qualityValue = document.getElementById('qualityValue');
const outputFormat = document.getElementById('outputFormat');

const loader = document.getElementById('loader');
const downloadLink = document.getElementById('downloadLink');
const previewSection = document.getElementById('previewSection');
const previewImage = document.getElementById('previewImage');
const sizeInfo = document.getElementById('sizeInfo');

const compressBtn = document.getElementById('compressBtn');
const resetBtn = document.getElementById('resetBtn');
const imageInput = document.getElementById('imageInput');
const dropZone = document.getElementById('dropZone');

const fileInfo = document.getElementById('fileInfo');
const fileNameText = document.getElementById('fileName');
const fileSizeText = document.getElementById('fileSize');

const MAX_FILE_SIZE_MB = 10;

// ------------------ QUALITY SLIDER ------------------
qualitySlider.oninput = () => {
  qualityValue.innerText = qualitySlider.value;
};

// ------------------ FILE HANDLING ------------------
function handleFileSelected(file) {
  if (!file.type.startsWith('image/')) {
    alert('Please upload a valid image file');
    return;
  }

  const sizeMB = file.size / (1024 * 1024);
  if (sizeMB > MAX_FILE_SIZE_MB) {
    alert(`File size exceeds ${MAX_FILE_SIZE_MB} MB`);
    return;
  }

  const sizeKB = (file.size / 1024).toFixed(1);

  fileNameText.innerText = `✔ Image selected: ${file.name}`;
  fileSizeText.innerText = `File size: ${sizeKB} KB`;
  fileInfo.classList.remove('hidden');

  dropZone.classList.remove('border-blue-500', 'text-blue-600');
  dropZone.classList.add('border-green-400', 'text-green-700');
  dropZone.innerText = 'Image ready to compress';

  previewSection.classList.add('hidden');
  downloadLink.classList.add('hidden');

  // Enable compress button
  compressBtn.disabled = false;
}

// ------------------ FILE INPUT ------------------
imageInput.onchange = () => {
  if (imageInput.files.length) handleFileSelected(imageInput.files[0]);
};

// ------------------ DRAG & DROP ------------------
dropZone.ondragover = e => {
  e.preventDefault();
  dropZone.classList.add('border-blue-500', 'text-blue-600');
  dropZone.innerText = 'Drop image here';
};

dropZone.ondragleave = () => resetDropZone();

dropZone.ondrop = e => {
  e.preventDefault();
  const file = e.dataTransfer.files[0];
  imageInput.files = e.dataTransfer.files;
  handleFileSelected(file);
};

function resetDropZone() {
  dropZone.classList.remove('border-blue-500', 'text-blue-600', 'border-green-400', 'text-green-700');
  dropZone.innerText = 'Or drag & drop an image here';
}

// ------------------ COMPRESSION ------------------
compressBtn.onclick = () => {
  if (!imageInput.files.length) return alert('Please select an image first');

  compressBtn.disabled = true;
  compressBtn.classList.add('opacity-60', 'cursor-not-allowed');

  loader.classList.remove('hidden');
  previewSection.classList.add('hidden');
  downloadLink.classList.add('hidden');

  const file = imageInput.files[0];
  const reader = new FileReader();

  reader.onload = e => {
    const img = new Image();
    img.src = e.target.result;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const format = outputFormat.value;
      const quality = parseFloat(qualitySlider.value);

      canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);

        // Preview
        previewImage.src = url;
        previewSection.classList.remove('hidden');

        // Size calculations
        const originalKB = (file.size / 1024).toFixed(1);
        const compressedKB = (blob.size / 1024).toFixed(1);

        const percentDiff = Math.abs(((compressedKB - originalKB) / originalKB) * 100).toFixed(1);
        const sizeText = compressedKB > originalKB ? 'larger' : 'smaller';

        sizeInfo.innerText = `Original: ${originalKB} KB → Compressed: ${compressedKB} KB (${percentDiff}% ${sizeText})`;

        // Download with correct extension
        const ext = format.split('/')[1];
        const fileBaseName = file.name.split('.').slice(0, -1).join('.');
        downloadLink.href = url;
        downloadLink.download = `compressed-${fileBaseName}.${ext}`;
        downloadLink.classList.remove('hidden');

        loader.classList.add('hidden');
        compressBtn.disabled = false;
        compressBtn.classList.remove('opacity-60', 'cursor-not-allowed');
      }, format, quality);
    };
  };

  reader.readAsDataURL(file);
};

// ------------------ RESET / CHANGE IMAGE ------------------
resetBtn.onclick = () => {
  imageInput.value = '';
  previewSection.classList.add('hidden');
  downloadLink.classList.add('hidden');
  loader.classList.add('hidden');
  fileInfo.classList.add('hidden');
  resetDropZone();
  compressBtn.disabled = true;
  compressBtn.classList.remove('opacity-60', 'cursor-not-allowed');
};
