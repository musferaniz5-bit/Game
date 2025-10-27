import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, collection, getDocs, query, where, limit } from 'firebase/firestore';

let currentUser = null;
let currentGame = null;

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  updateAuthButton();
});

function updateAuthButton() {
  const loginBtn = document.getElementById('loginBtn');
  if (currentUser) {
    loginBtn.textContent = 'Logout';
    loginBtn.onclick = async () => {
      await signOut(auth);
      window.location.href = '/';
    };
  } else {
    loginBtn.textContent = 'Login';
    loginBtn.onclick = () => {
      window.location.href = '/admin.html';
    };
  }
}

async function loadGame() {
  const urlParams = new URLSearchParams(window.location.search);
  const gameId = urlParams.get('id');

  if (!gameId) {
    window.location.href = '/';
    return;
  }

  try {
    const gameDoc = await getDoc(doc(db, 'games', gameId));

    if (gameDoc.exists()) {
      currentGame = { id: gameDoc.id, ...gameDoc.data() };
      displayGame(currentGame);
      loadRelatedGames(currentGame.category);
    } else {
      displaySampleGame(gameId);
    }
  } catch (error) {
    console.error('Error loading game:', error);
    displaySampleGame(gameId);
  }
}

function displaySampleGame(gameId) {
  const sampleGames = {
    'sample-1': {
      title: 'Racing Mania',
      description: 'Experience the thrill of high-speed racing! Navigate through challenging tracks, compete with opponents, and become the ultimate racing champion.',
      category: 'racing',
      url: 'https://www.example.com/game1'
    },
    'sample-2': {
      title: 'Puzzle Master',
      description: 'Challenge your mind with exciting puzzles. Solve complex challenges and train your brain with this addictive puzzle game.',
      category: 'puzzle',
      url: 'https://www.example.com/game2'
    },
    'sample-3': {
      title: 'Action Hero',
      description: 'Become the ultimate action hero! Fight enemies, complete missions, and save the world in this thrilling action game.',
      category: 'action',
      url: 'https://www.example.com/game3'
    },
    'sample-4': {
      title: 'Adventure Quest',
      description: 'Embark on an epic adventure journey. Explore mysterious lands, solve puzzles, and discover hidden treasures.',
      category: 'adventure',
      url: 'https://www.example.com/game4'
    },
    'sample-5': {
      title: 'Kids Fun',
      description: 'Fun and educational games for kids! Learn while playing with colorful graphics and engaging gameplay.',
      category: 'kids',
      url: 'https://www.example.com/game5'
    },
    'sample-6': {
      title: 'Speed Racer',
      description: 'Race against time in this fast-paced game. Push your limits and set new speed records.',
      category: 'racing',
      url: 'https://www.example.com/game6'
    }
  };

  const game = sampleGames[gameId] || sampleGames['sample-1'];
  currentGame = { id: gameId, ...game };
  displayGame(currentGame);
  loadSampleRelatedGames(currentGame.category);
}

function displayGame(game) {
  document.getElementById('gameTitle').textContent = game.title;
  document.getElementById('gameDescription').textContent = game.description;
  document.getElementById('gameCategory').textContent = game.category;

  const gameFrame = document.getElementById('gameFrame');
  const gameLoading = document.getElementById('gameLoading');

  gameFrame.src = game.url;

  gameFrame.onload = () => {
    gameLoading.style.display = 'none';
    gameFrame.style.display = 'block';
  };

  setTimeout(() => {
    if (gameFrame.style.display === 'none') {
      gameLoading.style.display = 'none';
      gameFrame.style.display = 'block';
    }
  }, 3000);
}

async function loadRelatedGames(category) {
  try {
    const gamesRef = collection(db, 'games');
    const gamesQuery = query(
      gamesRef,
      where('category', '==', category),
      limit(4)
    );
    const snapshot = await getDocs(gamesQuery);

    const games = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(game => game.id !== currentGame.id)
      .slice(0, 3);

    displayRelatedGames(games);
  } catch (error) {
    console.error('Error loading related games:', error);
    loadSampleRelatedGames(category);
  }
}

function loadSampleRelatedGames(category) {
  const allSampleGames = [
    { id: 'sample-1', title: 'Racing Mania', description: 'High-speed racing action!', category: 'racing', thumbnail: 'https://via.placeholder.com/300x200/ff6b6b/ffffff?text=Racing+Mania' },
    { id: 'sample-2', title: 'Puzzle Master', description: 'Brain-teasing puzzles.', category: 'puzzle', thumbnail: 'https://via.placeholder.com/300x200/4ecdc4/ffffff?text=Puzzle+Master' },
    { id: 'sample-3', title: 'Action Hero', description: 'Epic action battles!', category: 'action', thumbnail: 'https://via.placeholder.com/300x200/ffe66d/333333?text=Action+Hero' },
    { id: 'sample-4', title: 'Adventure Quest', description: 'Explore new worlds.', category: 'adventure', thumbnail: 'https://via.placeholder.com/300x200/95e1d3/ffffff?text=Adventure+Quest' },
    { id: 'sample-5', title: 'Kids Fun', description: 'Educational fun!', category: 'kids', thumbnail: 'https://via.placeholder.com/300x200/f38181/ffffff?text=Kids+Fun' },
    { id: 'sample-6', title: 'Speed Racer', description: 'Fast racing thrills.', category: 'racing', thumbnail: 'https://via.placeholder.com/300x200/aa96da/ffffff?text=Speed+Racer' }
  ];

  const relatedGames = allSampleGames
    .filter(game => game.category === category && game.id !== currentGame.id)
    .slice(0, 3);

  displayRelatedGames(relatedGames);
}

function displayRelatedGames(games) {
  const relatedGamesContainer = document.getElementById('relatedGames');

  if (games.length === 0) {
    relatedGamesContainer.innerHTML = '<p style="text-align: center; color: #999;">No related games found.</p>';
    return;
  }

  relatedGamesContainer.innerHTML = games.map(game => `
    <a href="/play.html?id=${game.id}" class="game-card">
      <img src="${game.thumbnail}" alt="${game.title}" class="game-thumbnail">
      <div class="game-details">
        <h3>${game.title}</h3>
        <p>${game.description}</p>
        <span class="category-tag">${game.category}</span>
      </div>
    </a>
  `).join('');
}

loadGame();
