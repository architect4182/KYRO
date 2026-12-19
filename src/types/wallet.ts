export type CardNetwork = "amex" | "mastercard" | "visa";
export type CardKind = "physical" | "virtual";

export type TransactionIconKey =
  | "shopping-bag"
  | "coffee"
  | "landmark"
  | "film"
  | "arrow-up-right"
  | "plus-circle"
  | "car"
  | "zap"
  | "smartphone"
  | "croissant";

export type SpendingColorKey =
  | "midnight-navy"
  | "light-secondary"
  | "soft-lavender"
  | "light-outline";

export type ActionModalType =
  | "send"
  | "receive"
  | "add-money"
  | "more"
  | "notifications";

export interface ProfilePreferences {
  biometrics: boolean;
  spendAlerts: boolean;
  travelCurrency: boolean;
}

export type ProfilePreferenceKey = keyof ProfilePreferences;

export interface UserProfile {
  firstName: string;
  fullName: string;
  initials: string;
  handle: string;
  memberId: string;
  phoneMasked: string;
  email: string;
  tier: string;
  upiId: string;
  walletLabel: string;
  greeting: string;
  linkedBank: string;
  primaryBankLabel: string;
  balance: number;
  monthlyGrowthPercent: number;
}

export interface CardControls {
  intl: boolean;
  nfc: boolean;
  online: boolean;
  atm: boolean;
}

export type CardControlKey = keyof CardControls;

export interface VirtualCard {
  id: string;
  network: CardNetwork;
  brand: string;
  displayName: string;
  kind: CardKind;
  tier: string;
  holderName: string;
  lastFour: string;
  subtitleDigits: string;
  maskedNumber: string;
  fullNumber: string;
  expiry: string;
  cvvMasked: string;
  cvvFull: string;
  monthlySpent: number;
  monthlyLimit: number;
  rewardRate: string;
  rewardEarned: number;
  pin: string;
  frozen: boolean;
  detailsVisible: boolean;
  controls: CardControls;
}

export type ActivityFilter = "all" | "expense" | "income" | "card";

export interface Transaction {
  id: string;
  merchant: string;
  category: string;
  timestamp: string;
  dateGroup: string;
  timeLabel: string;
  paymentMethodShort: string;
  paymentMethodFull: string;
  isCardPayment: boolean;
  status: "Completed" | "Pending";
  amount: number;
  incoming: boolean;
  icon: TransactionIconKey;
}

export interface SpendingCategory {
  id: string;
  name: string;
  amount: number;
  percentOfBudget: number;
  colorKey: SpendingColorKey;
}

export interface SpendingTrendPoint {
  id: string;
  label: string;
  range: string;
  amount: number;
}

export interface SpendingOverviewData {
  month: string;
  budgetLimit: number;
  totalSpent: number;
  categories: SpendingCategory[];
  weeklyTrend?: SpendingTrendPoint[];
}

export interface WalletNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export type CardsStackParamList = {
  CardsList: undefined;
  CardDetails: { cardId: string };
};

export type RootTabParamList = {
  Home: undefined;
  Cards: undefined;
  Activity: undefined;
  Profile: undefined;
};
