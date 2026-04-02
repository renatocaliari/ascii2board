# Contributing to ASCII2Board

Thank you for your interest in contributing to ASCII2Board! We welcome contributions from the community.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/calirenato82/ascii2board/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Your environment (OS, Node version, CLI version)
   - Sample input that triggers the bug

### Suggesting Features

1. Open an issue with the "feature request" label
2. Describe the feature and its use case
3. Explain why it would be valuable

### Code Contributions

1. **Fork** the repository
2. **Clone** your fork: `git clone https://github.com/YOUR_USERNAME/ascii2board.git`
3. **Create a branch**: `git checkout -b feature/your-feature-name`
4. **Make changes** with clear, focused commits
5. **Test** your changes
6. **Push** to your fork: `git push origin feature/your-feature-name`
7. **Submit a Pull Request** with:
   - Clear description of changes
   - Reference to related issues
   - Screenshots if applicable

### Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/ascii2board.git
cd ascii2board

# Install dependencies
npm install

# Build
npm run build

# Test locally
node dist/cli.js --describe "test board"
```

### Code Style

- Use TypeScript for all new code
- Follow existing code patterns
- Use meaningful variable names
- Add comments for complex logic
- Keep functions focused and small

### Testing

- Test with different AI providers
- Test with various input formats (ASCII, descriptions)
- Test template system functionality
- Verify Excalidraw output validity

### Documentation

- Update README.md if adding features
- Update TEMPLATE_SYSTEM_SPEC.md for template changes
- Add JSDoc comments to new functions
- Update CHANGELOG.md

## Areas for Contribution

### High Priority
- [ ] Add more built-in templates
- [ ] Improve pattern detection accuracy
- [ ] Add tests (unit, integration)
- [ ] Optimize template compilation for large datasets

### Medium Priority
- [ ] Add export formats (SVG, PNG via Excalidraw API)
- [ ] Web interface for template editing
- [ ] VS Code extension
- [ ] More AI providers

### Low Priority
- [ ] Documentation translations
- [ ] Video tutorials
- [ ] Example galleries

## Questions?

- Open a [Discussion](https://github.com/calirenato82/ascii2board/discussions)
- Join our Discord (coming soon)
- Email: dev@ascii2board.app

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Help others learn

Thank you for contributing! 🎉
