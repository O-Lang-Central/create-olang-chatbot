// embed.js — Drop-in widget for any website
(function() {
  const config = {
    name: document.currentScript.dataset.name || 'Assistant',
    color: document.currentScript.dataset.color || '#0066cc',
    apiUrl: document.currentScript.dataset.apiUrl || 'http://localhost:3000'
  };

  const iframe = document.createElement('iframe');
  iframe.src = `${config.apiUrl}/embed.html`;
  iframe.style.cssText = `
    position: fixed; bottom: 20px; right: 20px;
    width: 380px; height: 500px; border: none;
    border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    z-index: 9999; background: white;
  `;
  document.body.appendChild(iframe);

  // Toggle button
  const toggle = document.createElement('button');
  toggle.innerHTML = '💬';
  toggle.style.cssText = `
    position: fixed; bottom: 20px; right: 20px;
    width: 56px; height: 56px; border-radius: 50%;
    background: ${config.color}; color: white; border: none;
    font-size: 1.5rem; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 10000;
  `;
  toggle.onclick = () => {
    iframe.style.display = iframe.style.display === 'none' ? 'block' : 'none';
  };
  document.body.appendChild(toggle);
})();