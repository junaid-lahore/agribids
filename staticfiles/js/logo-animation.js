// Agribids - Logo Animation and Dynamic Styling for Agriculture Website

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the logo animation and styling
    initializeLogo();
});

/**
 * Initialize the logo animation and styling for agriculture-themed logo
 */
function initializeLogo() {
    // Get all elements with the logo class
    const logoElements = document.querySelectorAll('.logo');
    
    // Apply dynamic styling to each logo element
    logoElements.forEach(logo => {
        // Add a leaf icon to enhance agricultural theme
        if (!logo.querySelector('.logo-leaf')) {
            const logoText = logo.innerHTML.trim();
            logo.innerHTML = `<span class="logo-text">${logoText}</span><span class="logo-leaf">🌿</span>`;
        }
        
        // Add hover effect listeners
        logo.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05)';
            this.style.textShadow = '2px 2px 8px rgba(0,0,0,0.6), 0 0 10px rgba(139,195,74,0.5)';
            const leaf = this.querySelector('.logo-leaf');
            if (leaf) leaf.style.transform = 'rotate(15deg) scale(1.2)';
        });
        
        logo.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
            this.style.textShadow = '1px 1px 3px rgba(0,0,0,0.4)';
            const leaf = this.querySelector('.logo-leaf');
            if (leaf) leaf.style.transform = 'rotate(0deg) scale(1)';
        });
        
        // Add click effect
        logo.addEventListener('click', function(e) {
            // Only apply the effect if we're not navigating away immediately
            if (window.location.pathname.includes('index.html') || 
                window.location.pathname === '/' || 
                window.location.pathname.endsWith('/')) {
                e.preventDefault();
                
                // Add a pulse animation
                this.classList.add('logo-pulse');
                
                // Remove the animation class after it completes
                setTimeout(() => {
                    this.classList.remove('logo-pulse');
                }, 800);
            }
        });
    });
    
    // Add the CSS for the logo styling if it doesn't exist
    if (!document.getElementById('logo-animation-style')) {
        const style = document.createElement('style');
        style.id = 'logo-animation-style';
        style.textContent = `
            .logo-text {
                position: relative;
                z-index: 1;
            }
            
            .logo-leaf {
                font-size: 0.8em;
                margin-left: 5px;
                display: inline-block;
                transition: transform 0.3s ease;
            }
            
            @keyframes logoPulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
            
            .logo-pulse {
                animation: logoPulse 0.5s ease-in-out;
            }
            
            .logo::first-letter {
                color: #ffffff;
                font-weight: 900;
                font-size: 1.2em;
            }
        `;
        document.head.appendChild(style);
    }
}