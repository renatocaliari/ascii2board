#!/bin/bash
# Push ASCII2Board to GitHub
# Run this script after creating the repository on GitHub

REPO_NAME="ascii2board"
GITHUB_USER="calirenato82"  # Change this to your GitHub username

echo "=== ASCII2Board GitHub Push Script ==="
echo ""
echo "This script will push the ASCII2Board repository to GitHub."
echo ""
echo "Prerequisites:"
echo "1. You have a GitHub account"
echo "2. You have created a repository named 'ascii2board' on GitHub"
echo "3. You have GitHub CLI (gh) installed OR use HTTPS with token"
echo ""

# Check if gh CLI is installed
if command -v gh &> /dev/null; then
    echo "✓ GitHub CLI (gh) found"
    USE_GH=true
else
    echo "⚠ GitHub CLI (gh) not found"
    echo "  Install it: https://cli.github.com/"
    echo "  Or use HTTPS method below"
    USE_GH=false
fi

echo ""
echo "Choose your method:"
echo "1) GitHub CLI (easiest - if installed and logged in)"
echo "2) HTTPS with Personal Access Token"
echo "3) SSH (if you have SSH keys set up)"
echo ""
read -p "Enter choice (1-3): " choice

case $choice in
  1)
    if [ "$USE_GH" = false ]; then
      echo "Error: GitHub CLI not installed"
      exit 1
    fi
    
    echo "Creating repository on GitHub..."
    gh repo create "$GITHUB_USER/$REPO_NAME" --public --source=. --remote=origin --push
    ;;
    
  2)
    echo ""
    echo "To push via HTTPS, you need a Personal Access Token:"
    echo "1. Go to https://github.com/settings/tokens"
    echo "2. Click 'Generate new token (classic)'"
    echo "3. Select 'repo' scope"
    echo "4. Generate and copy the token"
    echo ""
    read -sp "Paste your token (input hidden): " token
    echo ""
    
    # Add remote and push
    git remote add origin "https://$GITHUB_USER:$token@github.com/$GITHUB_USER/$REPO_NAME.git"
    git branch -M main
    git push -u origin main
    
    # Remove token from remote URL for security
    git remote set-url origin "https://github.com/$GITHUB_USER/$REPO_NAME.git"
    echo "✓ Pushed successfully!"
    echo "  Repository: https://github.com/$GITHUB_USER/$REPO_NAME"
    ;;
    
  3)
    echo ""
    echo "Make sure your SSH key is added to GitHub:"
    echo "  https://github.com/settings/keys"
    echo ""
    read -p "Press Enter to continue..."
    
    git remote add origin "git@github.com:$GITHUB_USER/$REPO_NAME.git"
    git branch -M main
    git push -u origin main
    ;;
    
  *)
    echo "Invalid choice"
    exit 1
    ;;
esac

echo ""
echo "=== Done! ==="
echo "Your repository is now on GitHub at:"
echo "  https://github.com/$GITHUB_USER/$REPO_NAME"
echo ""
echo "Next steps:"
echo "1. Visit the repository on GitHub"
echo "2. Add topics: excalidraw, cli, ai, templates, ascii-art"
echo "3. Create a release with npm publish instructions"
