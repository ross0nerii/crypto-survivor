Crypto Survivor History Atlas — fixed snapshot, through 2026-12-28 UTC.
These are real historical indicative prices. They are not live quotes or execution guarantees.

BTC: 5,110 daily USD closes, 2013-01-01 to 2026-12-28; no absent dates within the selected range.
Source: Jon Hodl, Bitcoin Price Archive, https://github.com/Jon-Hodl/Bitcoin-Price-Archive
Upstream cited by archive: mempool.space. Source archive release is MIT: BTC-LICENSE.txt.
Downloaded https://raw.githubusercontent.com/Jon-Hodl/Bitcoin-Price-Archive/main/prices.json
Transformation: select c (close) and dates in the range; exclude nonpositive readings; retain date and USD.
SHA256 btc.csv: 381656c6ed1566a0f29e3c3b770fb11b513365c004e9ea9741d5b4d12a39289b
These closes are the archive's figures, not a single venue or separately verified trade prints.

ETH: 2,457 daily Chainlink ETH/USD oracle observations, 2020-01-15 to 2026-12-28 inclusive, 83 absent dates.
Source: Open Prices / FairOnChain, DeepMining Lab.
https://fair.deepmining.ch/ethereum
https://github.com/DeepMining-Lab/Open_Price_Infra
File: chainlink_eth_usd.csv, retrieved December 30, 2026 from the public documented file API.
Contract: 0x5f4ec3df9cbd43714fe2740f5e3616155c5b8419 (Ethereum).
Transformation: filter answer_status=ok, positive finite answer_normalized, UTC date in range;
select the row with the most recent round_updated_at_utc per date (UTC); round to six decimals.
No interpolation or forward-filling. Last partial day (December 29) excluded for both series.
SHA256 eth.csv: 5b78b0f1e4b1640aa70c2bae698189c536dcecd41f7b352bfc9d6a400eb02d8a
Source and derived ETH file: Creative Commons Attribution-ShareAlike 4.0 International
https://creativecommons.org/licenses/by-sa/4.0/
Attribution: N. Tovanich, M. I. Sas, C. Lebrun, M. Thadthapong, W. J. Knottenbelt,
A. Gaudinat and M. Mattavelli, “SoK: Unified Blockchain Data Structure”, 2025
7th International Conference on Blockchain Computing and Applications (BCCA), IEEE, 2025,
pp. 310–325, doi:10.1109/BCCA66705.2025.11229695.
No affiliation or endorsement implied. Historical data is not predictive.
