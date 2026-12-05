'use strict';

const board = document.querySelector('details#tablon');
if (board) {
  function openBoardFromLink() {
    if (location.hash === '#tablon') board.open = true;
  }
  window.addEventListener('hashchange', openBoardFromLink);
  openBoardFromLink();
}
