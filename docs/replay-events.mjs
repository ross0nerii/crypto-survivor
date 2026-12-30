import {ARCHIVE} from './archive-data.mjs';
// Exact-date episode context, separate from the 65-milestone Atlas.
// The event date refers to the action/announcement, not the date of a later reference.
const note=(id,date,title,desc,source,related=null)=>({id,date,title,desc,source,related,replayNote:true});
export const REPLAY_NOTES=[
 note('gox-filing','2014.02.28','Mt. Gox seeks civil rehabilitation','The exchange files an application with the Tokyo District Court; orders restrict payments and asset disposal.','https://www.mtgox.com/img/pdf/20140416_002_announce_en.pdf','gox'),
 note('gox-chapter15','2014.03.10','Mt. Gox files for Chapter 15 recognition','A petition is filed in the US Bankruptcy Court in Texas to preserve assets while the Japanese proceedings continue.','https://www.mtgox.com/img/pdf/20140314-announcement_chapter15.pdf','gox'),
 note('fed-mar3','2020.03.03','Federal Reserve cuts rates by 50 basis points','The FOMC reduces its target range to 1–1.25%, citing evolving economic risks from the coronavirus.','https://www.federalreserve.gov/newsevents/pressreleases/monetary20200303a.htm'),
 note('who-pandemic','2020.03.11','WHO characterizes COVID-19 as a pandemic','WHO announces its assessment in a public media briefing. The pandemic becomes a major source of global uncertainty.','https://www.who.int/news-room/speeches/item/who-director-general-s-opening-remarks-at-the-media-briefing-on-covid-19---11-march-2020'),
 note('fed-mar15','2020.03.15','Federal Reserve lowers rates near zero','The FOMC lowers its policy target to 0–0.25% and announces purchases of Treasury and agency mortgage-backed securities.','https://www.federalreserve.gov/newsevents/pressreleases/monetary20200315a.htm'),
 note('fed-may22','2022.05.04','Federal Reserve raises rates','The FOMC raises its policy target to 0.75–1% and announces plans to shrink its securities holdings beginning in June.','https://www.federalreserve.gov/newsevents/pressreleases/monetary20220504a.htm'),
 note('ftx-filing','2022.11.11','FTX files for Chapter 11','FTX Trading and affiliated entities begin voluntary US bankruptcy proceedings. This event illustrates exchange counterparty risk.','https://restructuring.ra.kroll.com/ftx/Home-Index','ftx'),
 note('usdc-reserves','2023.03.11','Circle discloses USDC reserve exposure','Circle shares details of the USDC reserve following Silicon Valley Bank’s failure. The exposure is later addressed by regulatory action.','https://www.circle.com/pressroom/3-3-billion-of-usdc-reserve-risk-removed-dollar-de-peg-closes','usdc-depeg')
];
export const REPLAY_EVENTS=[...ARCHIVE,...REPLAY_NOTES].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
