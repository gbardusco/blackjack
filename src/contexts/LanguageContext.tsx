import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'pt' | 'en';

const translations = {
  pt: {
    // Header
    brandSub: 'Blackjack Clássico',
    you: 'Você',
    dealer: 'Banca',
    pushes: 'Empates',
    winRate: 'Vitórias',
    yourBalance: 'Seu Saldo',
    resetTitle: 'Resetar Jogo',
    resetMessage: 'Deseja realmente resetar o jogo? Isso irá apagar seu saldo e histórico de rodadas permanentemente.',
    resetConfirm: 'Resetar',
    resetCancel: 'Voltar',
    titleTutorial: 'Como Jogar',
    titleLogs: 'Registros de Diagnósticos',
    tooltipTutorial: 'Ver Tutorial de Como Jogar',
    tooltipLogs: 'Ver Registros de Diagnósticos',
    tooltipSoundOn: 'Mudar para Mudo',
    tooltipSoundOff: 'Ativar Som',
    tooltipReset: 'Resetar Jogo',
    tooltipLang: 'Alterar Idioma',

    // Board / Table
    shoe: 'Shoe (6 Baralhos)',
    cardsRemaining: 'cartas',
    betTitle: 'Aposta',
    betCircleActive: 'Ativa',
    betCircleEmpty: 'Vazio',
    playerHandTitle: 'Sua Mão',
    dealerHandTitle: 'Banca (Dealer)',
    waitingForCards: 'Aguardando cartas...',

    // Betting Controls
    placeYourBet: 'Faça sua Aposta',
    selectedBet: 'Aposta Selecionada',
    selectChipsPrompt: 'Selecione as fichas para apostar',
    clear: 'Limpar',
    allIn: 'All In',
    confirmBet: 'Confirmar Aposta',
    dealing: 'Distribuindo...',

    // Action Controls
    hit: 'Hit (Pedir)',
    stand: 'Stand (Parar)',
    double: 'Double (Dobrar)',
    dealerDrawing: 'Dealer comprando cartas...',
    nextRound: 'Nova Rodada',

    // Status Banner
    bust: 'Estourou!',
    bustSub: 'Sua mão passou de 21 pontos.',
    blackjack: '★ BLACKJACK! ★',
    blackjackSub: 'Pagamento de 3 para 2 realizado!',
    win: 'Você Venceu!',
    winSub: 'As fichas são suas.',
    lose: 'A Banca Venceu',
    loseSub: 'Mais sorte na próxima rodada.',
    push: 'Empate (Push)',
    pushSub: 'Sua aposta foi devolvida.',
    offlineMode: 'Conexão instável. Jogando em Modo Offline (baralho simulado localmente)',
    
    // Tour (TutorialModal)
    tourWelcomeTitle: 'Bem-vindo ao Grand Royale!',
    tourWelcomeContent: 'Você acaba de entrar no cassino clássico de 21 (Blackjack). O seu objetivo é simples: chegar o mais próximo possível de 21 pontos sem ultrapassar (estourar), tendo uma pontuação maior do que a Banca (Dealer). Se você passar de 21 pontos, você "estoura" e perde a aposta automaticamente.',
    tourHeaderTitle: 'Painel de Status',
    tourHeaderContent: 'Aqui na parte superior você acompanha suas estatísticas e fichas em tempo real. "Seu Saldo" exibe o montante de fichas disponíveis, e "Estatísticas" mostra suas vitórias, derrotas da Banca, empates e aproveitamento (Win Rate).',
    tourCircleTitle: 'Área de Aposta Central',
    tourCircleContent: 'Este círculo no centro da mesa de feltro exibe a sua aposta ativa. Ele mostra "Vazio" quando você ainda não apostou e exibe uma Ficha 3D com o valor apostado e o status "Ativa" após confirmar.',
    tourBettingTitle: 'Controles de Aposta',
    tourBettingContent: 'Para começar uma rodada, você define e confirma o valor de aposta aqui. Selecione as Fichas ($10, $50, $100, $500) para compor seu montante, use "Limpar" para zerar ou "All In" para apostar tudo, e clique em "Confirmar Aposta" para iniciar o jogo!',
    tourButtonsTitle: 'Opções do Jogo e Diagnósticos',
    tourButtonsContent: 'Estes botões no canto superior direito oferecem ferramentas adicionais: Ajuda (?) abre este guia, Alerta abre os diagnósticos de API, Som liga/desliga o áudio sintetizado e Reset limpa o histórico de jogo reiniciando com $1.000.',
    tourNext: 'Próximo',
    tourBack: 'Anterior',
    tourDone: 'Entendido!',
    
    // Logs Modal
    logsClose: 'Fechar',
    logsTitle: 'Central de Diagnósticos',
    logsSubtitle: 'Erros técnicos mapeados para a sessão atual.',
    logsEmpty: 'Nenhum erro registrado nesta sessão. O sistema está estável!',
    logsTime: 'Hora',
    logsCode: 'Código',
    logsDetail: 'Detalhe Técnico',
    logsFriendly: 'Mensagem Amigável',

    // Settings Modal
    settingsTitle: 'Configurações do Cassino',
    feltColor: 'Cor do Feltro',
    woodBorder: 'Estilo da Moldura de Madeira',
    greenCassino: 'Verde Cassino',
    redRoyal: 'Vermelho Royal',
    blueRoyal: 'Azul Real',
    blackOnyx: 'Preto Onyx',
    woodMahogany: 'Mogno Imperial',
    woodOak: 'Carvalho Clássico',
    woodWalnut: 'Nogueira Escura',
    kbdShortcuts: 'Atalhos de Teclado',
    kbdHitDesc: 'Espaço ou H - Pedir Carta (Hit)',
    kbdStandDesc: 'Enter ou S - Parar Jogada (Stand)',
    kbdDoubleDesc: 'D - Dobrar Aposta (Double)',
    kbdNextDesc: 'Espaço ou N - Nova Rodada',

    // Stats & Achievements
    statsTitle: 'Estatísticas do Jogador',
    balanceHistory: 'Histórico de Saldo (Últimas 15 rodadas)',
    trophiesTitle: 'Galeria de Troféus',
    statWins: 'Vitórias',
    statLosses: 'Derrotas',
    statPushes: 'Empates',
    statBlackjacks: 'Blackjacks',
    statBusts: 'Estouros',
    statMaxBet: 'Maior Aposta',
    statAverageBet: 'Aposta Média',
    toastUnlock: '🏆 Troféu Desbloqueado!',

    // Trophies details
    ach_first_win_title: 'Primeira Vitória',
    ach_first_win_desc: 'Ganhou a primeira rodada contra a Banca.',
    ach_all_in_win_title: 'Ousadia e Alegria',
    ach_all_in_win_desc: 'Apostou todas as fichas e venceu.',
    ach_pure_blackjack_title: 'Natural de 21',
    ach_pure_blackjack_desc: 'Obteve um Blackjack natural de duas cartas.',
    ach_five_card_title: 'Mão de Ferro',
    ach_five_card_desc: 'Acumulou 5 cartas sem estourar.',
    ach_high_roller_title: 'Tubarão de Cassino',
    ach_high_roller_desc: 'Alcançou um saldo de $5.000 fichas.',
    ach_phoenix_title: 'Fênix do Feltro',
    ach_phoenix_desc: 'Recuperou-se de menos de $50 fichas para mais de $1.000.',
    bankruptcyTitle: '🚨 Falência!',
    bankruptcyMsg: 'Você ficou sem fichas! Para continuar no jogo, a casa lhe oferece um empréstimo de cortesia de $500 fichas, ou você pode optar por resetar todo o jogo para $1.000 (zerando suas estatísticas).',
    bankruptcyGift: 'Aceitar Recarga ($500)',
    bankruptcyReset: 'Reiniciar Tudo ($1.000)',
  },
  en: {
    // Header
    brandSub: 'Blackjack Classic',
    you: 'You',
    dealer: 'Dealer',
    pushes: 'Ties',
    winRate: 'Win Rate',
    yourBalance: 'Your Balance',
    resetTitle: 'Reset Game',
    resetMessage: 'Do you really want to reset the game? This will wipe your balance and round history permanently.',
    resetConfirm: 'Reset',
    resetCancel: 'Cancel',
    titleTutorial: 'How to Play',
    titleLogs: 'Diagnostic Logs',
    tooltipTutorial: 'View How to Play Tutorial',
    tooltipLogs: 'View Diagnostic Logs',
    tooltipSoundOn: 'Mute Sound',
    tooltipSoundOff: 'Enable Sound',
    tooltipReset: 'Reset Game',
    tooltipLang: 'Change Language',

    // Board / Table
    shoe: 'Shoe (6 Decks)',
    cardsRemaining: 'cards',
    betTitle: 'Bet',
    betCircleActive: 'Active',
    betCircleEmpty: 'Empty',
    playerHandTitle: 'Your Hand',
    dealerHandTitle: 'Dealer Hand',
    waitingForCards: 'Waiting for cards...',

    // Betting Controls
    placeYourBet: 'Place Your Bet',
    selectedBet: 'Selected Bet',
    selectChipsPrompt: 'Select chips to place a bet',
    clear: 'Clear',
    allIn: 'All In',
    confirmBet: 'Confirm Bet',
    dealing: 'Dealing...',

    // Action Controls
    hit: 'Hit',
    stand: 'Stand',
    double: 'Double',
    dealerDrawing: 'Dealer drawing cards...',
    nextRound: 'Next Round',

    // Status Banner
    bust: 'Bust!',
    bustSub: 'Your hand exceeded 21 points.',
    blackjack: '★ BLACKJACK! ★',
    blackjackSub: '3 to 2 payout completed!',
    win: 'You Win!',
    winSub: 'The chips are yours.',
    lose: 'Dealer Wins',
    loseSub: 'Better luck next round.',
    push: 'Push (Tie)',
    pushSub: 'Your bet was returned.',
    offlineMode: 'Unstable connection. Playing in Offline Mode (local simulated deck)',

    // Tour (TutorialModal)
    tourWelcomeTitle: 'Welcome to Grand Royale!',
    tourWelcomeContent: 'You have just entered the classic 21 (Blackjack) casino. Your goal is simple: get as close to 21 points as possible without going over (busting), having a higher score than the Dealer. If you exceed 21 points, you bust and automatically lose your bet.',
    tourHeaderTitle: 'Status Panel',
    tourHeaderContent: 'Here at the top you can track your stats and chips in real-time. "Your Balance" shows your available chips, and "Stats" shows your wins, dealer wins, ties, and win rate percentage.',
    tourCircleTitle: 'Central Betting Spot',
    tourCircleContent: 'This circle in the center of the felt table displays your active bet. It shows "Empty" when you have not bet yet and displays a 3D chip stack with the status "Active" once confirmed.',
    tourBettingTitle: 'Betting Controls',
    tourBettingContent: 'To start a round, you set and confirm your bet amount here. Select the Chips ($10, $50, $100, $500) to build your bet, use "Clear" to reset or "All In" to risk all your balance, and click "Confirm Bet" to start!',
    tourButtonsTitle: 'Game Options & Diagnostics',
    tourButtonsContent: 'These buttons on the top right offer additional tools: Help (?) opens this guide, Alert opens the API diagnostics log, Sound toggles the synthesized audio, and Reset clears game history starting over with $1,000.',
    tourNext: 'Next',
    tourBack: 'Back',
    tourDone: 'Got it!',
    
    // Logs Modal
    logsClose: 'Close',
    logsTitle: 'Diagnostics Center',
    logsSubtitle: 'Technical errors mapped to the current session.',
    logsEmpty: 'No errors registered in this session. The system is stable!',
    logsTime: 'Time',
    logsCode: 'Code',
    logsDetail: 'Technical Detail',
    logsFriendly: 'Friendly Message',

    // Settings Modal
    settingsTitle: 'Casino Settings',
    feltColor: 'Felt Color',
    woodBorder: 'Wood Border Style',
    greenCassino: 'Casino Green',
    redRoyal: 'Royal Red',
    blueRoyal: 'Royal Blue',
    blackOnyx: 'Onyx Black',
    woodMahogany: 'Imperial Mahogany',
    woodOak: 'Classic Oak',
    woodWalnut: 'Dark Walnut',
    kbdShortcuts: 'Keyboard Shortcuts',
    kbdHitDesc: 'Space or H - Draw Card (Hit)',
    kbdStandDesc: 'Enter or S - Stand Play',
    kbdDoubleDesc: 'D - Double Down',
    kbdNextDesc: 'Space or N - Next Round',

    // Stats & Achievements
    statsTitle: 'Player Statistics',
    balanceHistory: 'Balance History (Last 15 rounds)',
    trophiesTitle: 'Trophy Gallery',
    statWins: 'Wins',
    statLosses: 'Losses',
    statPushes: 'Ties',
    statBlackjacks: 'Blackjacks',
    statBusts: 'Busts',
    statMaxBet: 'Highest Bet',
    statAverageBet: 'Average Bet',
    toastUnlock: '🏆 Trophy Unlocked!',

    // Trophies details
    ach_first_win_title: 'First Win',
    ach_first_win_desc: 'Won your first round against the Dealer.',
    ach_all_in_win_title: 'All In Victory',
    ach_all_in_win_desc: 'Wagered your entire balance and won.',
    ach_pure_blackjack_title: 'Natural 21',
    ach_pure_blackjack_desc: 'Received a natural two-card Blackjack.',
    ach_five_card_title: 'Five Card Charlie',
    ach_five_card_desc: 'Collected 5 cards in a hand without busting.',
    ach_high_roller_title: 'Casino High Roller',
    ach_high_roller_desc: 'Reached a balance of $5,000 chips.',
    ach_phoenix_title: 'Felt Phoenix',
    ach_phoenix_desc: 'Recovered from under $50 chips back up to $1,000+.',
    bankruptcyTitle: '🚨 Bankrupt!',
    bankruptcyMsg: 'You ran out of chips! To keep playing, the house offers you a courtesy loan of $500 chips, or you can choose to reset the entire game back to $1,000 (wiping your statistics).',
    bankruptcyGift: 'Claim Gift ($500)',
    bankruptcyReset: 'Reset All ($1,000)',
  }
};

export type TranslationKeys = keyof typeof translations.pt;

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKeys) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('blackjack_language');
    return (saved === 'en' || saved === 'pt') ? saved : 'pt';
  });

  useEffect(() => {
    localStorage.setItem('blackjack_language', language);
  }, [language]);

  const t = (key: TranslationKeys): string => {
    return translations[language][key] || translations['pt'][key] || String(key);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
