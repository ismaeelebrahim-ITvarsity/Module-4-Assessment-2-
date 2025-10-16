const gridContainer = document.getElementById('grid');
const piecesContainer = document.getElementById('pieces');
const moveCounter = document.getElementById('move-count');
const clearBtn = document.getElementById('clear-btn');
const saveBtn = document.getElementById('save-btn');

let moves = 0;
let correctCount = 0;
let draggedPiece = null;
let offsetX = 0;
let offsetY = 0;

// Puzzle pieces list
const pieces = [
  { img: 'images/img1-1.png', correct: 'grid1-1' },
  { img: 'images/img1-2.png', correct: 'grid1-2' },
  { img: 'images/img1-3.png', correct: 'grid1-3' },
  { img: 'images/img2-1.png', correct: 'grid2-1' },
  { img: 'images/img2-2.png', correct: 'grid2-2' },
  { img: 'images/img2-3.png', correct: 'grid2-3' },
  { img: 'images/img3-1.png', correct: 'grid3-1' },
  { img: 'images/img3-2.png', correct: 'grid3-2' },
  { img: 'images/img3-3.png', correct: 'grid3-3' }
];

// Shuffle pieces
pieces.sort(() => Math.random() - 0.5);

// Create draggable pieces
pieces.forEach((p, i) => {
  const img = document.createElement('img');
  img.src = p.img;
  img.classList.add('draggable');
  img.dataset.correct = p.correct;
  piecesContainer.appendChild(img);

  // Random position in tray
  img.style.left = `${(i % 3) * 210}px`;
  img.style.top = `${Math.floor(i / 3) * 210}px`;

  img.addEventListener('mousedown', dragStart);
});

// Drag functions
function dragStart(e) {
  draggedPiece = e.target;
  offsetX = e.offsetX;
  offsetY = e.offsetY;

  draggedPiece.style.zIndex = 100;

  document.addEventListener('mousemove', dragMove);
  document.addEventListener('mouseup', dragEnd);
}

function dragMove(e) {
  if (!draggedPiece) return;
  draggedPiece.style.left = `${e.pageX - gridContainer.offsetLeft - offsetX}px`;
  draggedPiece.style.top = `${e.pageY - gridContainer.offsetTop - offsetY}px`;
}

function dragEnd(e) {
  if (!draggedPiece) return;

  let snapped = false;

  document.querySelectorAll('.grid-cell').forEach(cell => {
    const rect = cell.getBoundingClientRect();
    const gx = rect.left + window.scrollX;
    const gy = rect.top + window.scrollY;

    if (e.pageX > gx && e.pageX < gx + rect.width &&
        e.pageY > gy && e.pageY < gy + rect.height &&
        !cell.firstChild) {

      draggedPiece.style.left = `${cell.offsetLeft}px`;
      draggedPiece.style.top = `${cell.offsetTop}px`;
      gridContainer.appendChild(draggedPiece);

      moves++;
      moveCounter.textContent = moves;

      if (draggedPiece.dataset.correct === cell.id) correctCount++;

      if (correctCount === 9) {
        setTimeout(() => alert(`Puzzle solved in ${moves} moves!`), 100);
      }

      snapped = true;
    }
  });

  if (!snapped) {
    piecesContainer.appendChild(draggedPiece);
  }

  draggedPiece.style.zIndex = 10;
  draggedPiece = null;
  document.removeEventListener('mousemove', dragMove);
  document.removeEventListener('mouseup', dragEnd);
}

// Clear All button
clearBtn.addEventListener('click', () => {
  document.querySelectorAll('.draggable').forEach((piece, i) => {
    piecesContainer.appendChild(piece);
    piece.style.position = 'absolute';
    piece.style.left = `${(i % 3) * 210}px`;
    piece.style.top = `${Math.floor(i / 3) * 210}px`;
  });

  moves = 0;
  correctCount = 0;
  moveCounter.textContent = moves;

  document.querySelectorAll('.grid-cell').forEach(cell => cell.innerHTML = '');
});

// Save Progress button
saveBtn.addEventListener('click', () => {
  const state = [];
  document.querySelectorAll('.draggable').forEach(piece => {
    state.push({
      id: piece.dataset.correct,
      parent: piece.parentElement.id,
      left: piece.style.left,
      top: piece.style.top
    });
  });

  localStorage.setItem('puzzleState', JSON.stringify(state));
  alert('Progress saved!');
});

// Load saved state on page load
window.addEventListener('load', () => {
  const saved = JSON.parse(localStorage.getItem('puzzleState'));
  if (saved) {
    saved.forEach(p => {
      const piece = document.querySelector(`.draggable[data-correct="${p.id}"]`);
      const parent = document.getElementById(p.parent);
      parent.appendChild(piece);
      piece.style.position = 'absolute';
      piece.style.left = p.left;
      piece.style.top = p.top;
    });
  }
});
