import { create } from "zustand";

import cardsData from "../data/cards.json";
import notificationsData from "../data/notifications.json";
import spendingData from "../data/spending.json";
import transactionsData from "../data/transactions.json";
import userData from "../data/user.json";
import type { ThemeMode } from "../constants/theme";
import type {
  ActionModalType,
  CardControlKey,
  ProfilePreferenceKey,
  ProfilePreferences,
  SpendingOverviewData,
  Transaction,
  UserProfile,
  VirtualCard,
  WalletNotification,
} from "../types/wallet";

export type VirtualCardPreset = "disposable" | "travel";

interface WalletState {
  theme: ThemeMode;
  user: UserProfile;
  balance: number;
  balanceVisible: boolean;
  cards: VirtualCard[];
  activeCardId: string;
  transactions: Transaction[];
  spending: SpendingOverviewData;
  notifications: WalletNotification[];
  activeModal: ActionModalType | null;
  newCardModalVisible: boolean;
  internationalEnabled: boolean;
  tapToPayEnabled: boolean;
  preferences: ProfilePreferences;

  toggleBalanceVisibility: () => void;
  setActiveCard: (id: string) => void;
  cycleActiveCard: (direction: 1 | -1) => void;
  toggleFreezeCard: (id: string) => void;
  toggleCardDetails: (id: string) => void;
  toggleCardControl: (id: string, control: CardControlKey) => void;
  deleteCard: (id: string) => void;
  openNewCardModal: () => void;
  closeNewCardModal: () => void;
  issueVirtualCard: (preset: VirtualCardPreset) => void;
  openModal: (modal: ActionModalType) => void;
  closeModal: () => void;
  sendMoney: (recipient: string, amount: number) => void;
  addMoney: (amount: number) => void;
  markNotificationsRead: () => void;
  toggleInternational: () => void;
  toggleTapToPay: () => void;
  togglePreference: (key: ProfilePreferenceKey) => void;
  toggleTheme: () => void;
}

const initialUser = userData as UserProfile;
const initialCards = cardsData as VirtualCard[];
const initialTransactions = transactionsData as Transaction[];
const initialSpending = spendingData as SpendingOverviewData;
const initialNotifications = notificationsData as WalletNotification[];

export const useWalletStore = create<WalletState>((set) => ({
  theme: "dark",
  user: initialUser,
  balance: initialUser.balance,
  balanceVisible: true,
  cards: initialCards,
  activeCardId: "amex",
  transactions: initialTransactions,
  spending: initialSpending,
  notifications: initialNotifications,
  activeModal: null,
  newCardModalVisible: false,
  internationalEnabled: true,
  tapToPayEnabled: true,
  preferences: {
    biometrics: true,
    spendAlerts: true,
    travelCurrency: false,
  },

  toggleBalanceVisibility: () =>
    set((state) => ({ balanceVisible: !state.balanceVisible })),

  setActiveCard: (id) => set({ activeCardId: id }),

  cycleActiveCard: (direction) =>
    set((state) => {
      const idx = state.cards.findIndex((card) => card.id === state.activeCardId);
      const safeIdx = idx === -1 ? 0 : idx;
      const nextIdx = (safeIdx + direction + state.cards.length) % state.cards.length;
      return { activeCardId: state.cards[nextIdx].id };
    }),

  toggleFreezeCard: (id) =>
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === id ? { ...card, frozen: !card.frozen } : card,
      ),
    })),

  toggleCardDetails: (id) =>
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === id ? { ...card, detailsVisible: !card.detailsVisible } : card,
      ),
    })),

  toggleCardControl: (id, control) =>
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === id
          ? {
              ...card,
              controls: {
                ...card.controls,
                [control]: !card.controls[control],
              },
            }
          : card,
      ),
    })),

  deleteCard: (id) =>
    set((state) => {
      const remaining = state.cards.filter((card) => card.id !== id);
      const nextActiveId =
        state.activeCardId === id ? (remaining[0]?.id ?? "") : state.activeCardId;
      return {
        cards: remaining,
        activeCardId: nextActiveId,
      };
    }),

  openNewCardModal: () => set({ newCardModalVisible: true }),
  closeNewCardModal: () => set({ newCardModalVisible: false }),

  issueVirtualCard: (preset) =>
    set((state) => {
      const suffix = String(Math.floor(1000 + Math.random() * 9000));
      const cvv = String(Math.floor(100 + Math.random() * 900));
      const isTravel = preset === "travel";
      const newCard: VirtualCard = {
        id: `virtual-${Date.now()}`,
        network: isTravel ? "mastercard" : "visa",
        brand: "KYRO",
        displayName: isTravel ? "KYRO Travel Card" : "Disposable Virtual",
        kind: "virtual",
        tier: isTravel ? "Multi-Currency" : "Single-Use",
        holderName: state.user.fullName.toUpperCase(),
        lastFour: suffix,
        subtitleDigits: suffix,
        maskedNumber: `••••  ••••  ••••  ${suffix}`,
        fullNumber: `${isTravel ? "5412  8810  4402" : "4532  9011  3348"}  ${suffix}`,
        expiry: isTravel ? "12/29" : "01/27",
        cvvMasked: "•••",
        cvvFull: cvv,
        monthlySpent: 0,
        monthlyLimit: isTravel ? 100000 : 25000,
        rewardRate: isTravel ? "2.0% Back" : "1.0% Back",
        rewardEarned: 0,
        pin: `${suffix[0]} ${suffix[1]} ${suffix[2]} ${suffix[3]}`,
        frozen: false,
        detailsVisible: false,
        controls: {
          intl: isTravel,
          nfc: true,
          online: true,
          atm: false,
        },
      };
      return {
        cards: [...state.cards, newCard],
        newCardModalVisible: false,
      };
    }),

  openModal: (modal) => set({ activeModal: modal }),
  closeModal: () => set({ activeModal: null }),

  sendMoney: (recipient, amount) =>
    set((state) => {
      if (amount <= 0 || amount > state.balance) return state;
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        merchant: recipient,
        category: "Transfer",
        timestamp: "Today, Just now",
        dateGroup: "Today",
        timeLabel: "Just now",
        paymentMethodShort: "INR Wallet",
        paymentMethodFull: "INR Wallet · Instant Transfer",
        isCardPayment: false,
        status: "Completed",
        amount,
        incoming: false,
        icon: "arrow-up-right",
      };
      return {
        balance: state.balance - amount,
        transactions: [newTx, ...state.transactions],
        spending: {
          ...state.spending,
          totalSpent: state.spending.totalSpent + amount,
        },
        activeModal: null,
      };
    }),

  addMoney: (amount) =>
    set((state) => {
      if (amount <= 0) return state;
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        merchant: "HDFC Bank Top-up",
        category: "Deposit",
        timestamp: "Today, Just now",
        dateGroup: "Today",
        timeLabel: "Just now",
        paymentMethodShort: "HDFC ••9104",
        paymentMethodFull: state.user.linkedBank,
        isCardPayment: false,
        status: "Completed",
        amount,
        incoming: true,
        icon: "plus-circle",
      };
      return {
        balance: state.balance + amount,
        transactions: [newTx, ...state.transactions],
        activeModal: null,
      };
    }),

  markNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      activeModal: null,
    })),

  toggleInternational: () =>
    set((state) => ({ internationalEnabled: !state.internationalEnabled })),

  toggleTapToPay: () =>
    set((state) => ({ tapToPayEnabled: !state.tapToPayEnabled })),

  togglePreference: (key) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        [key]: !state.preferences[key],
      },
    })),

  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === "dark" ? "light" : "dark",
    })),
}));
