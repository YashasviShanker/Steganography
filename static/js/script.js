context_log = function(msg) {
    // const consoleDiv = document.getElementById('debug-console');
    // if (consoleDiv) {
    //    consoleDiv.innerHTML += `> ${msg}<br>`;
    //    consoleDiv.scrollTop = consoleDiv.scrollHeight;
    // }
    console.log(msg);
}

document.addEventListener('DOMContentLoaded', () => {
    context_log("DOM Loaded.");
    
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            context_log(`Tab switched to ${btn.getAttribute('data-tab')}`);
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked
            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(`${tabId}-section`).classList.add('active');
        });
    });

    // File Input Handling and Preview
    function setupFileInput(inputId, fileNameId, previewContainerId, previewId) {
        const input = document.getElementById(inputId);
        const fileName = document.getElementById(fileNameId);
        const previewContainer = document.getElementById(previewContainerId);
        const preview = document.getElementById(previewId);

        if(!input) {
            context_log(`Error: Input ${inputId} not found`);
            return;
        }

        input.addEventListener('change', function() {
            context_log(`File changed: ${this.files.length > 0 ? this.files[0].name : 'None'}`);
            if (this.files && this.files[0]) {
                const file = this.files[0];
                fileName.textContent = file.name;

                const reader = new FileReader();
                reader.onload = function(e) {
                    preview.src = e.target.result;
                    previewContainer.style.display = 'flex';
                    context_log("File preview loaded.");
                }
                reader.readAsDataURL(file);
            } else {
                fileName.textContent = 'No file chosen';
                previewContainer.style.display = 'none';
            }
        });
    }

    setupFileInput('hide-image', 'hide-file-name', 'hide-preview-container', 'hide-preview');
    setupFileInput('reveal-image', 'reveal-file-name', 'reveal-preview-container', 'reveal-preview');

    // Loading overlay
    const loader = document.getElementById('loader');

    // Form Submission - Hide Data
    const hideForm = document.getElementById('hide-form');
    hideForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        context_log("Hide form submitted. Showing loader...");
        loader.classList.remove('hidden');

        try {
            context_log("Creating FormData...");
            const formData = new FormData(hideForm);
            
            context_log("Starting Fetch request to /hide...");
            const controller = new AbortController();
            const timeoutId = setTimeout(() => {
                context_log("Fetch timed out!");
                controller.abort();
            }, 10000); // 10 second timeout

            const response = await fetch('/hide', {
                method: 'POST',
                body: formData,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            context_log(`Response received. Status: ${response.status}`);

            if (response.ok) {
                // Determine filename from header or default
                context_log("Response OK. Processing blob...");
                const contentDisposition = response.headers.get('Content-Disposition');
                let filename = 'secret.png';
                if (contentDisposition) {
                    const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
                    if (filenameMatch && filenameMatch.length === 2)
                        filename = filenameMatch[1];
                }

                const blob = await response.blob();
                context_log(`Blob size: ${blob.size}`);
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
                context_log("Download triggered.");
            } else {
                context_log("Response not OK.");
                const errorData = await response.json();
                context_log(`Error: ${errorData.error}`);
                alert('Error: ' + errorData.error);
            }
        } catch (error) {
            context_log(`EXCEPTION: ${error.message}`);
            context_log(`Stack: ${error.stack}`);
            alert('An unexpected error occurred: ' + error);
        } finally {
            context_log("Removing loader...");
            loader.classList.add('hidden');
        }
    });

    // Form Submission - Reveal Data
    const revealForm = document.getElementById('reveal-form');
    const resultArea = document.getElementById('reveal-result');
    const revealedText = document.getElementById('revealed-text');

    revealForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        context_log("Reveal form submitted.");
        loader.classList.remove('hidden');
        resultArea.classList.add('hidden');

        try {
            const formData = new FormData(revealForm);
            
            context_log("Fetching /reveal...");
            const response = await fetch('/reveal', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            context_log(`Reveal status: ${response.status}`);

            if (response.ok) {
                revealedText.textContent = data.message;
                resultArea.classList.remove('hidden');
            } else {
                alert('Error: ' + (data.error || 'Failed to reveal message'));
            }
        } catch (error) {
            context_log(`Reveal Error: ${error}`);
            alert('An unexpected error occurred.');
        } finally {
            loader.classList.add('hidden');
        }
    });

    // Copy Button
    const copyBtn = document.getElementById('copy-btn');
    if(copyBtn) {
        copyBtn.addEventListener('click', () => {
            const text = revealedText.textContent;
            navigator.clipboard.writeText(text).then(() => {
                context_log("Text copied to clipboard.");
            });
        });
    }
});
