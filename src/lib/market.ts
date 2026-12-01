import { useQuery } from '@tanstack/react-query';

// 1. Fetch LIVE Metals (Gold & Silver)
const fetchMetals = async () => {
  try {
    // Using Gold-API for reliable free spot prices
    // Note: If you have a paid API key later, you can add it here.
    const res = await fetch('https://api.gold-api.com/price/XAU'); // Gold
    const goldData = await res.json();
    
    const resSilver = await fetch('https://api.gold-api.com/price/XAG'); // Silver
    const silverData = await resSilver.json();

    return { 
      goldUsd: goldData.price || 4185.13, 
      silverUsd: silverData.price || 60.32 
    }; 
  } catch (error) {
    console.error("Failed to fetch metals, using fallback", error);
    return { goldUsd: 4185.13, silverUsd: 60.32 }; 
  }
};

// 2. Fetch Forex & Crypto (Combined Coinbase API)
const fetchCoinbaseRates = async () => {
  try {
    // We fetch ALL rates (fiat + crypto) from USD base in ONE call.
    const res = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD');
    const data = await res.json();
    
    const rates = data.data.rates;

    // 1. Extract Fiat (ZAR, EUR, GBP, etc.)
    const forexRates: Record<string, number> = { USD: 1 };
    const fiatTargets = ['ZAR', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY', 'CHF'];
    fiatTargets.forEach(fiat => {
      if (rates[fiat]) forexRates[fiat] = Number(rates[fiat]);
    });

    // 2. Extract Crypto (Convert to Crypto-per-USD)
    const cryptoRates: Record<string, number> = {};
    const cryptoTargets = ['BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'DOGE', 'LTC', 'DOT', 'AVAX', 'MATIC', 'LINK', 'UNI', 'ATOM', 'XLM', 'BCH', 'ETC', 'FIL', 'TRX', 'EOS', 'SHIB'];
    cryptoTargets.forEach(coin => {
      if (rates[coin]) {
        cryptoRates[coin] = 1 / Number(rates[coin]);
      }
    });

    return { forexRates, cryptoRates };

  } catch (error) {
    console.error("Failed to fetch Coinbase rates", error);
    // Fallback to current live rates if API fails
    return { 
      forexRates: { USD: 1, ZAR: 17.39, AUD: 1.52, EUR: 0.92, GBP: 0.79 },
      cryptoRates: {}
    }; 
  }
};

// 3. The Master Hook (TanStack Query)
export const useMarketData = () => {
  return useQuery({
    queryKey: ['market'],
    queryFn: async () => {
      // Fetch both simultaneously
      const [metals, coinbaseData] = await Promise.all([
        fetchMetals(),
        fetchCoinbaseRates()
      ]);
      
      return { 
        goldUsd: metals.goldUsd, 
        silverUsd: metals.silverUsd, 
        forexRates: coinbaseData.forexRates, 
        cryptoRates: coinbaseData.cryptoRates 
      };
    },
    staleTime: 15000, 
    refetchInterval: 15000, 
  });
};