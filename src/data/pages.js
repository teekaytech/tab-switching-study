import { SITES } from './sites.js';

// Page corpus. Each entry: [title stem, description, page detail].
// The finding-phase cue is an excerpt of the page itself (see excerptFor below):
// the site, the page's headline and the first sentence of its text, exactly as
// the page shows them. The older riddle-style descriptions (e.g. "the forecast
// for the capital of Prince Edward Island") needed world knowledge, which made
// switching time depend on what a participant happens to know (MacKenzie ch. 5,
// knowledge-based tasks). They are kept as `description` for reference only.
// Several sites share topics on purpose (sourdough, yoga, keyboards, cats,
// northern lights, Bay of Fundy, Saint John vs St. John's...) so that look-alike
// tabs exist, as they do in real browsing.
const RAW = {
  wiki: [
    ['Mount Kilimanjaro', 'the encyclopedia article about the tallest mountain in Africa', 'Kilimanjaro is a dormant volcano in Tanzania. At about 5,895 metres it is the highest mountain in Africa and the highest free-standing mountain in the world.'],
    ['Great Barrier Reef', "the encyclopedia article about the world's largest coral reef", "The Great Barrier Reef, off the coast of Queensland, Australia, is the world's largest coral reef system, with over 2,900 individual reefs."],
    ['Ada Lovelace', 'the encyclopedia article about the woman often called the first computer programmer', "Augusta Ada King, Countess of Lovelace, was an English mathematician known for her work on Charles Babbage's Analytical Engine."],
    ['Photosynthesis', 'the encyclopedia article explaining how plants turn sunlight into energy', 'Photosynthesis is the process by which plants, algae and some bacteria convert light energy into chemical energy stored in sugars.'],
    ['Treaty of Versailles', 'the encyclopedia article about the peace treaty that ended the First World War', 'The Treaty of Versailles was signed on 28 June 1919 and formally ended the state of war between Germany and the Allied Powers.'],
    ['Bay of Fundy', 'the encyclopedia article about the bay with the highest tides on Earth', 'The Bay of Fundy, between New Brunswick and Nova Scotia, has the highest tidal range in the world, up to 16 metres.'],
    ['Saturn', 'the encyclopedia article about the ringed planet', 'Saturn is the sixth planet from the Sun and the second largest in the Solar System. Its ring system is made mostly of ice particles.'],
    ['Marie Curie', 'the encyclopedia article about the first person to win two Nobel Prizes', 'Marie Curie was a Polish and naturalised-French physicist and chemist who conducted pioneering research on radioactivity.'],
    ['Fibonacci sequence', 'the encyclopedia article about the number series where each number is the sum of the two before it', 'In mathematics, the Fibonacci sequence is a sequence in which each number is the sum of the two that precede it: 0, 1, 1, 2, 3, 5, 8, 13...'],
    ['Silk Road', 'the encyclopedia article about the ancient trade routes between China and the Mediterranean', 'The Silk Road was a network of Eurasian trade routes active from the second century BCE until the mid-15th century.'],
    ['Aurora', 'the encyclopedia article explaining the coloured lights in the sky near the poles', 'An aurora is a natural light display in the sky, seen mostly in high-latitude regions around the Arctic and Antarctic.'],
    ['Printing press', "the encyclopedia article about Gutenberg's invention", 'Johannes Gutenberg developed a movable-type printing press around 1440, starting the Printing Revolution in Europe.'],
  ],
  youtube: [
    ['How to Make Sourdough Bread at Home (Beginner Guide)', 'the video that teaches you to bake bread with a homemade starter', 'In this video we walk through feeding your starter, mixing, stretch-and-folds, shaping and baking your first loaf.'],
    ['10-Minute Morning Yoga for Beginners', 'the short video with a gentle stretching routine to start your day', 'A gentle, beginner-friendly flow to wake up the body. No equipment needed, just a mat.'],
    ['Fixing a Flat Bike Tire in 5 Minutes', 'the video showing how to repair a punctured bicycle wheel', 'Remove the wheel, lever the tire off, find the puncture, patch or replace the tube, and reinflate.'],
    ['Lo-fi Beats to Study and Relax To', 'the background music stream for concentrating', 'Relaxing lo-fi hip hop beats, live 24/7. Perfect for studying, working or relaxing.'],
    ['Why Do Cats Purr?', 'the video explaining why cats make that rumbling sound', 'Scientists still debate exactly why cats purr. Here is what we know about the vibration and what it might do.'],
    ['The Entire History of Rome in 20 Minutes', 'the video summarising an ancient empire from its founding to its fall', 'From Romulus and Remus to the fall of Constantinople, a fast tour of Roman history.'],
    ['Learn Guitar: The First 5 Chords You Need', 'the beginner lesson for a six-string instrument', 'G, C, D, E minor and A minor: learn these five shapes and you can play hundreds of songs.'],
    ['iPhone vs Pixel: Blind Camera Test', 'the video comparing photos taken with two different phones', 'We took the same shots on both phones and asked viewers to pick their favourite without knowing which was which.'],
    ['How Do Airplanes Actually Fly?', 'the video explaining how wings create lift', 'Bernoulli, Newton and the shape of the wing: the real explanation of lift is more interesting than the textbook one.'],
    ['Osaka Street Food Tour', 'the travel video about eating snacks in a Japanese city', 'Takoyaki, okonomiyaki and kushikatsu: we ate our way through Dotonbori in one evening.'],
    ['Easy Watercolor Landscape for Beginners', 'the painting tutorial for a simple scenery picture', 'Wet-on-wet skies, layered hills and a few simple trees. Grab two brushes and three colours.'],
    ['How the Mars Rover Landed: Seven Minutes of Terror', 'the video about landing a robot on another planet', 'Parachute, heat shield, sky crane: every step of the landing has to work perfectly with no help from Earth.'],
  ],
  amazon: [
    ['Noise Cancelling Wireless Headphones, 40H Battery, Over-Ear', 'the shopping page for headphones that block out background sound', 'Active noise cancellation, 40-hour battery, foldable design. 4.4 out of 5 stars, 12,031 ratings.'],
    ['Stainless Steel Insulated Water Bottle, 32 oz', 'the shopping page for a bottle that keeps drinks cold all day', 'Double-wall vacuum insulation keeps drinks cold for 24 hours and hot for 12. Leak-proof lid.'],
    ['Ergonomic Office Chair with Lumbar Support', 'the shopping page for a desk chair that supports your lower back', 'Adjustable height, breathable mesh back and padded armrests. Supports up to 300 lb.'],
    ['Mechanical Keyboard, RGB Backlit, Brown Switches', 'the shopping page for a clicky keyboard with coloured lights', 'Full-size layout with tactile brown switches and per-key RGB lighting. USB-C detachable cable.'],
    ['Cast Iron Skillet, 12 Inch, Pre-Seasoned', 'the shopping page for a heavy frying pan', 'Pre-seasoned and ready to use on the stove, in the oven or over a campfire.'],
    ['Kindle Paperwhite E-Reader, 16 GB', 'the shopping page for a device for reading e-books', 'A 6.8-inch glare-free display, adjustable warm light and weeks of battery life.'],
    ['USB-C Hub, 7-in-1 Adapter with HDMI', 'the shopping page for an adapter that adds ports to a laptop', 'Adds HDMI 4K, three USB-A ports, SD and microSD card readers and 100W pass-through charging.'],
    ["Men's Lightweight Trail Running Shoes", 'the shopping page for shoes for running on dirt paths', 'Grippy outsole, breathable upper and a rock plate for rough terrain.'],
    ['Electric Kettle, 1.7L Glass with LED Light', 'the shopping page for a kettle that boils water', 'Boils 1.7 litres in about five minutes, with auto shut-off and boil-dry protection.'],
    ['Yoga Mat, Non-Slip, 6mm Thick', 'the shopping page for a mat for exercising on the floor', 'Extra-thick cushioning for joints with a non-slip texture on both sides. Carry strap included.'],
    ['Portable Power Bank, 20000mAh', 'the shopping page for a battery pack to charge your phone on the go', 'Charges most phones four to five times. Two USB-A outputs and one USB-C port.'],
    ['LED Desk Lamp with Wireless Charger', 'the shopping page for a desk light that can also charge a phone', 'Five colour modes, ten brightness levels and a built-in 10W wireless charging pad.'],
  ],
  docs: [
    ['HCI Term Project - Draft Report', 'the shared document with the draft of your course report', 'Abstract. Browsers now offer several ways to find an open tab... [Draft, do not circulate]'],
    ['Team Meeting Notes - Oct 28', "the notes from last week's team meeting", 'Attendees: Priya, Sam, Jordan. Action items: Sam to book the room, Priya to send the survey link.'],
    ['Grant Proposal - Budget Justification', 'the document explaining the costs in a funding application', 'Personnel: one graduate research assistant for 12 months. Equipment: two laptops for the user study.'],
    ['Thesis Chapter 2 - Literature Review', 'the thesis chapter that summarises earlier research', '2.1 Overview. This chapter reviews prior work on spatial memory, interface adaptation and window switching.'],
    ['Conference Travel Checklist', 'the to-do list for packing and booking a conference trip', '[ ] Register  [ ] Book hotel  [ ] Poster tube  [ ] Passport  [ ] Expense claim form'],
    ['Lab Safety Procedures 2026', 'the document with the rules for working safely in the lab', 'All lab members must complete WHMIS training before using the equipment. Fire exits are marked in green.'],
    ['Reading Group Schedule - Fall Term', 'the plan of who presents which paper each week', 'Week 1: Fitts (1954), presented by Alex. Week 2: Card, Moran & Newell, presented by Jordan.'],
    ['Cover Letter - Software Developer Role', 'the letter you wrote for a job application', 'Dear Hiring Manager, I am writing to apply for the Software Developer position advertised on your careers page...'],
    ['Wedding Speech Ideas', 'the notes for a speech at a friend’s marriage celebration', 'Open with the camping story. Thank both families. Keep it under four minutes!'],
    ['Family Recipe Collection', 'the shared document of dishes your relatives cook', "Grandma's jollof rice, Aunt Ola's puff-puff, and Dad's pepper soup, with notes on spice levels."],
    ['User Study - Interview Questions', 'the list of questions to ask participants after the experiment', '1. Which technique did you prefer, and why? 2. Did any technique feel tiring? 3. How do you usually find tabs?'],
    ['Apartment Move Planning', 'the plan for moving to a new place to live', 'Movers booked for Dec 1. Cancel internet at old place. Change address with bank and CRA.'],
  ],
  gmail: [
    ['Your flight to Toronto is confirmed', 'the email with your airline booking', 'Booking reference QX7R2L. Fredericton (YFC) to Toronto (YYZ), departing 6:05 AM. Check-in opens 24 hours before departure.'],
    ['Reminder: Dentist appointment Thursday', 'the email reminding you about a teeth check-up', 'This is a reminder of your cleaning appointment on Thursday at 2:30 PM. Reply C to confirm.'],
    ['Your package has been delivered', 'the email saying an order arrived at your door', 'Your order #4471-2283 was delivered and left at the front door at 3:12 PM.'],
    ['Invitation: Department seminar on AI ethics', 'the email inviting you to a talk at the department', 'Join us Friday at 3 PM in ITC 317 for a seminar on fairness and accountability in AI systems. Coffee provided.'],
    ['Your monthly phone bill is ready', 'the email about your mobile charges', 'Your bill for October is $54.20 and is due on November 15. View your usage in the app.'],
    ['Library book due in 3 days', 'the email warning that a borrowed book must be returned soon', '"Designing Interactive Systems" is due on Nov 4. Renew online to avoid fines.'],
    ['Re: Lunch on Friday?', "a friend's reply about eating together at the end of the week", 'Sounds great! How about the Thai place on Queen Street at 12:30?'],
    ['Password reset request', 'the security email about changing your login', 'We received a request to reset your password. If this was not you, you can safely ignore this email.'],
    ['Scholarship application received', 'the email confirming your funding application arrived', 'Thank you for applying. Decisions will be announced by January 31. Your application ID is SCH-20931.'],
    ['Parking permit renewal notice', 'the email about renewing permission to park on campus', 'Your winter parking permit expires on November 30. Renew through the parking portal.'],
    ['Your meeting recording is ready', 'the email saying a recorded video call can now be watched', 'The cloud recording of "Project sync" (48 min) is now available. It will be deleted after 30 days.'],
    ['Rent receipt for November', 'the email with proof of your housing payment', 'We received your payment of $1,150.00 for November. Thank you!'],
  ],
  so: [
    ['How do I undo the most recent local commits in Git?', 'the programming question about reversing your last saved change in version control', 'Use git reset --soft HEAD~1 to undo the commit but keep the changes staged.'],
    ['What is the difference between let and var in JavaScript?', 'the programming question about two ways of declaring a variable in the browser language', 'let is block-scoped while var is function-scoped; var declarations are also hoisted.'],
    ['How to center a div horizontally and vertically?', 'the programming question about putting a box in the middle of the page', 'With flexbox: display: flex; justify-content: center; align-items: center; on the parent.'],
    ['Why is processing a sorted array faster than an unsorted array?', 'the famous question about branch prediction making code faster', 'You are a victim of branch prediction failure. With sorted data, the branch predictor guesses correctly almost every time.'],
    ['How to parse JSON in Python?', 'the programming question about reading a data file format in Python', 'Use the built-in json module: data = json.loads(text) or json.load(file).'],
    ['React useEffect runs twice in development', 'the programming question about a React hook firing two times', 'In Strict Mode, React mounts components twice in development to help find side-effect bugs.'],
    ['How can I remove a key from a Python dictionary?', 'the programming question about deleting an entry from a lookup table in Python', 'Use dict.pop(key, None) to remove the key without raising an error if it is missing.'],
    ['What is a segmentation fault?', 'the programming question about why a C program crashes when touching bad memory', 'A segmentation fault happens when a program tries to access memory it is not allowed to access.'],
    ['How do I check if a string contains a substring in JavaScript?', 'the programming question about searching for text inside text in the browser language', "Use String.prototype.includes(): 'hello world'.includes('world') returns true."],
    ['How do I convert a String to an int in Java?', 'the programming question about turning text into a whole number in Java', 'Use Integer.parseInt(str), which throws NumberFormatException for invalid input.'],
    ['Regular expression to validate an email address', 'the programming question about a pattern for checking emails', 'There is no perfect regex for email. A simple check is /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.'],
    ['How do I exit Vim?', 'the programming question about quitting a terminal text editor', 'Press Esc, then type :q! to quit without saving or :wq to save and quit.'],
  ],
  github: [
    ['facebook/react: The library for web and native user interfaces', 'the code repository of a popular user-interface library', 'React lets you build user interfaces out of individual pieces called components.'],
    ['vitejs/vite: Next generation frontend tooling', 'the code repository of a fast web build tool', 'Vite is a frontend build tool that aims to provide a faster and leaner development experience.'],
    ['microsoft/vscode: Visual Studio Code', 'the code repository of a popular code editor', 'This repository is where Microsoft develops the Code - OSS product together with the community.'],
    ['d3/d3: Bring data to life with SVG, Canvas and HTML', 'the code repository of a JavaScript charting library', 'D3 is a free, open-source JavaScript library for visualizing data.'],
    ['tensorflow/tensorflow: An Open Source Machine Learning Framework for Everyone', "the code repository of Google's machine-learning framework", 'TensorFlow is an end-to-end open source platform for machine learning.'],
    ['torvalds/linux: Linux kernel source tree', 'the code repository of an operating system kernel', 'There are several guides for kernel developers and users. These guides can be rendered in a number of formats.'],
    ['psychopy/psychopy: For running psychology and neuroscience experiments', 'the code repository of a toolkit for building psychology experiments', 'PsychoPy is an open-source package for creating experiments in behavioural science.'],
    ['NiklasGollenstede/tst-search: Search for Tree Style Tab', 'the code repository of a browser extension that filters a vertical tab list', 'Adds a search box to Tree Style Tab that hides or dims tabs that do not match.'],
    ['jupyter/notebook: Jupyter Interactive Notebook', 'the code repository of a tool for writing code and notes together in the browser', 'The Jupyter notebook is a web-based notebook environment for interactive computing.'],
    ['lme4/lme4: Mixed-effects models in R using S4 classes', 'the code repository of a statistics package for mixed-effects models', 'Fit linear and generalized linear mixed-effects models in R.'],
    ['plotly/plotly.py: The interactive graphing library for Python', 'the code repository of a Python library for interactive charts', 'plotly.py is an interactive, open-source and browser-based graphing library for Python.'],
    ['pandas-dev/pandas: Flexible and powerful data analysis toolkit for Python', 'the code repository of a Python library for working with data tables', 'pandas provides fast, flexible data structures designed to make working with relational data easy.'],
  ],
  reddit: [
    ["What's a skill everyone should learn before 30? : r/AskReddit", 'the discussion thread about life skills people should learn while young', 'Top comment: Basic cooking. Not fancy stuff, just being able to feed yourself well for cheap.'],
    ['My first sourdough loaf after 3 failed attempts : r/Breadit', 'the forum post where someone shows off their homemade bread', 'Finally got a decent oven spring! 75% hydration, 20% whole wheat. Thanks for all the advice.'],
    ['Best budget mechanical keyboard in 2026? : r/MechanicalKeyboards', 'the forum thread asking for an affordable clicky keyboard recommendation', 'Looking for something under $80 with hot-swappable switches. Mostly for typing, a bit of gaming.'],
    ['Saw the northern lights from Fredericton last night : r/newbrunswickcanada', 'the forum post with photos of the night-sky lights over the city', 'Took this around 11 PM from the walking bridge. Did anyone else catch it?'],
    ['How do you manage 50+ browser tabs? : r/productivity', 'the forum thread about coping with too many open browser tabs', 'I bookmark everything at the end of the day and close all tabs. It hurts but it works.'],
    ['Rate my home office setup : r/battlestations', 'the forum post showing off a desk and monitors at home', 'Two monitors, a standing desk and way too many plants. Cable management is a work in progress.'],
    ['TIL octopuses have three hearts : r/todayilearned', 'the forum post about a surprising fact about an eight-armed sea animal', 'Two hearts pump blood to the gills, while the third pumps it to the rest of the body.'],
    ['What book changed the way you think? : r/books', 'the forum thread where people share the reading that changed their mind', 'Thinking, Fast and Slow. I never looked at decisions the same way again.'],
    ['Cheapest way to travel across Europe by train? : r/travel', 'the forum thread about saving money on rail trips in Europe', 'Get a rail pass if you are doing more than four long trips, otherwise book early on the national sites.'],
    ['My cat refuses to use the new litter box : r/CatAdvice', 'the forum thread about a pet ignoring its new toilet', 'Try putting the old box next to the new one for a week, and use the same litter as before.'],
    ['Which test for repeated-measures data with 12 participants? : r/AskStatistics', 'the forum thread asking which statistics test fits a within-subjects study', 'With repeated measures, consider a linear mixed model with participant as a random effect.'],
    ['Finally hiked the Fundy Footpath : r/hiking', 'the forum post about completing a multi-day coastal hike in New Brunswick', 'Four days, 48 km, and a lot of stairs. The tide crossing at Goose Creek was the highlight.'],
  ],
  news: [
    ['Snowstorm expected to hit the Maritimes this weekend', 'the news story about heavy snow coming to the region', 'Environment Canada says up to 30 centimetres could fall in parts of New Brunswick by Sunday.'],
    ['City council approves new downtown bike lanes', 'the news story about new cycling routes in the city centre', 'The protected lanes will be built along two downtown streets starting next spring.'],
    ['Bank of Canada holds interest rate steady', "the business story about the central bank's lending rate", 'The central bank kept its key rate unchanged, citing slowing inflation and a softening job market.'],
    ['Local hospital opens new emergency wing', 'the news story about a bigger emergency department', 'The new wing adds 24 beds and is expected to cut wait times by a third.'],
    ['Scientists discover new species of deep-sea fish', 'the science story about an unknown creature found far below the ocean surface', 'The translucent fish was filmed at a depth of more than 8,000 metres.'],
    ['Raptors win overtime thriller in Boston', 'the sports story about a basketball game that went to extra time', 'A last-second three-pointer sealed a 118-116 win in overtime.'],
    ['Gas prices drop for third straight week', 'the news story about cheaper fuel at the pump', 'Regular gasoline is now averaging about $1.48 per litre across the province.'],
    ['University tuition to rise 3% next year', 'the news story about higher fees for students', 'Students say the increase will add to pressure already caused by high rents.'],
    ['Ferry service resumes after repairs', 'the news story about a boat service starting again', 'The ferry was out of service for two weeks after a mechanical failure.'],
    ['Study links late-night screen time to poor sleep in teens', 'the health story about phones and sleep', 'Researchers followed 2,000 teenagers for a year and found a link between late screen use and shorter sleep.'],
    ['Housing starts reach five-year high', 'the business story about a jump in new homes being built', 'Construction began on more homes last month than in any month since 2021.'],
    ['Wildfire season ends with fewer fires than expected', 'the news story about the end of the forest fire season', 'A wet August helped crews bring the season to a close two weeks early.'],
  ],
  weather: [
    ['Fredericton, NB', 'the weather forecast for the city where UNB is', 'Today: cloudy with sunny breaks, high 6°C. Tonight: chance of flurries, low -3°C.'],
    ['Halifax, NS', "the weather forecast for Nova Scotia's capital", 'Today: rain ending in the afternoon, high 9°C. Wind south 30 km/h.'],
    ['Toronto, ON', "the weather forecast for Canada's largest city", 'Today: sunny, high 11°C. Tonight: clear, low 2°C.'],
    ['Vancouver, BC', 'the weather forecast for the big city on the Pacific coast', 'Today: rain, high 10°C. Rainfall amount 15 to 25 mm.'],
    ['Montréal, QC', 'the weather forecast for the largest city in Quebec', 'Today: mainly cloudy, high 7°C. Tomorrow: a few showers.'],
    ['Saint John, NB', "the weather forecast for New Brunswick's port city on the Bay of Fundy", 'Today: fog patches, high 7°C. Tonight: cloudy, low 0°C.'],
    ["St. John's, NL", "the weather forecast for Newfoundland's capital", 'Today: windy with showers, high 8°C. Wind gusts up to 70 km/h.'],
    ['Moncton, NB', 'the weather forecast for the hub city of southeastern New Brunswick', 'Today: sun and cloud, high 6°C. Tonight: clearing, low -4°C.'],
    ['Calgary, AB', 'the weather forecast for the Alberta city near the Rocky Mountains', 'Today: chinook winds, high 14°C. Tomorrow: cooler with snow, high -2°C.'],
    ['Ottawa, ON', "the weather forecast for Canada's capital", 'Today: cloudy, high 5°C. Tonight: periods of rain, low 1°C.'],
    ['Charlottetown, PE', 'the weather forecast for the capital of Prince Edward Island', 'Today: sunny breaks, high 7°C. Wind west 20 km/h.'],
    ['Québec City, QC', "the weather forecast for Quebec's provincial capital", 'Today: light snow at times, high 2°C. Tonight: snow, 2 cm.'],
  ],
};

