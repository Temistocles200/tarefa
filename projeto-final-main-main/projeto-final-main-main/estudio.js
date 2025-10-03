document.addEventListener('DOMContentLoaded', function() {
  const searchInput = document.getElementById('search-input');
  
  searchInput.addEventListener('input', function() {
    const query = searchInput.value.toLowerCase();
    const projectItems = document.querySelectorAll('.project-item');
    
    projectItems.forEach(function(item) {
      const title = item.querySelector('.project-title').textContent.toLowerCase();
      if (title.includes(query)) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  });
});