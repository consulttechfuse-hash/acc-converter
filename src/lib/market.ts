// 1. Fetch LIVE Metals (Gold & Silver) from Yahoo Finance
const fetchMetals = async () => {
  try {
    // Yahoo Finance unofficial API endpoints for Gold (GC=F) and Silver (SI=F)
    const goldRes = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1m&range=1d');
    const goldData = await goldRes.json();
    
    const silverRes = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/SI=F?interval=1m&range=1d');
    const silverData = await silverRes.json();

    // Extract the latest regular market price
    const goldPrice = goldData.chart.result[0].meta.regularMarketPrice;
    const silverPrice = silverData.chart.result[0].meta.regularMarketPrice;

    return { 
      goldUsd: goldPrice || 3672.60, // Fallback if API fails
      silverUsd: silverPrice || 43.97 
    }; 
  } catch (error) {
    console.error("Failed to fetch Yahoo Finance metals, using fallback", error);
    return { goldUsd: 3672.60, silverUsd: 43.97 }; 
  }
};