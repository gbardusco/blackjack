# Grand Royale - Classic Blackjack 21

Uma experiência premium, imersiva e totalmente responsiva de 21 (Blackjack) clássico jogado diretamente no navegador. O projeto foi projetado com estética de cassino clássico de luxo (*Classic Luxury Casino*), com feltro verde-escuro, bordas de mogno, painéis glassmorphic, botões em gradiente dourado, animações tridimensionais e sonorização espacializada.

---

## 🚀 Recursos Principais

### 1. 🎨 Personalização de Temas de Luxo
* **Cores de Feltro**: Troque a cor do feltro em tempo real no painel de configurações para Verde Cassino, Vermelho Royal, Azul Real ou Preto Onyx.
* **Estilos de Madeira**: Modifique o acabamento da moldura das bordas da mesa para Mogno Imperial, Carvalho Clássico ou Nogueira Escura.
* **Física Real de Cartas**: Animações em CSS 3D fazem as cartas saírem girando e deslizando realisticamente de dentro do *Shoe* (monte de baralho) até a mão do jogador.

### 2. 🔊 Áudio Espacializado 3D (Web Audio API)
* Utiliza a classe `StereoPannerNode` do navegador para posicionar efeitos sonoros no espaço estéreo com base na sua posição física na tela:
  * Distribuição de cartas: Sons projetados à direita estéreo (+0.7), alinhado ao baralho.
  * Colocação de fichas: Som projetado levemente à esquerda (-0.15), alinhado ao círculo de aposta.
  * Fim de Rodada: Varreduras estéreo dinâmicas de frequência que varrem da esquerda para a direita (vitória) e vice-versa (derrota).
  * Troféus: Um arpejo brilhante em Dó Maior que preenche progressivamente os canais estéreo de ponta a ponta.

### 3. ⌨️ Atalhos de Teclado (Gameplay Ágil)
* Mapeamento de teclas para acionar ações sem precisar usar o mouse:
  * `Espaço` ou `H` -> Pedir Carta (*Hit*)
  * `Enter` ou `S` -> Parar Jogada (*Stand*)
  * `D` -> Dobrar Aposta (*Double Down*)
  * `Espaço` ou `N` -> Avançar para a Nova Rodada (quando a rodada atual terminar)
* Os atalhos são desativados inteligentemente quando qualquer modal está aberto.

### 4. 📊 Gráfico SVG Dinâmico de Saldo e Troféus
* **Gráfico de Evolução de Saldo**: Renderiza uma curva de linha vetorial SVG nativa que mapeia as oscilações do seu saldo nas últimas 15 rodadas, com gradientes dourados e marcadores interativos.
* **Galeria de Conquistas (Trophies)**: Exibe medalhas e troféus desbloqueados com base no seu desempenho (All-in vitorioso, Blackjack natural, Five Card Charlie, etc.).

### 5. 🏆 Sistema de Conquistas Locais (Achievements)
* Desbloqueie conquistas salvas localmente no `localStorage`:
  * *Primeira Vitória*: Ganhar a primeira mão.
  * *Ousadia e Alegria*: Vencer apostando tudo (All-In).
  * *Natural de 21*: Obter um Blackjack natural de 2 cartas.
  * *Mão de Ferro*: Ganhar acumulando 5 cartas sem estourar.
  * *Tubarão de Cassino*: Alcançar saldo de $5.000 fichas.
  * *Fênix do Feltro*: Recuperar-se de menos de $50 fichas para mais de $1.000.
* Desbloqueios acionam um banner premium deslizante (*Toast Notification*) e o efeito de áudio estéreo brilhante de troféu.

### 6. 💸 Fluxo de Recuperação de Falência (Bankruptcy)
* Ao zerar o saldo de fichas na fase de aposta, um modal de falência personalizado é aberto automaticamente para oferecer opções de recuperação imediata:
  * **Aceitar Recarga ($500)**: Concede um empréstimo de cortesia para continuar jogando sem perder as estatísticas e conquistas.
  * **Reiniciar Tudo ($1.000)**: Executa um reset completo do jogo, voltando com $1.000 fichas, mas limpando todo o histórico.

