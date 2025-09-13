// Wait for page to fully load before accessing PDF.js
window.addEventListener('load', function() {
    console.log('Page loaded, checking PDF.js...');
    console.log('PDF.js loaded:', typeof pdfjsLib);
    
    if (typeof pdfjsLib !== 'undefined') {
        console.log('PDF.js is available!');
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        console.log('Worker source set successfully');
    } else {
        console.error('PDF.js not found! Check if the script loaded properly.');
    }
});


// Global variables
let currentPDF = null;
let currentPage = 1;

function handleFileUpload(event) {
    const file = event.target.files[0];
    
    if (!file) {
        console.log('No file selected');
        return;
    }
    
    if (file.type !== 'application/pdf') {
        alert('Please select a valid PDF file');
        return;
    }
    
    console.log(`User uploaded ${file.name} of size ${file.size} bytes`);
    loadPDF(file);
}

async function loadPDF(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument(arrayBuffer);
        const pdf = await loadingTask.promise;
        
        // Store PDF globally
        currentPDF = pdf;
        currentPage = 1;
        
        console.log(`PDF loaded: ${pdf.numPages} pages`);
        
        // Render first page
        renderPage(1);
        
    } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF file');
    }
}

async function renderPage(pageNumber) {
    if (!currentPDF) return;
    
    try {
        const page = await currentPDF.getPage(pageNumber);
        const canvas = document.getElementById('pdf-canvas');
        const context = canvas.getContext('2d');
        
        const viewport = page.getViewport({ scale: 1.0 });
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        const renderContext = {
            canvasContext: context,
            viewport: viewport
        };
        
        await page.render(renderContext).promise;
        
        // Update page counter
        updatePageCounter(pageNumber, currentPDF.numPages);
        
        console.log(`Rendered page ${pageNumber}`);
        
    } catch (error) {
        console.error('Error rendering page:', error);
    }
}

function nextPage() {
    if (currentPDF && currentPage < currentPDF.numPages) {
        currentPage++;
        renderPage(currentPage);
    }
}

function previousPage() {
    if (currentPDF && currentPage > 1) {
        currentPage--;
        renderPage(currentPage);
    }
}

function updatePageCounter(current, total) {
    document.getElementById('page-counter').textContent = `${current} / ${total}`;
}