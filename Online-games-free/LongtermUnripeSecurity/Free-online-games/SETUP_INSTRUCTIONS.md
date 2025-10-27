# PlayWorld Setup Instructions

## Prerequisites
You've already provided the Firebase credentials. Now you need to configure Firebase services in the Firebase Console.

## Firebase Console Setup

### 1. Enable Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Authentication** → **Sign-in method**
4. Enable **Google** sign-in provider
5. Enable **Email/Password** sign-in provider
6. Go to **Settings** → **Authorized domains**
7. Add your Replit domain (e.g., `your-repl-name.your-username.repl.co`)

### 2. Create Firestore Database
1. Navigate to **Firestore Database** → **Create database**
2. Choose **Start in test mode** (for development)
3. Select a location (e.g., `us-central1`)
4. Click **Enable**

### 3. Configure Firestore Security Rules
1. In Firestore Database, go to **Rules** tab
2. Replace the rules with the content from `firestore.rules` file
3. Click **Publish**

**Important**: The security rules ensure:
- Anyone can read games
- Only verified admins can add/edit/delete games
- Users can only read their own user document
- Admins can manage all user documents

### 4. Enable Storage
1. Navigate to **Storage** → **Get started**
2. Start in **test mode** (for development)
3. Choose the same location as Firestore
4. Click **Done**

### 5. Configure Storage Security Rules
1. In Storage, go to **Rules** tab
2. Replace the rules with the content from `storage.rules` file
3. Click **Publish**

### 6. Create Your First Admin User
After setting up Firestore:

1. Sign in to the admin panel using Google or Email/Password
2. Note your User ID (UID) from the browser console error
3. Go to **Firestore Database** in Firebase Console
4. Click **Start collection**
5. Collection ID: `users`
6. Document ID: `[YOUR_USER_UID]` (the UID you noted)
7. Add field:
   - Field name: `isAdmin`
   - Type: `boolean`
   - Value: `true`
8. Click **Save**
9. Now you can sign in to the admin panel!

## How to Use the Admin Panel

### Adding a New Game
1. Sign in at `/admin.html`
2. Click **Add New Game** in the sidebar
3. Fill in the form:
   - **Title**: Name of the game
   - **Category**: Select from Racing, Action, Puzzle, Adventure, Kids
   - **Game URL**: The iframe URL of the game (e.g., HTML5 game URL)
   - **Description**: Brief description of the game
   - **Thumbnail**: Upload an image (will be stored in Firebase Storage)
   - **Featured**: Check if you want this game to be featured
4. Click **Add Game**

### Managing Games
1. Click **Manage Games** in the sidebar
2. View all games in the list
3. Click **Edit** to modify a game
4. Click **Delete** to remove a game

## Testing the Website

### Homepage (`/`)
- Browse all games
- Filter by category
- Search games by name/description
- Click a game card to play

### Play Page (`/play.html?id={gameId}`)
- Game loads in an iframe
- See game description and category
- View related games below

### Admin Panel (`/admin.html`)
- Sign in with Google or Email/Password
- Manage games (add, edit, delete)
- View dashboard statistics

## Troubleshooting

### "Access denied. You do not have admin privileges."
- Make sure you've created a user document in Firestore with `isAdmin: true`
- The document ID must match your User ID (UID)

### Firestore/Storage Errors
- Ensure you've created the Firestore database
- Ensure you've enabled Storage
- Check that security rules are properly configured

### Games Not Loading
- Verify games exist in Firestore `games` collection
- Check browser console for errors
- Ensure Firebase credentials are correct

### Authentication Issues
- Verify Google sign-in is enabled in Firebase Console
- Check that your Replit domain is in authorized domains
- Ensure Email/Password sign-in is enabled if using email login

## Next Steps

Once setup is complete:
1. Add games through the admin panel
2. Test the website on different devices for responsiveness
3. Replace AdSense placeholders with actual Google AdSense code (when ready for production)
4. Consider switching Firestore rules to production mode with proper security

## Production Deployment

When ready for production:
1. Update Firestore and Storage rules for production security
2. Add real Google AdSense code
3. Configure custom domain in Replit
4. Add the custom domain to Firebase authorized domains
5. Monitor usage and costs in Firebase Console
