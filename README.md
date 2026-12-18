# 🏆 Melhores do Ano Fat Family

Aplicativo moderno, interativo e ágil para votação e premiação da **Fat Family**, com design otimizado, suporte a fotos/imagens reais e capacidade para categorias com **12 ou mais candidatos**!

---

## ✨ O que mudou e novidades

- 🏷️ **Identidade Fat Family**: Títulos, cabeçalhos, código de sala (`FAT-XXXX`) e pódio oficial com o nome **Melhores do Ano Fat Family**.
- 📐 **Card de Categoria Compacto**: Reduzido para ocupar mínimo espaço vertical, dando foco total aos candidatos.
- 👥 **Suporte para +12 Candidatos por Categoria**:
  - Grid responsivo de alta densidade (`grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6`).
  - Cards compactos, limpos e sem poluição visual.
- 🖼️ **Suporte a Imagens nos Cards**:
  - Campo `"image"` no JSON: adicione URL de fotos dos membros da Fat Family ou caminhos de imagens locais.
  - Fallback automático caso a imagem não exista ou falhe no carregamento.
- 🗳️ **Votação por Turnos & Apuração Final**:
  - O resultado **só aparece no final**, categoria a categoria.
  - O turno só avança quando todos votarem ou o Admin clicar em *"Encerrar Turno"*.
  - Show de Apuração com suspense dramático, contagem de votos ponto a ponto e pódio completo (1º, 2º e 3º lugar).
- 🛡️ **Exportação de Auditoria (Exclusivo ADM)**:
  - No pódio final, o Host/ADM pode exportar relatório completo em **CSV (Excel)** ou **JSON** contendo todos os votantes, horários e votos para compliance.
- 💬 **Reações ao Vivo com Nick & Efeitos Sonoros Retrô**:
  - Reações flutuantes ao vivo com o nick de quem reagiu (`@nick` ou `★ VOCÊ`).
  - Sons sintetizados via Web Audio API: buzina de DJ (Airhorn), palhaço (Honk), laser 8-bit, trompete triste (Wah-Wah), mola de desenho (Boing), estourar de pipoca (Pop), e botão para mutar/desmutar.

---

## 🛠️ Como Cadastrar Novas Categorias e Candidatos

Basta editar o arquivo [categories.json](file:///home/cayodiebe/melhores-do-ano/src/data/categories.json).

### Exemplo de Estrutura:
```json
[
  {
    "id": "melhor-dev",
    "title": "Melhor Dev do Ano 💻",
    "subtitle": "Quem mais se destacou no código e arquitetura.",
    "tag": "ENGENHARIA",
    "nominees": [
      {
        "id": "dev-1",
        "name": "Nome da Pessoa",
        "role": "Cargo / Setor",
        "image": "https://link-da-foto.com/foto.jpg"
      },
      {
        "id": "dev-2",
        "name": "Outra Pessoa",
        "role": "Cargo / Setor",
        "image": "https://link-da-foto.com/foto2.jpg"
      }
    ]
  }
]
```

> **Dica**: Você pode adicionar quantos candidatos quiser por categoria (4, 12, 16, 20+). O grid se adapta automaticamente!

---

## 🚀 Como Rodar Localmente

```bash
npm install
npm run dev
```

- Acesse `http://localhost:5173`
- Senha de Administrador para criar sala: **`123456`**
