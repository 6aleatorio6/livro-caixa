// O diagrama DBML usa a roda do mouse para o zoom e prenderia a rolagem da página. Aqui a roda sozinha
// rola a página, e o zoom fica com o Ctrl ou com a tela cheia.
if (typeof document !== 'undefined') {
  document.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || document.fullscreenElement) return;
      if (event.target instanceof Element && event.target.closest('.react-flow')) event.stopPropagation();
    },
    { capture: true, passive: true },
  );
}

export {};
