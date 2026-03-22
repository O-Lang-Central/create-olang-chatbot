# 🤖 O-Lang Governed RAG Chatbot

A production-ready, auditable chatbot scaffolded in seconds with `npx create-olang-chatbot`.

## ✨ Features
- ✅ **Governance by design**: Allowlist-only resolver execution
- ✅ **Cryptographic audit logs**: Tamper-evident execution traces
- ✅ **Multilingual hallucination prevention**: Blocks deceptive claims in 10+ African + global languages
- ✅ **RAG out of the box**: Ground responses in your documents
- ✅ **Embed anywhere**: Drop-in widget for websites

## 🚀 Quick Start

```bash
# 1. Scaffold your chatbot
npx create-olang-chatbot my-assistant
cd my-assistant

# 2. Configure
cp .env.example .env
# Edit .env → add your GROQ_API_KEY

# 3. Add documents
echo "Your knowledge here" > docs/knowledge.txt

# 4. Start
npm start

# 5. Open http://localhost:3000