function slug(s) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

function hashId(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}

function urlFor(siteId, stem) {
  const s = SITES[siteId];
  switch (siteId) {
    case 'youtube': return `${s.domain}${s.path}${hashId(stem).slice(0, 11)}`;
    case 'amazon': return `${s.domain}/${slug(stem).slice(0, 40)}${s.path}B0${hashId(stem).toUpperCase().slice(0, 8)}`;
    case 'docs': return `${s.domain}${s.path}1${hashId(stem)}${hashId(stem + 'x')}/edit`;
    case 'gmail': return `${s.domain}${s.path}FMfcg${hashId(stem)}`;
    case 'so': return `${s.domain}${s.path}${(parseInt(hashId(stem), 36) % 70000000) + 1000000}/${slug(stem)}`;
    case 'github': return `${s.domain}/${stem.split(':')[0]}`;
    case 'reddit': {
      const [t, sub] = stem.split(' : r/');
      return `${s.domain}${s.path}${sub}/comments/${hashId(stem).slice(0, 6)}/${slug(t).replace(/-/g, '_')}/`;
    }
    case 'news': return `${s.domain}${s.path}canada/${slug(stem)}-1.${parseInt(hashId(stem), 36) % 9000000}`;
    case 'weather': return `${s.domain}${s.path}${slug(stem.split(',')[1] || '')}/${slug(stem.split(',')[0])}`;
    default: return `${s.domain}${s.path}${stem.replace(/ /g, '_')}`;
  }
}

