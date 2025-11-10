// Smooth scroll for navigation
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const targetId = link.getAttribute('href');
    const targetSection = document.querySelector(targetId);
    
    if (targetSection) {
      window.scrollTo({
        top: targetSection.offsetTop - 100,
        behavior: 'smooth'
      });
    }
  });
});

// Poster scatter animation on scroll
const posters = document.querySelectorAll('.poster');
const worksSection = document.querySelector('.works');
let hasScattered = false;

function scatterPosters() {
  if (hasScattered) return;
  
  if (!worksSection) return;
  
  const worksTop = worksSection.offsetTop;
  const scrollPosition = window.scrollY + window.innerHeight;
  
  // Trigger when scrolled past 40% of works section
  if (scrollPosition > worksTop + 400) {
    hasScattered = true;
    
    posters.forEach((poster, i) => {
      setTimeout(() => {
        const index = parseInt(poster.getAttribute('data-index'));
        
        // Define clean grid positions - 4 on top row, 3 on bottom row
        const positions = [
          { x: -480, y: -220, r: -4 },   // Position 1 - Top row
          { x: -160, y: -240, r: 2 },    // Position 2 - Top row
          { x: 160, y: -240, r: -3 },    // Position 3 - Top row
          { x: 480, y: -220, r: 4 },     // Position 4 - Top row
          { x: -280, y: 180, r: 3 },     // Position 5 - Bottom row
          { x: 0, y: 200, r: -2 },       // Position 6 - Bottom row
          { x: 280, y: 180, r: 2 }       // Position 7 - Bottom row
        ];
        
        const pos = positions[index];
        
        // Apply transforms
        poster.style.setProperty('--x', `calc(-50% + ${pos.x}px)`);
        poster.style.setProperty('--y', `calc(-50% + ${pos.y}px)`);
        poster.style.setProperty('--r', `${pos.r}deg`);
        
        // Add scattered class
        poster.classList.add('scattered');
      }, i * 150);
    });
  }
}

// Tool cards animation on scroll
const toolCards = document.querySelectorAll('.tool-card');
let toolsAnimated = false;

function animateTools() {
  if (toolsAnimated) return;
  
  const toolsSection = document.querySelector('.tools');
  if (!toolsSection) return;
  
  const toolsTop = toolsSection.offsetTop;
  const scrollPosition = window.scrollY + window.innerHeight;
  
  if (scrollPosition > toolsTop + 150) {
    toolsAnimated = true;
    toolCards.forEach((card, i) => {
      setTimeout(() => {
        card.classList.add('visible');
      }, i * 180);
    });
  }
}

// Scroll event listener with debouncing
let ticking = false;

window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      scatterPosters();
      animateTools();
      ticking = false;
    });
    ticking = true;
  }
});

// Modal functionality with gallery support
const modal = document.getElementById('modal');
let currentGallery = [];
let currentImageIndex = 0;

// Open modal when clicking poster images
document.querySelectorAll('.poster img').forEach(img => {
  img.addEventListener('click', (e) => {
    e.stopPropagation();
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Get gallery images (comma separated)
    const galleryData = img.dataset.gallery;
    currentGallery = galleryData ? galleryData.split(',').map(s => s.trim()) : [img.src];
    currentImageIndex = 0;
    
    // Get modal elements
    const modalGallery = modal.querySelector('.modal-gallery');
    const modalTitle = modal.querySelector('.modal-title');
    const modalCategory = modal.querySelector('.modal-category');
    const modalDesc = modal.querySelector('.modal-description');
    const modalTools = modal.querySelector('.modal-tools');
    
    // Clear existing gallery
    modalGallery.innerHTML = '';
    
    // Create image elements
    currentGallery.forEach((imgSrc, index) => {
      const modalImg = document.createElement('img');
      modalImg.src = imgSrc;
      modalImg.alt = `Gallery image ${index + 1}`;
      modalImg.className = 'modal-image';
      if (index === 0) modalImg.classList.add('active');
      modalGallery.appendChild(modalImg);
    });
    
    // Add navigation if multiple images
    if (currentGallery.length > 1) {
      // Add navigation buttons
      const navDiv = document.createElement('div');
      navDiv.className = 'gallery-nav';
      navDiv.innerHTML = `
        <button class="gallery-btn gallery-prev">‹</button>
        <button class="gallery-btn gallery-next">›</button>
      `;
      modalGallery.appendChild(navDiv);
      
      // Add dots
      const dotsDiv = document.createElement('div');
      dotsDiv.className = 'gallery-dots';
      currentGallery.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = 'gallery-dot';
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => showImage(index));
        dotsDiv.appendChild(dot);
      });
      modalGallery.appendChild(dotsDiv);
      
      // Attach button listeners
      const prevBtn = navDiv.querySelector('.gallery-prev');
      const nextBtn = navDiv.querySelector('.gallery-next');
      
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (currentImageIndex > 0) {
          showImage(currentImageIndex - 1);
        }
      });
      
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (currentImageIndex < currentGallery.length - 1) {
          showImage(currentImageIndex + 1);
        }
      });
      
      updateGalleryButtons();
    }
    
    // Set modal info
    modalTitle.textContent = img.dataset.title;
    modalCategory.textContent = img.dataset.category;
    modalDesc.textContent = img.dataset.description;
    modalTools.textContent = `Tools: ${img.dataset.tools}`;
  });
});

function showImage(index) {
  if (index < 0 || index >= currentGallery.length) return;
  
  const modalGallery = modal.querySelector('.modal-gallery');
  
  // Update images
  const images = modalGallery.querySelectorAll('.modal-image');
  images.forEach((img, i) => {
    img.classList.toggle('active', i === index);
  });
  
  // Update dots
  const dots = modalGallery.querySelectorAll('.gallery-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
  
  currentImageIndex = index;
  updateGalleryButtons();
}

function updateGalleryButtons() {
  const modalGallery = modal.querySelector('.modal-gallery');
  const prevBtn = modalGallery.querySelector('.gallery-prev');
  const nextBtn = modalGallery.querySelector('.gallery-next');
  
  if (prevBtn && nextBtn) {
    prevBtn.disabled = currentImageIndex === 0;
    nextBtn.disabled = currentImageIndex === currentGallery.length - 1;
    
    // Visual feedback
    prevBtn.style.opacity = currentImageIndex === 0 ? '0.3' : '1';
    nextBtn.style.opacity = currentImageIndex === currentGallery.length - 1 ? '0.3' : '1';
  }
}

// Close modal
function closeModal() {
  modal.classList.remove('active');
  document.body.style.overflow = '';
  currentGallery = [];
  currentImageIndex = 0;
}

const modalClose = modal.querySelector('.modal-close');
const modalOverlay = modal.querySelector('.modal-overlay');

if (modalClose) modalClose.addEventListener('click', closeModal);
if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('active')) {
    closeModal();
  }
  // Arrow keys for gallery navigation
  if (modal.classList.contains('active') && currentGallery.length > 1) {
    if (e.key === 'ArrowLeft' && currentImageIndex > 0) {
      showImage(currentImageIndex - 1);
    }
    if (e.key === 'ArrowRight' && currentImageIndex < currentGallery.length - 1) {
      showImage(currentImageIndex + 1);
    }
  }
});

// Prevent modal content click from closing modal
const modalContent = modal.querySelector('.modal-content');
if (modalContent) {
  modalContent.addEventListener('click', (e) => {
    e.stopPropagation();
  });
}

// Initial check on page load
window.addEventListener('load', () => {
  setTimeout(() => {
    scatterPosters();
    animateTools();
  }, 100);
});