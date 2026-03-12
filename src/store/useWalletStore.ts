import { create } from 'zustand';

// Tipados basados en el backend de NestJS
interface Wallet {
  id: string;
  userId: string;
  chips: number;
}

interface Transaction {
  id: string;
  amount: number;
  type: string;
  createdAt: string;
}

// Interfaz del estado global
interface WalletState {
  // Datos del usuario y wallet
  userId: string | null;
  wallet: Wallet | null;
  chipsInMoney: number;
  chipColor: string;
  transactions: Transaction[];
  
  // Datos de la apuesta actual
  currentBetAmount: number;
  currentGameDescription: string;

  // Estados de UX (Carga y Errores)
  isLoading: boolean;
  isBetting: boolean;
  error: string | null;

  // Acciones
  setUserId: (id: string) => void;
  setBetAmount: (amount: number) => void;
  setGameDescription: (description: string) => void;
  fetchBalance: () => Promise<void>;
  placeBet: () => Promise<void>;
  clearBet: () => void;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  userId: null,
  wallet: null,
  chipsInMoney: 0,
  chipColor: 'WHITE',
  transactions: [],
  
  currentBetAmount: 0,
  currentGameDescription: '',

  isLoading: false,
  isBetting: false,
  error: null,

  setUserId: (id) => set({ userId: id }),
  setBetAmount: (amount) => set({ currentBetAmount: amount }),
  setGameDescription: (description) => set({ currentGameDescription: description }),
  clearBet: () => set({ currentBetAmount: 0, currentGameDescription: '', error: null }),

  fetchBalance: async () => {
    const { userId } = get();
    if (!userId) return;

    set({ isLoading: true, error: null });
    try {
      // Llamada al endpoint: GET /wallet/:userId
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wallet/${userId}`);
      if (!response.ok) throw new Error('Error al obtener el saldo');
      
      const data = await response.json();
      set({ 
        wallet: data.wallet, 
        chipsInMoney: data.chipsInMoney, 
        chipColor: data.chipColor, 
        transactions: data.transactions,
        isLoading: false 
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  placeBet: async () => {
    const { userId, currentBetAmount, currentGameDescription } = get();
    
    if (!userId || currentBetAmount <= 0) {
      set({ error: 'Monto de apuesta inválido' });
      return;
    }

    set({ isBetting: true, error: null });
    try {
      // Llamada al endpoint: POST /wallet/bet
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wallet/bet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Enviamos exactamente lo que pide el ProcessBetDto
        body: JSON.stringify({
          userId,
          chipsAmount: currentBetAmount,
          gameDescription: currentGameDescription,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Manejo del InsufficientFundsError que devuelve NestJS
        throw new Error(data.message || 'Error al procesar la apuesta');
      }

      // Actualizamos el estado de la wallet con la respuesta exitosa
      set((state) => ({ 
        wallet: data.wallet,
        isBetting: false,
        // Limpiamos la apuesta de la mesa una vez confirmada
        currentBetAmount: 0 
      }));

      // Opcional: Refrescar el historial completo
      get().fetchBalance();

    } catch (error: any) {
      set({ error: error.message, isBetting: false });
    }
  },
}));