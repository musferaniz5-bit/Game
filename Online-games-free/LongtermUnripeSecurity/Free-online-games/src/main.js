import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';

let currentCategory = 'all';
let allGames = [];
let currentUser = null;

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
      currentUser = null;
      updateAuthButton();
    };
  } else {
    loginBtn.textContent = 'Login';
    loginBtn.onclick = () => {
      window.location.href = '/admin.html';
    };
  }
}

async function loadGames() {
  const gamesGrid = document.getElementById('gamesGrid');
  gamesGrid.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const gamesRef = collection(db, 'games');
    const gamesQuery = query(gamesRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(gamesQuery);

    allGames = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    displayGames(allGames);
  } catch (error) {
    console.error('Error loading games:', error);
    gamesGrid.innerHTML = '<p style="text-align: center; color: #999;">No games available yet. Check back soon!</p>';
    
    displaySampleGames();
  }
}

function displaySampleGames() {
  const sampleGames = [
    {
      id: 'sample-1',
      title: 'Racing Mania',
      description: 'Experience the thrill of high-speed racing!',
      category: 'racing',
      thumbnail: 'https://via.placeholder.com/300x200/ff6b6b/ffffff?text=Racing+Mania',
      url: 'https://www.example.com/game1'
    },
    {
      id: 'sample-2',
      title: 'Puzzle Master',
      description: 'Challenge your mind with exciting puzzles.',
      category: 'puzzle',
      thumbnail: 'https://via.placeholder.com/300x200/4ecdc4/ffffff?text=Puzzle+Master',
      url: 'https://www.example.com/game2'
    },
    {
      id: 'sample-3',
      title: 'Action Hero',
      description: 'Become the ultimate action hero!',
      category: 'action',
      thumbnail: 'https://via.placeholder.com/300x200/ffe66d/333333?text=Action+Hero',
      url: 'https://www.example.com/game3'
    },
    {
      id: 'sample-4',
      title: 'Adventure Quest',
      description: 'Embark on an epic adventure journey.',
      category: 'adventure',
      thumbnail: 'https://via.placeholder.com/300x200/95e1d3/ffffff?text=Adventure+Quest',
      url: 'https://www.example.com/game4'
    },
    {
      id: 'sample-5',
      title: 'Kids Fun',
      description: 'Fun and educational games for kids!',
      category: 'kids',
      thumbnail: 'https://via.placeholder.com/300x200/f38181/ffffff?text=Kids+Fun',
      url: 'https://www.example.com/game5'
    },
    {
      id: 'sample-6',
      title: 'Speed Racer',
      description: 'Race against time in this fast-paced game.',
      category: 'racing',
      thumbnail: 'https://via.placeholder.com/300x200/aa96da/ffffff?text=Speed+Racer',
      url: 'https://www.example.com/game6'
    }
  ];

  allGames = sampleGames;
  displayGames(sampleGames);
}

function displayGames(games) {
  const gamesGrid = document.getElementById('gamesGrid');

  if (games.length === 0) {
    gamesGrid.innerHTML = '<p style="text-align: center; color: #999;">No games found.</p>';
    return;
  }

  gamesGrid.innerHTML = games.map(game => `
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

function filterByCategory(category) {
  currentCategory = category;
  const sectionTitle = document.getElementById('sectionTitle');

  if (category === 'all') {
    sectionTitle.textContent = 'All Games';
    displayGames(allGames);
  } else {
    sectionTitle.textContent = `${category.charAt(0).toUpperCase() + category.slice(1)} Games`;
    const filtered = allGames.filter(game => game.category === category);
    displayGames(filtered);
  }

  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelector(`[data-category="${category}"]`).classList.add('active');
}

function searchGames(searchTerm) {
  const filtered = allGames.filter(game =>
    game.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    game.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    game.category.toLowerCase().includes(searchTerm.toLowerCase())
  );
  displayGames(filtered);
}

document.querySelectorAll('.category-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const category = btn.getAttribute('data-category');
    filterByCategory(category);
  });
});

const searchInput = document.getElementById('searchInput');
searchInput.addEventListener('input', (e) => {
  searchGames(e.target.value);
});

document.querySelector('.search-btn').addEventListener('click', () => {
  searchGames(searchInput.value);
});

loadGames();