### 7. 🌐 Suporte a Multi-idioma (Português Padrão / Inglês)
* Suporte nativo completo gerenciado por contexto, permitindo alternar idiomas em tempo real. O Português é carregado como idioma padrão e a escolha do jogador é persistida no `localStorage`.

### 8. 🛡️ Resiliência Offline Automatizada
* Consome a API [Deck of Cards API](https://deckofcardsapi.com) com um timeout rígido de 1.5s para evitar travamentos. Reverte silenciosa e instantaneamente para um simulador local de baralho embaralhado (com algoritmo Fisher-Yates) em caso de instabilidade na rede.

---

## 📂 Estrutura do Projeto

```
aula02/
├── index.html                 # Ponto de entrada (fontes Cinzel e Inter)
├── package.json               # Configurações do npm e scripts de build
├── vite.config.ts             # Configuração do Vite
├── src/
│   ├── main.tsx               # Inicializador do React DOM
│   ├── index.css              # Temas, molduras de madeira, toast e animação de cartas
│   ├── App.tsx                # Layout principal, atalhos de teclado e orquestração de modais
│   ├── components/
│   │   ├── Board.tsx          # Tabuleiro de feltro clássico e círculo de apostas
│   │   ├── Card.tsx           # Cartas com animação de flip e fallback em HTML/CSS
│   │   ├── Hand.tsx           # Exibição de pontuação e fileira de cartas
│   │   ├── BettingControls.tsx# Seleção de fichas e confirmação de aposta
│   │   ├── ActionControls.tsx # Botões de Hit, Stand, Double e mensagens do Dealer
│   │   ├── StatusBanner.tsx   # Alerta de modo offline e mensagens de fim de rodada
│   │   ├── Header.tsx         # Estatísticas, saldo de moedas e barra de ferramentas
│   │   ├── TutorialModal.tsx  # Tour guiado interativo (com máscara e posicionamento)
│   │   ├── ConfirmModal.tsx   # Modal de confirmação customizado
│   │   ├── ErrorLogsModal.tsx # Exibição de logs técnicos de diagnóstico
│   │   ├── SettingsModal.tsx  # Seleção de feltros, molduras de madeira e atalhos
│   │   ├── StatsModal.tsx     # Gráfico SVG de saldo e galeria de conquistas
│   │   ├── BankruptcyModal.tsx# Opções de recarga de fichas de cortesia
│   │   └── ToastNotification.tsx # Alerta de desbloqueio de troféus
│   ├── contexts/
│   │   └── LanguageContext.tsx# Gerenciador de traduções em tempo real (PT/EN)
│   ├── hooks/
│   │   ├── useBlackjack.ts    # Máquina de estados principal do jogo e conquistas
│   │   └── useLocalStorageState.ts # Sincronização com localStorage
│   ├── services/
│   │   ├── deckApi.ts         # Requisições de baralho e simulador offline
│   │   ├── errorTracker.ts    # Captura e formatação de logs técnicos de exceções
│   │   └── soundService.ts    # Sintetizador procedural estéreo (Web Audio API)
│   └── utils/
│       ├── blackjackRules.ts  # Regras e cálculo de pontos do jogo
│       └── achievements.ts    # Dados estáticos dos troféus do cassino
```

---

## 🛠️ Tecnologias Utilizadas

* **React 18** + **TypeScript**
* **Vite** (Ambiente de desenvolvimento ultrarrápido)
* **Lucide React** (Ícones vetoriais modernos)
* **Canvas Confetti** (Animações de comemoração)
* **Vanilla CSS** (Folhas de estilo customizadas responsivas e otimizadas para mobile, sem Tailwind)

---

## 💻 Como Executar o Jogo

1. Instale as dependências na pasta raiz do projeto:
   ```bash
   npm install
   ```
2. Inicie o servidor de desenvolvimento local:
   ```bash
   npm run dev
   ```
   *O jogo estará disponível em `http://localhost:5174/` ou `http://localhost:5173/`.*
3. Para gerar a build de produção compactada:
   ```bash
   npm run build
   ```
