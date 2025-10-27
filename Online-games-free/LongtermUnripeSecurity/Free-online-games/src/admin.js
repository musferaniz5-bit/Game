import { auth, db, storage } from './firebase.js';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

let currentUser = null;
let isAdmin = false;

const authScreen = document.getElementById('authScreen');
const adminPanel = document.getElementById('adminPanel');
const authError = document.getElementById('authError');

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    await checkAdminStatus(user);
  } else {
    currentUser = null;
    isAdmin = false;
    showAuthScreen();
  }
});

async function checkAdminStatus(user) {
  try {
    console.log('Checking admin status for user:', user.uid);
    showError('Verifying admin access...');
    
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    console.log('User document exists:', userDoc.exists());
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      console.log('User data:', userData);
      
      if (userData.isAdmin === true) {
        isAdmin = true;
        authError.style.display = 'none';
        showAdminPanel();
        loadDashboard();
        return;
      } else {
        showError(`Access denied. User ${user.email} does not have admin privileges. Please add isAdmin:true to Firestore users/${user.uid}`);
      }
    } else {
      showError(`No user document found in Firestore for UID: ${user.uid}. Please create a document at users/${user.uid} with field isAdmin:true`);
    }
    
    await signOut(auth);
  } catch (error) {
    console.error('Error checking admin status:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    if (error.code === 'unavailable') {
      showError('Firestore database is unavailable. Please create Firestore database in Firebase Console.');
    } else if (error.code === 'permission-denied') {
      showError('Permission denied. Please check Firestore security rules.');
    } else {
      showError(`Error: ${error.message}. Check console for details.`);
    }
    await signOut(auth);
  }
}

function showAuthScreen() {
  authScreen.style.display = 'flex';
  adminPanel.style.display = 'none';
}

function showAdminPanel() {
  authScreen.style.display = 'none';
  adminPanel.style.display = 'flex';
}

function showError(message) {
  authError.textContent = message;
  authError.style.display = 'block';
  setTimeout(() => {
    authError.style.display = 'none';
  }, 10000);
}

document.getElementById('googleSignInBtn').addEventListener('click', async () => {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    showError(error.message);
  }
});

document.getElementById('emailLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('emailInput').value;
  const password = document.getElementById('passwordInput').value;

  if (!email || !password) {
    showError('Please enter both email and password.');
    return;
  }

  try {
    console.log('Attempting to sign in with email:', email);
    showError('Signing in...');
    await signInWithEmailAndPassword(auth, email, password);
    console.log('Sign in successful, checking admin status...');
  } catch (error) {
    console.error('Login error:', error);
    console.error('Error code:', error.code);
    
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
      showError('Invalid email or password. First create this account in Firebase Console → Authentication → Users, then try again.');
    } else if (error.code === 'auth/operation-not-allowed') {
      showError('Email/Password sign-in is not enabled. Enable it in Firebase Console → Authentication → Sign-in method.');
    } else if (error.code === 'auth/invalid-email') {
      showError('Invalid email format.');
    } else {
      showError(`Login error: ${error.message}`);
    }
  }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await signOut(auth);
});

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    const sectionId = item.getAttribute('data-section');

    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    item.classList.add('active');

    document.querySelectorAll('.content-section').forEach(section => {
      section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');

    if (sectionId === 'games') {
      loadGamesList();
    }
  });
});

async function loadDashboard() {
  try {
    const gamesSnapshot = await getDocs(collection(db, 'games'));
    const usersSnapshot = await getDocs(collection(db, 'users'));

    document.getElementById('totalGames').textContent = gamesSnapshot.size;
    document.getElementById('totalUsers').textContent = usersSnapshot.size;
  } catch (error) {
    console.error('Error loading dashboard:', error);
    document.getElementById('totalGames').textContent = '0';
    document.getElementById('totalUsers').textContent = '0';
  }
}

async function loadGamesList() {
  const gamesList = document.getElementById('gamesList');
  gamesList.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const gamesRef = collection(db, 'games');
    const gamesQuery = query(gamesRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(gamesQuery);

    const games = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    displayGamesList(games);
  } catch (error) {
    console.error('Error loading games:', error);
    gamesList.innerHTML = '<p style="text-align: center; color: #999;">No games found.</p>';
  }
}

