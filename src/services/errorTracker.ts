export interface ErrorLog {
  id: string;
  code: string;
  message: string;
  originalError: string;
  timestamp: string;
}

const FRIENDLY_MESSAGES: Record<string, string> = {
  ERR_NET_TIMEOUT: 'A conexão com o servidor de cartas excedeu o tempo limite (1.5s). O baralho local offline foi ativado.',
  ERR_NET_DECK_CREATE: 'Falha ao criar um novo baralho online. Iniciando jogo com baralho local de fallback.',
  ERR_NET_DRAW: 'Falha ao comprar cartas do servidor. Para evitar travamento, as cartas foram geradas pelo baralho local.',
  ERR_NET_SHUFFLE: 'Não foi possível reembaralhar as cartas no servidor. O reembaralhamento foi feito offline.',
  ERR_STATE_CORRUPT: 'Dados da sessão anterior estavam inválidos ou corrompidos. O jogo foi reiniciado de forma segura.',
  ERR_DEAL_FAIL: 'Ocorreu um erro assíncrono durante a distribuição das cartas. Sua aposta foi estornada para proteção.',
  ERR_SOUND_INIT: 'O navegador bloqueou ou não suporta o sintetizador de áudio. Os efeitos sonoros foram silenciados.',
};

type LogListener = (logs: ErrorLog[]) => void;
const listeners = new Set<LogListener>();

let logsList: ErrorLog[] = [];

export const errorTracker = {
  addLog(code: string, originalError: any) {
    const errorMsg = originalError instanceof Error ? originalError.message : String(originalError);
    const friendlyMsg = FRIENDLY_MESSAGES[code] || 'Ocorreu um erro inesperado no sistema.';
    
    const newLog: ErrorLog = {
      id: `err_${Math.random().toString(36).substring(2, 9)}`,
      code,
      message: friendlyMsg,
      originalError: errorMsg,
      timestamp: new Date().toLocaleTimeString('pt-BR')
    };

    logsList = [newLog, ...logsList].slice(0, 30); // keep last 30 logs
    listeners.forEach((listener) => {
      try {
        listener(logsList);
      } catch (e) {
        console.error("Error trigger in listener:", e);
      }
    });
  },

  getLogs(): ErrorLog[] {
    return logsList;
  },

  clearLogs() {
    logsList = [];
    listeners.forEach((listener) => listener(logsList));
  },

  subscribe(listener: LogListener) {
    listeners.add(listener);
    listener(logsList); // initial call
    return () => {
      listeners.delete(listener);
    };
  }
};
