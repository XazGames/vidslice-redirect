/* VidSlice - offer YouTube Studio after a video has been downloaded. */
(function () {
  'use strict';

  var STUDIO_URL = 'https://studio.youtube.com/';
  var modal = null;
  var lastFile = null;

  function buildModal() {
    modal = document.createElement('div');
    modal.className = 'modal yt-modal';
    modal.id = 'youtubeStudioModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'youtubeStudioTitle');
    modal.innerHTML = '' +
      '<div class="modal__box">' +
      '  <div class="modal__head">' +
      '    <h2 class="modal__title" id="youtubeStudioTitle">Открыть YouTube Studio</h2>' +
      '    <button class="modal__close" type="button" data-yt-close data-account-close aria-label="Закрыть">&times;</button>' +
      '  </div>' +
      '  <p class="yt-modal__text">Видео уже скачано на устройство. Браузер не может сам поставить файл в поле загрузки YouTube.' +
      ' На телефоне кнопка «Перейти» откроет меню «Поделиться» - выберите YouTube, и видео откроется сразу в нужном поле.' +
      ' На компьютере откроется YouTube Studio, где файл нужно выбрать вручную.</p>' +
      '  <button class="yt-modal__go" type="button" data-yt-go>' +
      '    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 12s0-3.8-.5-5.6c-.3-1-1-1.8-2-2C19.2 3.7 12 3.7 12 3.7s-7.2 0-9 .7c-1 .2-1.7 1-2 2C.5 8.2.5 12 .5 12s0 3.8.5 5.6c.3 1 1 1.8 2 2 1.8.7 9 .7 9 .7s7.2 0 9-.7c1-.2 1.7-1 2-2 .5-1.8.5-5.6.5-5.6Z"/><path fill="#fff" d="M9.8 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>' +
      '    <span>Перейти</span>' +
      '  </button>' +
      '  <p class="yt-modal__note">Перейти или нет - решать вам.</p>' +
      '  <div class="yt-modal__actions">' +
      '    <button class="btn" type="button" data-yt-close data-account-close>Отмена</button>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(modal);

    modal.addEventListener('click', function (event) {
      if (event.target === modal || event.target.closest('[data-yt-close]')) close();
      if (event.target.closest('[data-yt-go]')) go();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  }

  function show(detail) {
    if (!detail || !detail.blob) return;
    lastFile = detail;
    if (!modal) buildModal();
    modal.classList.remove('is-closing');
    modal.classList.add('is-open');
  }

  function close() {
    if (!modal) return;
    modal.classList.remove('is-open');
  }

  function openStudio() {
    window.open(STUDIO_URL, '_blank', 'noopener,noreferrer');
  }

  function go() {
    if (!lastFile) return;
    var file = null;
    try {
      file = new File([lastFile.blob], lastFile.name, { type: lastFile.blob.type || 'video/mp4' });
    } catch (error) {
      file = null;
    }
    close();
    if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: lastFile.name }).catch(function () { openStudio(); });
    } else {
      openStudio();
    }
  }

  document.addEventListener('vidslice:download', function (event) {
    show(event.detail);
  });
})();
