document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('coverLetterForm');
    const generateBtn = document.getElementById('generateBtn');
    const btnText = document.querySelector('.btn-text');
    const spinner = document.getElementById('spinner');

    const resultCard = document.getElementById('resultCard');
    const generatingState = document.getElementById('generatingState');
    const coverLetterOutput = document.getElementById('coverLetterOutput');
    const copyBtn = document.getElementById('copyBtn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 1. Capture State Logic
        const formData = {
            name: document.getElementById('name').value.trim(),
            role: document.getElementById('role').value.trim(),
            company: document.getElementById('company').value.trim(),
            skills: document.getElementById('skills').value.trim()
        };

        // 2. Set "Generating..." UI State
        generateBtn.disabled = true;
        btnText.textContent = 'Generating...';
        spinner.style.display = 'block';

        resultCard.style.display = 'flex';
        generatingState.style.display = 'block';
        coverLetterOutput.textContent = '';
        copyBtn.textContent = 'Copy to Clipboard';

        try {
            // 3. API Integration
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            generatingState.style.display = 'none';

            if (response.ok) {
                // Render the generated string
                coverLetterOutput.textContent = data.coverLetter;

                // On mobile or small screens, scroll to result
                if (window.innerWidth < 768) {
                    resultCard.scrollIntoView({ behavior: 'smooth' });
                }
            } else {
                coverLetterOutput.textContent = `Error: ${data.error || 'Something went wrong.'}`;
                coverLetterOutput.style.color = '#ef4444';
            }
        } catch (error) {
            generatingState.style.display = 'none';
            coverLetterOutput.textContent = `Network Error: ${error.message}`;
            coverLetterOutput.style.color = '#ef4444';
        } finally {
            // Reset Button State
            generateBtn.disabled = false;
            btnText.textContent = 'Generate Cover Letter';
            spinner.style.display = 'none';
        }
    });

    // UX Polish: Copy to Clipboard Utility
    copyBtn.addEventListener('click', async () => {
        const textToCopy = coverLetterOutput.textContent;
        if (!textToCopy || textToCopy.startsWith('Error') || textToCopy.startsWith('Network Error')) {
            return;
        }

        try {
            await navigator.clipboard.writeText(textToCopy);
            copyBtn.textContent = 'Copied!';
            copyBtn.style.color = '#10b981';
            copyBtn.style.borderColor = '#10b981';

            setTimeout(() => {
                copyBtn.textContent = 'Copy to Clipboard';
                copyBtn.style.color = '';
                copyBtn.style.borderColor = '';
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
            copyBtn.textContent = 'Failed to copy';
            setTimeout(() => {
                copyBtn.textContent = 'Copy to Clipboard';
            }, 2000);
        }
    });
});
