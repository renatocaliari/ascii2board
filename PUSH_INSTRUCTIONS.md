# 🚀 ASCII2Board - Pronto para GitHub!

O repositório ASCII2Board foi preparado e está pronto para ser publicado no GitHub.

## 📦 O que foi criado

### Código Fonte
- ✅ CLI completo em TypeScript
- ✅ Sistema de Templates Inteligente
- ✅ Suporte a múltiplos providers (Anthropic, Fireworks, OpenRouter, MiniMax)
- ✅ Detecção automática de padrões
- ✅ Merge de arquivos com grouping único

### Documentação (Tudo em Inglês)
- ✅ `README.md` - Documentação completa do projeto
- ✅ `TEMPLATE_SYSTEM_SPEC.md` - Especificação do sistema de templates
- ✅ `CONTRIBUTING.md` - Guia de contribuição
- ✅ `LICENSE` - Licença MIT

### Scripts
- ✅ `push-to-github.sh` - Script auxiliar para push

## 🛠️ Como Publicar no GitHub

### Opção 1: GitHub CLI (Recomendado)

```bash
# 1. Instale o GitHub CLI se não tiver
brew install gh  # macOS
# ou
sudo apt install gh  # Linux

# 2. Faça login no GitHub
gh auth login

# 3. Execute o script
./push-to-github.sh
# Escolha a opção 1
```

### Opção 2: Manual (HTTPS)

```bash
# 1. Crie o repositório no GitHub:
#    https://github.com/new
#    Nome: ascii2board
#    Público: Sim
#    README: Não (já temos um)
#    .gitignore: Não
#    License: Não

# 2. Adicione o remote e push
git remote add origin https://github.com/calirenato82/ascii2board.git
git branch -M main
git push -u origin main
```

### Opção 3: Manual (SSH)

```bash
# 1. Certifique-se que tem SSH key configurado:
#    https://github.com/settings/keys

# 2. Adicione o remote e push
git remote add origin git@github.com:calirenato82/ascii2board.git
git branch -M main
git push -u origin main
```

## 📊 Resumo do Repositório

| Arquivo | Descrição |
|---------|-----------|
| `src/cli.ts` | CLI principal com comandos |
| `src/template-compiler.ts` | Compila templates → Excalidraw |
| `src/template-extractor.ts` | Extrai templates de arquivos |
| `src/pattern-detector.ts` | Detecta padrões repetidos |
| `src/templates/built-in-templates.ts` | @card-deck, @kanban, etc. |
| `src/providers/` | Anthropic, Fireworks, OpenRouter, MiniMax |

### Templates Built-in
- `@card-deck` - Cartas de baralho
- `@kanban` - Board Kanban
- `@swot-matrix` - Matriz SWOT 2x2
- `@timeline` - Linha do tempo horizontal
- `@org-chart` - Organograma

## 📝 Após o Push

Configure o repositório no GitHub:

1. **Adicione tópicos (topics):**
   - excalidraw
   - cli
   - ai
   - templates
   - ascii-art
   - productivity

2. **Habilite recursos:**
   - Issues ✓
   - Discussions ✓
   - Projects (opcional)

3. **Crie labels:**
   - bug
   - enhancement
   - template
   - documentation
   - good first issue

4. **Primeira release:**
   - Tag: v1.0.0
   - Título: "Initial Release - Template System"
   - Descrição: Inclua exemplo de uso

## 📁 O que está no .gitignore

- `node_modules/` - Dependências
- `dist/` - Build output
- `outputs/` - Arquivos de teste
- `*.excalidraw` - Arquivos gerados
- `*.template.json` - Templates extraídos
- `*.content.json` - Conteúdo extraído
- `.env` - Variáveis de ambiente

## 🎯 Comandos para Testar

Depois de clonar o repositório:

```bash
cd ascii2board
npm install
npm run build

# Testar geração
node dist/cli.js --describe "kanban board with 3 columns" -o test.excalidraw

# Testar template
node dist/cli.js compile -t @card-deck -c examples/cards.content.json
```

## 📌 Links Importantes

- **Repositório:** https://github.com/calirenato82/ascii2board
- **Excalidraw:** https://excalidraw.com
- **Issues:** https://github.com/calirenato82/ascii2board/issues
- **Discussions:** https://github.com/calirenato82/ascii2board/discussions

## 🎉 Parabéns!

O ASCII2Board está pronto para ser usado pela comunidade open-source!

---

**Dúvidas?** Abra uma issue no repositório ou consulte o `README.md`