// The page's main heading, exactly as PageView renders it.
export function headlineFor(siteId, stem) {
  if (siteId === 'github') return stem.split(':')[0];
  if (siteId === 'reddit') return stem.split(' : ')[0];
  return stem;
}

// The opening of the page text: whole sentences until it is at least `min`
// characters (so "1." or "Abstract." is never the whole excerpt), cut at a
// word boundary if it passes `max`.
export function firstSentence(text, min = 40, max = 110) {
  const re = /.*?[.!?](?=\s|$)/g;
  let s = '';
  let m;
  while (s.length < min && (m = re.exec(text))) s = text.slice(0, re.lastIndex);
  if (s.length < min) s = text;
  s = s.trim();
  if (s.length > max) s = `${s.slice(0, max).replace(/\s+\S*$/, '')}…`;
  return s;
}

export const PAGES = Object.entries(RAW).flatMap(([siteId, list]) =>
  list.map(([stem, description, detail], i) => {
    const headline = headlineFor(siteId, stem);
    const excerpt = firstSentence(detail);
    return {
      id: `${siteId}-${String(i + 1).padStart(2, '0')}`,
      site: siteId,
      stem,
      title: SITES[siteId].title(stem),
      url: urlFor(siteId, stem),
      headline,
      excerpt,
      description,
      // Plain-text form of the cue, used in the data files and tests.
      cue: `${SITES[siteId].name}: ${headline} | ${excerpt}`,
      detail,
    };
  }),
);

export const PAGE_BY_ID = Object.fromEntries(PAGES.map((p) => [p.id, p]));