function displayGamesList(games) {
  const gamesList = document.getElementById('gamesList');

  if (games.length === 0) {
    gamesList.innerHTML = '<p style="text-align: center; color: #999;">No games found. Add your first game!</p>';
    return;
  }

  gamesList.innerHTML = games.map(game => `
    <div class="game-item">
      <img src="${game.thumbnail}" alt="${game.title}" class="game-item-thumbnail">
      <div class="game-item-info">
        <h3>${game.title}</h3>
        <p>${game.description}</p>
        <span class="category-tag">${game.category}</span>
      </div>
      <div class="game-item-actions">
        <button class="btn-edit" onclick="editGame('${game.id}')">Edit</button>
        <button class="btn-delete" onclick="deleteGame('${game.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

window.editGame = async (gameId) => {
  const gameDoc = await getDoc(doc(db, 'games', gameId));
  if (gameDoc.exists()) {
    const game = gameDoc.data();
    document.getElementById('gameTitleInput').value = game.title;
    document.getElementById('gameCategoryInput').value = game.category;
    document.getElementById('gameUrlInput').value = game.url;
    document.getElementById('gameDescriptionInput').value = game.description;
    document.getElementById('gameFeaturedInput').checked = game.featured || false;

    document.querySelector('[data-section="add-game"]').click();

    const form = document.getElementById('addGameForm');
    form.setAttribute('data-edit-id', gameId);
    document.getElementById('submitGameBtn').textContent = 'Update Game';
  }
};

window.deleteGame = async (gameId) => {
  if (confirm('Are you sure you want to delete this game?')) {
    try {
      await deleteDoc(doc(db, 'games', gameId));
      loadGamesList();
      loadDashboard();
      alert('Game deleted successfully!');
    } catch (error) {
      console.error('Error deleting game:', error);
      alert('Error deleting game. Please try again.');
    }
  }
};

document.getElementById('gameThumbnailInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = document.getElementById('thumbnailPreview');
      preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  }
});

document.getElementById('addGameForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = document.getElementById('gameTitleInput').value;
  const category = document.getElementById('gameCategoryInput').value;
  const url = document.getElementById('gameUrlInput').value;
  const description = document.getElementById('gameDescriptionInput').value;
  const featured = document.getElementById('gameFeaturedInput').checked;
  const thumbnailFile = document.getElementById('gameThumbnailInput').files[0];
  const editId = e.target.getAttribute('data-edit-id');

  const submitBtn = document.getElementById('submitGameBtn');
  const progressBar = document.getElementById('uploadProgress');

  submitBtn.disabled = true;
  submitBtn.textContent = editId ? 'Updating...' : 'Uploading...';
  progressBar.style.display = 'block';

  try {
    let thumbnailUrl = '';

    if (thumbnailFile) {
      const storageRef = ref(storage, `thumbnails/${Date.now()}_${thumbnailFile.name}`);
      await uploadBytes(storageRef, thumbnailFile);
      thumbnailUrl = await getDownloadURL(storageRef);
    } else if (editId) {
      const gameDoc = await getDoc(doc(db, 'games', editId));
      thumbnailUrl = gameDoc.data().thumbnail;
    }

    const gameData = {
      title,
      category,
      url,
      description,
      featured,
      thumbnail: thumbnailUrl,
      updatedAt: serverTimestamp()
    };

    if (editId) {
      await updateDoc(doc(db, 'games', editId), gameData);
      alert('Game updated successfully!');
    } else {
      gameData.createdAt = serverTimestamp();
      await addDoc(collection(db, 'games'), gameData);
      alert('Game added successfully!');
    }

    e.target.reset();
    e.target.removeAttribute('data-edit-id');
    document.getElementById('thumbnailPreview').innerHTML = '';
    submitBtn.textContent = 'Add Game';
    loadDashboard();

  } catch (error) {
    console.error('Error saving game:', error);
    alert('Error saving game. Please try again.');
  } finally {
    submitBtn.disabled = false;
    progressBar.style.display = 'none';
  }
});
