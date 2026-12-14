const atlasFrame = document.querySelector('.atlas-frame');
let atlasResizeObserver;

function resizeAtlas() {
  atlasResizeObserver?.disconnect();
  const atlasDocument = atlasFrame.contentDocument;
  if (!atlasDocument?.body) throw new Error('Unable to access the embedded Atlas document.');

  const updateHeight = () => {
    atlasFrame.style.height = `${Math.ceil(atlasDocument.body.getBoundingClientRect().height)}px`;
  };

  atlasResizeObserver = new ResizeObserver(() => requestAnimationFrame(updateHeight));
  atlasResizeObserver.observe(atlasDocument.body);
  updateHeight();
}

atlasFrame.addEventListener('load', resizeAtlas);
if (atlasFrame.contentDocument?.readyState === 'complete') resizeAtlas();
